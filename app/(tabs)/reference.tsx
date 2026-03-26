import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '@/src/components/ScreenScaffold';
import { useAppContext } from '@/src/context/AppContext';
import { families, references } from '@/src/data/jsData';

export default function ReferenceScreen() {
  const { colors, insertCode, favorites, toggleFavorite, globalQuery } = useAppContext();
  const [family, setFamily] = useState('tous');
  const [query, setQuery] = useState('');
  const router = useRouter();

  const filtered = useMemo(() => {
    const qLocal = query.trim().toLowerCase();
    const qGlobal = globalQuery.trim().toLowerCase();

    return references.filter((r) => {
      const famOk = family === 'tous' || r.family === family;
      const text = `${r.topic} ${r.family} ${r.explanation} ${r.example}`.toLowerCase();
      const localOk = !qLocal || text.includes(qLocal);
      const globalOk = !qGlobal || text.includes(qGlobal);
      return famOk && localOk && globalOk;
    });
  }, [family, query, globalQuery]);

  return (
    <ScreenScaffold title='Reference JS' subtitle='Methodes et exemples testables'>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          value={query}
          onChangeText={setQuery}
          placeholder='Recherche locale methode...'
          placeholderTextColor={colors.muted}
        />
        <View style={styles.rowWrap}>
          {families.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFamily(f)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: f === family ? colors.primary : colors.surfaceAlt,
                  borderColor: f === family ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: f === family ? colors.primaryText : colors.text, fontWeight: '700' }}>{f}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <Text style={[styles.title, { color: colors.text }]}>Entrees ({filtered.length})</Text>
        <View style={styles.stack}>
          {filtered.map((r) => {
            const fav = favorites.references.includes(r.id);
            return (
              <View key={r.id} style={[styles.item, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}> 
                <Text style={[styles.itemTitle, { color: colors.text }]}>{r.topic}</Text>
                <Text style={{ color: colors.muted, marginBottom: 6 }}>{r.family}</Text>
                <Text style={{ color: colors.text, marginBottom: 8 }}>{r.explanation}</Text>
                <Text style={[styles.code, { color: colors.text }]}>{r.example}</Text>
                <View style={styles.rowWrap}>
                  <Action text='Tester exemple' onPress={() => insertCode(r.example, r.topic, 'insert')} colors={colors} />
                  <Action
                    text='Tester + ouvrir'
                    onPress={() => {
                      insertCode(r.example, r.topic, 'insert');
                      router.navigate('/(tabs)');
                    }}
                    colors={colors}
                  />
                  <Action
                    text={fav ? 'Retirer favori' : 'Ajouter favori'}
                    onPress={() => toggleFavorite('references', r.id)}
                    colors={colors}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>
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
        styles.btn,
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
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  title: { fontSize: 17, fontWeight: '800' },
  stack: { gap: 10 },
  item: { borderWidth: 1, borderRadius: 12, padding: 10 },
  itemTitle: { fontSize: 15, fontWeight: '800' },
  code: { fontFamily: 'monospace', marginBottom: 8 },
  btn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
});
