import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '@/src/components/ScreenScaffold';
import { useAppContext } from '@/src/context/AppContext';

export default function PlaygroundScreen() {
  const {
    colors,
    code,
    setCode,
    runCode,
    formatCode,
    runCount,
    snippetCount,
    favorites,
    resetAll,
    backendUrl,
    setBackendUrl,
    useBackendExecution,
    setUseBackendExecution,
    setChatbotDraft,
  } = useAppContext();
  const router = useRouter();

  const [logs, setLogs] = useState<string[]>([]);
  const [lastError, setLastError] = useState<string | undefined>(undefined);
  const [running, setRunning] = useState(false);

  const totalFavs = useMemo(
    () => favorites.snippets.length + favorites.references.length + favorites.templates.length,
    [favorites],
  );

  const run = async () => {
    if (running) return;
    setRunning(true);
    try {
      const result = await runCode();
      setLogs(result.logs);
      setLastError(result.error);
    } finally {
      setRunning(false);
    }
  };

  const copyCode = async () => {
    await Clipboard.setStringAsync(code);
    setLogs((prev) => ['Code copie dans le presse-papiers.', ...prev]);
  };

  const askChatbot = () => {
    const prompt = `Explique ce code JavaScript, indique les points d'attention et propose des ameliorations:\n\n${code}`;
    setChatbotDraft(prompt);
    router.navigate('/(tabs)/chatbot');
  };

  return (
    <ScreenScaffold title='Aide-memoire JavaScript' subtitle='Playground + execution sandbox V2'>
      <View style={styles.rowStats}>
        <StatChip label={`Executions: ${runCount}`} colors={colors} active />
        <StatChip label={`Insertions: ${snippetCount}`} colors={colors} />
        <StatChip label={`Favoris: ${totalFavs}`} colors={colors} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.rowSpace}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Execution sandbox backend</Text>
          <Switch value={useBackendExecution} onValueChange={setUseBackendExecution} />
        </View>
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Active: le code est execute via le serveur `/api/run`. Desactive: execution locale de secours.
        </Text>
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
          Android emulator: utilise `http://10.0.2.2:8787`.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Editeur JS</Text>
        <TextInput
          style={[
            styles.editor,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          multiline
          value={code}
          onChangeText={setCode}
          autoCapitalize='none'
          autoCorrect={false}
          spellCheck={false}
          placeholder='Ecris ton code JavaScript ici...'
          placeholderTextColor={colors.muted}
          textAlignVertical='top'
        />

        <View style={styles.actions}>
          <ActionButton label={running ? 'Execution...' : 'Executer'} onPress={run} colors={colors} disabled={running} />
          <ActionButton label='Formatter' onPress={formatCode} colors={colors} />
          <ActionButton label='Copier' onPress={copyCode} colors={colors} />
          <ActionButton label='Demander au chatbot' onPress={askChatbot} colors={colors} />
          <ActionButton label='Reset' onPress={resetAll} colors={colors} danger />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Console</Text>
        {lastError ? <Text style={[styles.error, { color: colors.danger }]}>Erreur: {lastError}</Text> : null}
        {logs.length === 0 ? (
          <Text style={{ color: colors.muted }}>Aucune sortie pour le moment.</Text>
        ) : (
          logs.map((line, i) => (
            <Text key={`${line}-${i}`} style={{ color: colors.text, marginBottom: 4 }}>
              {line}
            </Text>
          ))
        )}
      </View>
    </ScreenScaffold>
  );
}

function StatChip({
  label,
  active,
  colors,
}: {
  label: string;
  active?: boolean;
  colors: { text: string; chipDarkA: string; chipDarkB: string; chipActiveA: string; chipActiveB: string };
}) {
  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.chipActiveA : colors.chipDarkA,
          borderColor: active ? colors.chipActiveB : colors.chipDarkB,
        },
      ]}
    >
      <Text style={{ color: active ? '#0b1f13' : colors.text, fontWeight: '800', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  colors,
  danger,
  disabled,
}: {
  label: string;
  onPress: () => void;
  colors: { text: string; chipHoverA: string; chipHoverB: string; danger: string };
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.actionBtn,
        {
          opacity: disabled ? 0.55 : 1,
          backgroundColor: danger ? colors.danger : pressed ? colors.chipHoverB : colors.chipHoverA,
          borderColor: pressed ? colors.chipHoverA : colors.chipHoverB,
        },
      ]}
    >
      <Text style={{ color: '#fff', fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rowStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowSpace: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  editor: {
    minHeight: 280,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontFamily: 'monospace',
    fontSize: 14,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  error: { fontWeight: '700' },
});
