import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCategory } from '../data/categories';
import { bestModel } from '../data/models';
import { Prompt } from '../data/types';
import { useLocale } from '../i18n/LocaleProvider';
import { useFavorites } from '../store/FavoritesProvider';
import { theme } from '../theme';

export function PromptCard({ prompt }: { prompt: Prompt }) {
  const { L, t, isRTL } = useLocale();
  const { isFavorite, toggleFavorite } = useFavorites();
  const category = getCategory(prompt.categoryId);
  const top = bestModel(prompt);
  const saved = isFavorite(prompt.id);

  return (
    <Link href={`/prompt/${prompt.id}`} asChild>
      <Pressable style={styles.card}>
        <View style={[styles.row, isRTL && styles.rowRTL]}>
          <Text style={styles.emoji}>{category?.emoji ?? '💡'}</Text>
          <Text style={[styles.title, isRTL && styles.rtlText]} numberOfLines={2}>
            {L(prompt.title)}
          </Text>
          <Pressable
            hitSlop={10}
            onPress={(e) => {
              e.stopPropagation();
              toggleFavorite(prompt.id);
            }}>
            <Text style={styles.star}>{saved ? '⭐' : '☆'}</Text>
          </Pressable>
        </View>

        <Text style={[styles.preview, isRTL && styles.rtlText]} numberOfLines={2}>
          {L(prompt.text)}
        </Text>

        <View style={[styles.row, isRTL && styles.rowRTL]}>
          <View style={[styles.badge, { borderColor: top.color }]}>
            <Text style={[styles.badgeText, { color: top.color }]}>
              {top.emoji} {t('bestFor')}: {top.name} · {prompt.modelRatings[top.id]}/10
            </Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing(4),
    marginBottom: theme.spacing(3),
    gap: theme.spacing(2),
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing(2) },
  rowRTL: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  emoji: { fontSize: theme.font.lg },
  title: { flex: 1, color: theme.colors.text, fontSize: theme.font.md, fontWeight: '600' },
  star: { fontSize: theme.font.lg, color: theme.colors.star },
  preview: { color: theme.colors.textMuted, fontSize: theme.font.sm, lineHeight: 20 },
  badge: {
    borderWidth: 1,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing(2.5),
    paddingVertical: theme.spacing(1),
  },
  badgeText: { fontSize: theme.font.xs, fontWeight: '600' },
});
