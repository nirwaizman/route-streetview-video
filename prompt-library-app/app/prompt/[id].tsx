import * as Clipboard from 'expo-clipboard';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { ModelScoreBar } from '../../src/components/ModelScoreBar';
import { getCategory } from '../../src/data/categories';
import { getPrompt, PROMPTS } from '../../src/data/prompts';
import { useLocale } from '../../src/i18n/LocaleProvider';
import { extractPlaceholders, fillPlaceholders } from '../../src/lib/prompts';
import { useFavorites } from '../../src/store/FavoritesProvider';
import { theme } from '../../src/theme';

export default function PromptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { L, t, isRTL } = useLocale();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const prompt = getPrompt(id);
  const body = prompt ? L(prompt.text) : '';
  const placeholders = useMemo(() => extractPlaceholders(body), [body]);
  const finalText = useMemo(() => fillPlaceholders(body, values), [body, values]);

  if (!prompt) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>{t('notFound')}</Text>
      </View>
    );
  }

  const category = getCategory(prompt.categoryId);
  const saved = isFavorite(prompt.id);

  const onCopy = async () => {
    await Clipboard.setStringAsync(finalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const onShare = () => {
    Share.share({ message: finalText }).catch(() => {});
  };

  return (
    <>
      <Stack.Screen options={{ title: category ? `${category.emoji} ${L(category.title)}` : '' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.titleRow, isRTL && styles.rowRTL]}>
          <Text style={[styles.title, isRTL && styles.rtlText]}>{L(prompt.title)}</Text>
          <Pressable hitSlop={10} onPress={() => toggleFavorite(prompt.id)}>
            <Text style={styles.star}>{saved ? '⭐' : '☆'}</Text>
          </Pressable>
        </View>

        <View style={[styles.tagRow, isRTL && styles.rowRTL]}>
          {prompt.tags[isRTL ? 'he' : 'en'].map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>

        <ModelScoreBar prompt={prompt} />

        {placeholders.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t('fillPlaceholders')}
            </Text>
            {placeholders.map((label) => (
              <View key={label} style={styles.field}>
                <Text style={[styles.fieldLabel, isRTL && styles.rtlText]}>{label}</Text>
                <TextInput
                  style={[styles.input, isRTL && styles.rtlText]}
                  value={values[label] ?? ''}
                  onChangeText={(text) => setValues((prev) => ({ ...prev, [label]: text }))}
                  placeholder={label}
                  placeholderTextColor={theme.colors.textMuted}
                  multiline
                />
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('promptText')}</Text>
          <View style={styles.promptBox}>
            <Text style={[styles.promptText, isRTL && styles.rtlText]} selectable>
              {finalText}
            </Text>
          </View>
        </View>

        <View style={[styles.actions, isRTL && styles.rowRTL]}>
          <Pressable style={[styles.button, styles.primaryButton]} onPress={onCopy}>
            <Text style={styles.primaryButtonText}>
              {copied ? `✓ ${t('copied')}` : `📋 ${t('copy')}`}
            </Text>
          </Pressable>
          <Pressable style={[styles.button, styles.secondaryButton]} onPress={onShare}>
            <Text style={styles.secondaryButtonText}>↗ {t('share')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: theme.spacing(4), paddingBottom: theme.spacing(10), gap: theme.spacing(4) },
  rowRTL: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing(3) },
  title: { flex: 1, color: theme.colors.text, fontSize: theme.font.xl, fontWeight: '700' },
  star: { fontSize: 24, color: theme.colors.star },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing(2) },
  tag: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing(2.5),
    paddingVertical: theme.spacing(1),
  },
  tagText: { color: theme.colors.textMuted, fontSize: theme.font.xs },
  section: { gap: theme.spacing(2.5) },
  sectionTitle: { color: theme.colors.text, fontSize: theme.font.md, fontWeight: '700' },
  field: { gap: theme.spacing(1.5) },
  fieldLabel: { color: theme.colors.textMuted, fontSize: theme.font.xs },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing(3),
    paddingVertical: theme.spacing(2.5),
    color: theme.colors.text,
    fontSize: theme.font.sm,
    minHeight: 44,
  },
  promptBox: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    padding: theme.spacing(4),
  },
  promptText: { color: theme.colors.text, fontSize: theme.font.sm, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: theme.spacing(3) },
  button: {
    flex: 1,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(3.5),
    alignItems: 'center',
  },
  primaryButton: { backgroundColor: theme.colors.accent },
  primaryButtonText: { color: '#FFFFFF', fontSize: theme.font.md, fontWeight: '700' },
  secondaryButton: { borderWidth: 1, borderColor: theme.colors.border },
  secondaryButtonText: { color: theme.colors.text, fontSize: theme.font.md, fontWeight: '600' },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missingText: { color: theme.colors.textMuted, fontSize: theme.font.md },
});

/** Used only by the web static export, so every prompt gets its own page. */
export function generateStaticParams() {
  return PROMPTS.map((p) => ({ id: p.id }));
}
