import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '@/src/components/ScreenScaffold';
import { useAppContext } from '@/src/context/AppContext';
import { ChatMessage, ChatProvider } from '@/src/types';
import { providers, sendChatToProvider } from '@/src/utils/chat';

export default function ChatbotScreen() {
  const { colors, backendUrl, setBackendUrl, chatbotDraft, setChatbotDraft } = useAppContext();
  const [provider, setProvider] = useState<ChatProvider>('openai');
  const [model, setModel] = useState(providers.openai.defaultModel);
  const [apiKeys, setApiKeys] = useState<Record<ChatProvider, string>>({
    openai: '',
    claude: '',
    mistral: '',
    gemini: '',
    grok: '',
    perplexity: '',
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastError, setLastError] = useState('');

  const providerMeta = providers[provider];
  const currentKey = apiKeys[provider];

  const history = useMemo(
    () => messages.map((m) => ({ role: m.role, content: m.content })),
    [messages],
  );

  useEffect(() => {
    const draft = chatbotDraft.trim();
    if (!draft) return;
    setInput(draft);
    setChatbotDraft('');
  }, [chatbotDraft, setChatbotDraft]);

  const applyProvider = (next: ChatProvider) => {
    setProvider(next);
    setModel(providers[next].defaultModel);
  };

  const send = async () => {
    const prompt = input.trim();
    if (!prompt || loading) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLastError('');
    setLoading(true);

    try {
      const answer = await sendChatToProvider({
        backendUrl,
        provider,
        model,
        apiKey: currentKey,
        history,
        prompt,
      });

      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: answer,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur inconnue';
      setLastError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScaffold title='Chatbot IA' subtitle='Proxy backend multi-fournisseurs V2'>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Backend URL</Text>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          value={backendUrl}
          onChangeText={setBackendUrl}
          placeholder='http://localhost:8787'
          placeholderTextColor={colors.muted}
          autoCapitalize='none'
          autoCorrect={false}
        />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Android emulator: `http://10.0.2.2:8787`.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Fournisseur</Text>
        <View style={styles.rowWrap}>
          {(Object.keys(providers) as ChatProvider[]).map((key) => {
            const active = key === provider;
            return (
              <Pressable
                key={key}
                onPress={() => applyProvider(key)}
                style={[
                  styles.providerChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceAlt,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.primaryText : colors.text, fontWeight: '700' }}>
                  {providers[key].label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={{ color: colors.muted }}>{providerMeta.hint}</Text>

        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          value={model}
          onChangeText={setModel}
          placeholder='Modele'
          placeholderTextColor={colors.muted}
        />

        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          value={currentKey}
          secureTextEntry
          onChangeText={(value) => setApiKeys((prev) => ({ ...prev, [provider]: value }))}
          placeholder={`API key ${providerMeta.label}`}
          placeholderTextColor={colors.muted}
        />

        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Securite: les cles API restent uniquement en memoire, jamais sauvegardees.
        </Text>

        <View style={styles.rowWrap}>
          <Action text='Vider conversation' onPress={() => setMessages([])} colors={colors} />
          <Action
            text='Effacer toutes les cles'
            onPress={() =>
              setApiKeys({
                openai: '',
                claude: '',
                mistral: '',
                gemini: '',
                grok: '',
                perplexity: '',
              })
            }
            colors={colors}
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Conversation</Text>

        {lastError ? <Text style={{ color: colors.danger, fontWeight: '700' }}>Erreur: {lastError}</Text> : null}

        <View style={styles.stack}>
          {messages.length === 0 ? (
            <Text style={{ color: colors.muted }}>Pose une question JavaScript.</Text>
          ) : (
            messages.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.message,
                  {
                    backgroundColor: m.role === 'user' ? colors.primary : colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={{ color: m.role === 'user' ? colors.primaryText : colors.muted, fontWeight: '800' }}>
                  {m.role === 'user' ? 'Toi' : 'IA'}
                </Text>
                <Text style={{ color: m.role === 'user' ? colors.primaryText : colors.text }}>{m.content}</Text>
              </View>
            ))
          )}
        </View>

        <TextInput
          multiline
          value={input}
          onChangeText={setInput}
          placeholder='Ecris ta question...'
          placeholderTextColor={colors.muted}
          textAlignVertical='top'
          style={[styles.textarea, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
        />

        <Action text={loading ? 'Envoi...' : 'Envoyer'} onPress={send} colors={colors} disabled={loading} />
      </View>
    </ScreenScaffold>
  );
}

function Action({
  text,
  onPress,
  colors,
  disabled,
}: {
  text: string;
  onPress: () => void;
  colors: { chipHoverA: string; chipHoverB: string };
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        {
          opacity: disabled ? 0.5 : 1,
          backgroundColor: pressed ? colors.chipHoverB : colors.chipHoverA,
          borderColor: pressed ? colors.chipHoverA : colors.chipHoverB,
        },
      ]}
    >
      <Text style={{ color: '#fff', fontWeight: '700' }}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 10 },
  title: { fontSize: 17, fontWeight: '800' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  providerChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  stack: { gap: 8 },
  message: { borderWidth: 1, borderRadius: 12, padding: 10, gap: 4 },
  textarea: { minHeight: 90, borderWidth: 1, borderRadius: 12, padding: 12 },
  actionBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
});
