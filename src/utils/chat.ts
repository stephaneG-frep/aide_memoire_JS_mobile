import { ChatProvider } from '@/src/types';

export const providers: Record<
  ChatProvider,
  {
    label: string;
    defaultModel: string;
    hint: string;
  }
> = {
  openai: {
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    hint: 'Proxy backend vers Chat Completions',
  },
  claude: {
    label: 'Claude',
    defaultModel: 'claude-3-5-sonnet-latest',
    hint: 'Proxy backend vers API Anthropic',
  },
  mistral: {
    label: 'Mistral Le Chat',
    defaultModel: 'mistral-small-latest',
    hint: 'Proxy backend vers API Mistral',
  },
  gemini: {
    label: 'Gemini',
    defaultModel: 'gemini-1.5-flash',
    hint: 'Proxy backend vers Google Generative Language',
  },
  grok: {
    label: 'Grok',
    defaultModel: 'grok-2-latest',
    hint: 'Proxy backend vers API xAI',
  },
  perplexity: {
    label: 'Perplexity',
    defaultModel: 'sonar',
    hint: 'Proxy backend vers API Perplexity',
  },
};

type ConversationMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export async function sendChatToProvider(params: {
  backendUrl: string;
  provider: ChatProvider;
  model: string;
  apiKey: string;
  history: ConversationMessage[];
  prompt: string;
}): Promise<string> {
  const { backendUrl, provider, model, apiKey, history, prompt } = params;

  if (!apiKey.trim()) {
    throw new Error('API key manquante pour ce fournisseur.');
  }

  if (!backendUrl.trim()) {
    throw new Error('Backend URL manquante.');
  }

  const response = await fetch(`${backendUrl.replace(/\/$/, '')}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider,
      model,
      apiKey,
      history,
      prompt,
    }),
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(json?.error || 'Erreur backend chatbot');
  }

  const reply = json?.reply;
  if (!reply || typeof reply !== 'string') {
    throw new Error('Reponse IA vide.');
  }

  return reply;
}
