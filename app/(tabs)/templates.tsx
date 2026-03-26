import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenScaffold } from '@/src/components/ScreenScaffold';
import { useAppContext } from '@/src/context/AppContext';
import { templates } from '@/src/data/jsData';

export default function TemplatesScreen() {
  const { colors, loadCode, favorites, toggleFavorite, globalQuery } = useAppContext();
  const router = useRouter();

  const filtered = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    return templates.filter((t) => {
      if (!q) return true;
      const text = `${t.title} ${t.level} ${t.code}`.toLowerCase();
      return text.includes(q);
    });
  }, [globalQuery]);

  return (
    <ScreenScaffold title='Templates' subtitle='Modeles complets prets a charger'>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Templates ({filtered.length})</Text>
        <View style={styles.stack}>
          {filtered.map((t) => {
            const fav = favorites.templates.includes(t.id);
            return (
              <View key={t.id} style={[styles.item, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={[styles.itemTitle, { color: colors.text }]}>{t.title}</Text>
                <Text style={{ color: colors.muted, marginBottom: 6 }}>{t.level}</Text>
                <Text style={[styles.code, { color: colors.text }]}>{t.code}</Text>
                <View style={styles.rowWrap}>
                  <Action text='Charger' onPress={() => loadCode(t.code, t.title, 'template')} colors={colors} />
                  <Action
                    text='Charger + ouvrir'
                    onPress={() => {
                      loadCode(t.code, t.title, 'template');
                      router.navigate('/(tabs)');
                    }}
                    colors={colors}
                  />
                  <Action
                    text={fav ? 'Retirer favori' : 'Ajouter favori'}
                    onPress={() => toggleFavorite('templates', t.id)}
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
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stack: { gap: 10 },
  item: { borderWidth: 1, borderRadius: 12, padding: 10 },
  itemTitle: { fontSize: 15, fontWeight: '800' },
  code: { fontFamily: 'monospace', marginBottom: 8 },
  btn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
});
