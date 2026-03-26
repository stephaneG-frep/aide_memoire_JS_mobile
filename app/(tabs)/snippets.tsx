import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '@/src/components/ScreenScaffold';
import { useAppContext } from '@/src/context/AppContext';
import { categories, snippets } from '@/src/data/jsData';

export default function SnippetsScreen() {
  const { colors, insertCode, favorites, toggleFavorite, globalQuery } = useAppContext();
  const [category, setCategory] = useState('tous');
  const [query, setQuery] = useState('');
  const router = useRouter();

  const filtered = useMemo(() => {
    const qLocal = query.trim().toLowerCase();
    const qGlobal = globalQuery.trim().toLowerCase();

    return snippets.filter((s) => {
      const catOk = category === 'tous' || s.category === category;
      const text = `${s.label} ${s.description} ${s.code} ${s.category}`.toLowerCase();
      const localOk = !qLocal || text.includes(qLocal);
      const globalOk = !qGlobal || text.includes(qGlobal);
      return catOk && localOk && globalOk;
    });
  }, [category, query, globalQuery]);

  return (
    <ScreenScaffold title='Snippets' subtitle='Insertion rapide dans le playground'>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Filtres</Text>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          value={query}
          onChangeText={setQuery}
          placeholder='Recherche locale snippet...'
          placeholderTextColor={colors.muted}
        />
        <View style={styles.rowWrap}>
          {categories.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: cat === category ? colors.primary : colors.surfaceAlt,
                  borderColor: cat === category ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: cat === category ? colors.primaryText : colors.text, fontWeight: '700' }}>{cat}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Snippets ({filtered.length})</Text>
        <View style={styles.stack}>
          {filtered.map((s) => {
            const fav = favorites.snippets.includes(s.id);
            return (
              <View key={s.id} style={[styles.item, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={[styles.itemTitle, { color: colors.text }]}>{s.label}</Text>
                <Text style={{ color: colors.muted, marginBottom: 6 }}>{s.category}</Text>
                <Text style={{ color: colors.text, marginBottom: 8 }}>{s.description}</Text>
                <Text style={[styles.code, { color: colors.text }]}>{s.code}</Text>
                <View style={styles.rowWrap}>
                  <Action text='Inserer' onPress={() => insertCode(s.code, s.label, 'insert')} colors={colors} />
                  <Action
                    text='Inserer + ouvrir'
                    onPress={() => {
                      insertCode(s.code, s.label, 'insert');
                      router.navigate('/(tabs)');
                    }}
                    colors={colors}
                  />
                  <Action
                    text={fav ? 'Retirer favori' : 'Ajouter favori'}
                    onPress={() => toggleFavorite('snippets', s.id)}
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
  title: { fontSize: 17, fontWeight: '800' },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  stack: { gap: 10 },
  item: { borderWidth: 1, borderRadius: 12, padding: 10 },
  itemTitle: { fontSize: 15, fontWeight: '800' },
  code: { fontFamily: 'monospace', marginBottom: 8 },
  btn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
});
