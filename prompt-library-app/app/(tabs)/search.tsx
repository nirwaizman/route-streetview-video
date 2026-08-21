import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { PromptCard } from '../../src/components/PromptCard';
import { useLocale } from '../../src/i18n/LocaleProvider';
import { searchPrompts } from '../../src/lib/prompts';
import { theme } from '../../src/theme';

export default function SearchScreen() {
  const { t, locale, isRTL } = useLocale();
  const [query, setQuery] = useState('');

  const results = useMemo(() => searchPrompts(query, locale), [query, locale]);
  const trimmed = query.trim();

  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, isRTL && styles.rtlText]}
        value={query}
        onChangeText={setQuery}
        placeholder={t('searchPlaceholder')}
        placeholderTextColor={theme.colors.textMuted}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      {!trimmed ? (
        <Text style={styles.hint}>{t('searchEmpty')}</Text>
      ) : results.length === 0 ? (
        <Text style={styles.hint}>{t('noResults')}</Text>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PromptCard prompt={item} />}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing(4) },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing(4),
    paddingVertical: theme.spacing(3),
    color: theme.colors.text,
    fontSize: theme.font.md,
    marginBottom: theme.spacing(4),
  },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  hint: {
    color: theme.colors.textMuted,
    fontSize: theme.font.sm,
    textAlign: 'center',
    marginTop: theme.spacing(8),
  },
  list: { paddingBottom: theme.spacing(8) },
});
