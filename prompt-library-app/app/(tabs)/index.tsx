import { Link } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PromptCard } from '../../src/components/PromptCard';
import { CATEGORIES } from '../../src/data/categories';
import { featuredPrompts, promptsInCategory } from '../../src/data/prompts';
import { useLocale } from '../../src/i18n/LocaleProvider';
import { theme } from '../../src/theme';

export default function HomeScreen() {
  const { L, t, isRTL, toggleLocale } = useLocale();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={[styles.header, isRTL && styles.rowRTL]}>
        <View style={styles.headerText}>
          <Text style={[styles.appName, isRTL && styles.rtlText]}>{t('appName')}</Text>
          <Text style={[styles.tagline, isRTL && styles.rtlText]}>{t('tagline')}</Text>
        </View>
        <Pressable style={styles.langButton} onPress={toggleLocale}>
          <Text style={styles.langText}>{t('language')}</Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('categories')}</Text>
      <View style={styles.grid}>
        {CATEGORIES.map((category) => (
          <Link key={category.id} href={`/category/${category.id}`} asChild>
            <Pressable
              style={StyleSheet.flatten([styles.categoryCard, { borderColor: category.color }])}>
              <Text style={styles.categoryEmoji}>{category.emoji}</Text>
              <Text style={[styles.categoryTitle, isRTL && styles.rtlText]} numberOfLines={2}>
                {L(category.title)}
              </Text>
              <Text style={[styles.categoryCount, isRTL && styles.rtlText]}>
                {promptsInCategory(category.id).length} {t('promptsCount')}
              </Text>
            </Pressable>
          </Link>
        ))}
      </View>

      <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('featured')}</Text>
      {featuredPrompts().map((prompt) => (
        <PromptCard key={prompt.id} prompt={prompt} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: theme.spacing(4), paddingBottom: theme.spacing(10) },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(5),
    gap: theme.spacing(3),
  },
  rowRTL: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  headerText: { flex: 1, gap: theme.spacing(1) },
  appName: { color: theme.colors.text, fontSize: theme.font.xxl, fontWeight: '800' },
  tagline: { color: theme.colors.textMuted, fontSize: theme.font.sm },
  langButton: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing(3),
    paddingVertical: theme.spacing(1.5),
  },
  langText: { color: theme.colors.accentSoft, fontSize: theme.font.sm, fontWeight: '600' },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.font.lg,
    fontWeight: '700',
    marginBottom: theme.spacing(3),
    marginTop: theme.spacing(2),
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing(3),
    marginBottom: theme.spacing(4),
  },
  categoryCard: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: theme.spacing(4),
    gap: theme.spacing(1.5),
  },
  categoryEmoji: { fontSize: 26 },
  categoryTitle: { color: theme.colors.text, fontSize: theme.font.md, fontWeight: '600' },
  categoryCount: { color: theme.colors.textMuted, fontSize: theme.font.xs },
});
