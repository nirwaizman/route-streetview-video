import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PromptCard } from '../../src/components/PromptCard';
import { getPrompt } from '../../src/data/prompts';
import { Prompt } from '../../src/data/types';
import { useLocale } from '../../src/i18n/LocaleProvider';
import { useFavorites } from '../../src/store/FavoritesProvider';
import { theme } from '../../src/theme';

export default function FavoritesScreen() {
  const { t } = useLocale();
  const { favorites } = useFavorites();

  const prompts = favorites
    .map(getPrompt)
    .filter((p): p is Prompt => p !== undefined);

  if (prompts.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>⭐</Text>
        <Text style={styles.emptyText}>{t('noFavorites')}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={prompts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PromptCard prompt={item} />}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: theme.spacing(4), paddingBottom: theme.spacing(8) },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing(8),
    gap: theme.spacing(3),
  },
  emptyEmoji: { fontSize: 44 },
  emptyText: {
    color: theme.colors.textMuted,
    fontSize: theme.font.md,
    textAlign: 'center',
    lineHeight: 24,
  },
});
