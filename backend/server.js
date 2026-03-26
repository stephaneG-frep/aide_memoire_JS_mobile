require('dotenv').config();
const cors = require('cors');
const express = require('express');
const vm = require('node:vm');

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'aide-memoire-js-mobile-api' });
});

app.post('/api/run', (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code : '';

  if (!code.trim()) {
    return res.status(400).json({ error: 'Code manquant.' });
  }
  if (code.length > 12000) {
    return res.status(400).json({ error: 'Code trop long (max 12000 caracteres).' });
  }

  const logs = [];
  const sandboxConsole = {
    log: (...args) => { logs.push(args.map(String).join(' ')); },
    info: (...args) => { logs.push(args.map(String).join(' ')); },
    warn: (...args) => { logs.push(`warn: ${args.map(String).join(' ')}`); },
    error: (...args) => { logs.push(`error: ${args.map(String).join(' ')}`); },
  };

  const context = vm.createContext({
    console: sandboxConsole,
    setTimeout,
    clearTimeout,
    Math,
    Date,
    JSON,
    Number,
    String,
    Array,
    Object,
    Boolean,
  });

  try {
    const script = new vm.Script(`'use strict';\n${code}`, { timeout: 1200 });
    const result = script.runInContext(context, { timeout: 1200 });
    if (typeof result !== 'undefined') {
      logs.push(`result: ${String(result)}`);
    }
    if (logs.length === 0) logs.push('Execution terminee sans sortie console.');
    return res.json({ logs });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    return res.json({ logs, error: message });
  }
});

async function callClaude({ model, apiKey, messages }) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 900,
      messages,
    }),
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json?.error?.message || 'Erreur Claude');
  const text = json?.content?.[0]?.text;
  if (!text) throw new Error('Reponse Claude vide');
  return text;
}

async function callGemini({ model, apiKey, messages }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    }),
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json?.error?.message || 'Erreur Gemini');
  const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n');
  if (!text) throw new Error('Reponse Gemini vide');
  return text;
}

async function callOpenAIStyle({ endpoint, model, apiKey, messages }) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.2,
    }),
  });

  const json = await response.json();
  if (!response.ok) {
    const err = json?.error?.message || json?.message || 'Erreur fournisseur';
    throw new Error(err);
  }

  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Reponse IA vide');
  return text;
}

app.post('/api/chat', async (req, res) => {
  try {
    const provider = String(req.body?.provider || '');
    const model = String(req.body?.model || '');
    const apiKey = String(req.body?.apiKey || '');
    const prompt = String(req.body?.prompt || '');
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!provider || !model || !apiKey || !prompt) {
      return res.status(400).json({ error: 'provider/model/apiKey/prompt requis.' });
    }

    const safeHistory = history
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string')
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content }));

    const messages = [...safeHistory, { role: 'user', content: prompt }];

    let reply = '';
    if (provider === 'claude') {
      reply = await callClaude({ model, apiKey, messages });
    } else if (provider === 'gemini') {
      reply = await callGemini({ model, apiKey, messages });
    } else {
      const endpoint =
        provider === 'openai'
          ? 'https://api.openai.com/v1/chat/completions'
          : provider === 'mistral'
            ? 'https://api.mistral.ai/v1/chat/completions'
            : provider === 'grok'
              ? 'https://api.x.ai/v1/chat/completions'
              : provider === 'perplexity'
                ? 'https://api.perplexity.ai/chat/completions'
                : '';

      if (!endpoint) {
        return res.status(400).json({ error: 'Fournisseur non supporte.' });
      }

      reply = await callOpenAIStyle({ endpoint, model, apiKey, messages });
    }

    return res.json({ reply });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur serveur';
    return res.status(500).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`[api] running on http://localhost:${PORT}`);
});
