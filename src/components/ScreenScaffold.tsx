import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppContext } from '@/src/context/AppContext';
import { ThemeMode } from '@/src/types';

export function ScreenScaffold({
  title,
  subtitle,
  children,
  withGlobalSearch = true,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  withGlobalSearch?: boolean;
}) {
  const { colors, themeMode, setThemeMode, globalQuery, setGlobalQuery } = useAppContext();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.header, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
          <View style={styles.headerTextWrap}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            {subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
          </View>
          <ThemeSwitch mode={themeMode} onChange={setThemeMode} />
          {withGlobalSearch ? (
            <TextInput
              value={globalQuery}
              onChangeText={setGlobalQuery}
              placeholder='Recherche globale (snippet, methode, code...)'
              placeholderTextColor={colors.muted}
              style={[styles.searchInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
            />
          ) : null}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

function ThemeSwitch({ mode, onChange }: { mode: ThemeMode; onChange: (mode: ThemeMode) => void }) {
  const { colors } = useAppContext();

  const options: { key: ThemeMode; label: string }[] = [
    { key: 'contrast', label: 'Contraste' },
    { key: 'dark', label: 'Sombre' },
    { key: 'colorful', label: 'Couleurs' },
  ];

  return (
    <View style={[styles.themeWrap, { borderColor: colors.border }]}> 
      {options.map((opt) => {
        const active = opt.key === mode;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[
              styles.themeBtn,
              {
                backgroundColor: active ? colors.primary : colors.surfaceAlt,
                borderColor: active ? colors.primary : colors.border,
              },
            ]}
          >
            <Text style={{ color: active ? colors.primaryText : colors.text, fontSize: 12, fontWeight: '700' }}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 12, paddingBottom: 24, gap: 12 },
  header: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  headerTextWrap: { gap: 3 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 13 },
  searchInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  themeWrap: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  themeBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
