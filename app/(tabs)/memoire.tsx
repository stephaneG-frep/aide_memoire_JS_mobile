import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '@/src/components/ScreenScaffold';
import { useAppContext } from '@/src/context/AppContext';
import { references, snippets, templates } from '@/src/data/jsData';

export default function MemoireScreen() {
  const { colors, favorites, history, notes, setNotes, loadCode, insertCode, clearHistory, resetAll } = useAppContext();
  const router = useRouter();

  const favSnippets = snippets.filter((x) => favorites.snippets.includes(x.id));
  const favReferences = references.filter((x) => favorites.references.includes(x.id));
  const favTemplates = templates.filter((x) => favorites.templates.includes(x.id));

  return (
    <ScreenScaffold title='Memoire' subtitle='Favoris, historique et notes perso'>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Favoris snippets</Text>
        {favSnippets.length === 0 ? (
          <Text style={{ color: colors.muted }}>Aucun favori snippet.</Text>
        ) : (
          <View style={styles.rowWrap}>
            {favSnippets.map((item) => (
              <Action
                key={item.id}
                text={item.label}
                onPress={() => {
                  insertCode(item.code, item.label, 'insert');
                  router.navigate('/(tabs)');
                }}
                colors={colors}
              />
            ))}
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Favoris references</Text>
        {favReferences.length === 0 ? (
          <Text style={{ color: colors.muted }}>Aucun favori reference.</Text>
        ) : (
          <View style={styles.rowWrap}>
            {favReferences.map((item) => (
              <Action
                key={item.id}
                text={item.topic}
                onPress={() => {
                  insertCode(item.example, item.topic, 'insert');
                  router.navigate('/(tabs)');
                }}
                colors={colors}
              />
            ))}
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Favoris templates</Text>
        {favTemplates.length === 0 ? (
          <Text style={{ color: colors.muted }}>Aucun favori template.</Text>
        ) : (
          <View style={styles.rowWrap}>
            {favTemplates.map((item) => (
              <Action
                key={item.id}
                text={item.title}
                onPress={() => {
                  loadCode(item.code, item.title, 'template');
                  router.navigate('/(tabs)');
                }}
                colors={colors}
              />
            ))}
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.rowSpace}>
          <Text style={[styles.title, { color: colors.text }]}>Historique ({history.length})</Text>
          <Pressable onPress={clearHistory} style={[styles.ghostBtn, { borderColor: colors.border }]}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>Vider</Text>
          </Pressable>
        </View>
        {history.length === 0 ? (
          <Text style={{ color: colors.muted }}>Aucun historique.</Text>
        ) : (
          <View style={styles.stack}>
            {history.slice(0, 25).map((h) => (
              <View key={h.id} style={[styles.item, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{h.title}</Text>
                <Text style={{ color: colors.muted, marginBottom: 6 }}>
                  {h.type} - {h.at}
                </Text>
                <Text numberOfLines={4} style={{ color: colors.text, fontFamily: 'monospace', marginBottom: 8 }}>
                  {h.code}
                </Text>
                <Action
                  text='Recharger dans playground'
                  onPress={() => {
                    loadCode(h.code, h.title, h.type);
                    router.navigate('/(tabs)');
                  }}
                  colors={colors}
                />
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Notes perso</Text>
        <TextInput
          multiline
          value={notes}
          onChangeText={setNotes}
          placeholder='Tes pense-betes JavaScript...'
          placeholderTextColor={colors.muted}
          textAlignVertical='top'
          style={[styles.notes, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
        />
      </View>

      <Pressable
        onPress={resetAll}
        style={({ pressed }) => [
          styles.resetBtn,
          { backgroundColor: pressed ? '#ef4444' : '#b91c1c', borderColor: '#f87171' },
        ]}
      >
        <Text style={{ color: '#fff', fontWeight: '800' }}>Reset complet memoire et code</Text>
      </Pressable>
    </ScreenScaffold>
  );
}

function Action({
  text,
  onPress,
  colors,
}: {
  text: string;
  onPress: () => void;
  colors: { chipHoverA: string; chipHoverB: string };
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        {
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
  rowSpace: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ghostBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7 },
  stack: { gap: 10 },
  item: { borderWidth: 1, borderRadius: 12, padding: 10 },
  actionBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  notes: {
    minHeight: 150,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
  },
  resetBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
});
