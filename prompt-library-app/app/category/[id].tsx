import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PromptCard } from '../../src/components/PromptCard';
import { CATEGORIES, getCategory } from '../../src/data/categories';
import { promptsInCategory } from '../../src/data/prompts';
import { useLocale } from '../../src/i18n/LocaleProvider';
import { theme } from '../../src/theme';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { L, isRTL } = useLocale();

  const category = getCategory(id);
  const prompts = promptsInCategory(id);

  return (
    <>
      <Stack.Screen
        options={{
          title: category ? `${category.emoji} ${L(category.title)}` : id,
        }}
      />
      <FlatList
        data={prompts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PromptCard prompt={item} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          category ? (
            <View style={styles.header}>
              <Text style={[styles.description, isRTL && styles.rtlText]}>
                {L(category.description)}
              </Text>
            </View>
          ) : null
        }
      />
    </>
  );
}

/** Used only by the web static export, so every category gets its own page. */
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ id: c.id }));
}

const styles = StyleSheet.create({
  list: { padding: theme.spacing(4), paddingBottom: theme.spacing(8) },
  header: { marginBottom: theme.spacing(4) },
  description: { color: theme.colors.textMuted, fontSize: theme.font.sm, lineHeight: 20 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
});
