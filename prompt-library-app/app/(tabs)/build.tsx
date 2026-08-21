import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { BLUEPRINTS } from '../../src/data/blueprints';
import { useLocale } from '../../src/i18n/LocaleProvider';
import { EXAMPLE_GOALS } from '../../src/lib/planner';
import { theme } from '../../src/theme';

const MIN_GOAL_LENGTH = 6;

export default function BuildScreen() {
  const { L, t, isRTL, locale } = useLocale();
  const [goal, setGoal] = useState('');
  const trimmed = goal.trim();
  const ready = trimmed.length >= MIN_GOAL_LENGTH;

  const submit = (text: string) => {
    const value = text.trim();
    if (value.length < MIN_GOAL_LENGTH) return;
    router.push({ pathname: '/plan', params: { goal: value } });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, isRTL && styles.rtlText]}>{t('buildTitle')}</Text>
        <Text style={[styles.intro, isRTL && styles.rtlText]}>{t('buildIntro')}</Text>

        <TextInput
          style={[styles.input, isRTL && styles.rtlText]}
          placeholder={t('buildPlaceholder')}
          placeholderTextColor={theme.colors.textMuted}
          value={goal}
          onChangeText={setGoal}
          multiline
          textAlignVertical="top"
          onSubmitEditing={() => submit(goal)}
        />

        <Pressable
          style={StyleSheet.flatten([styles.cta, !ready && styles.ctaDisabled])}
          disabled={!ready}
          onPress={() => submit(goal)}>
          <Text style={styles.ctaText}>{t('buildAction')}</Text>
        </Pressable>

        {trimmed.length > 0 && !ready ? (
          <Text style={[styles.hint, isRTL && styles.rtlText]}>{t('buildTooShort')}</Text>
        ) : null}

        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('buildExamples')}</Text>
        <View style={styles.examples}>
          {EXAMPLE_GOALS[locale].map((example) => (
            <Pressable key={example} style={styles.chip} onPress={() => submit(example)}>
              <Text style={[styles.chipText, isRTL && styles.rtlText]}>{example}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {locale === 'he' ? 'סוגי פרויקטים נתמכים' : 'Supported project types'}
        </Text>
        <View style={styles.typeRow}>
          {BLUEPRINTS.filter((b) => b.id !== 'generic').map((blueprint) => (
            <View
              key={blueprint.id}
              style={StyleSheet.flatten([styles.typeChip, { borderColor: blueprint.color }])}>
              <Text style={styles.typeText}>
                {blueprint.emoji} {L(blueprint.title)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: theme.spacing(4), paddingBottom: theme.spacing(10) },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  title: {
    color: theme.colors.text,
    fontSize: theme.font.xl,
    fontWeight: '800',
    marginBottom: theme.spacing(2),
  },
  intro: {
    color: theme.colors.textMuted,
    fontSize: theme.font.sm,
    lineHeight: 21,
    marginBottom: theme.spacing(5),
  },
  input: {
    minHeight: 110,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing(3.5),
    color: theme.colors.text,
    fontSize: theme.font.md,
    lineHeight: 22,
  },
  cta: {
    marginTop: theme.spacing(4),
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(3.5),
    alignItems: 'center',
  },
  ctaDisabled: { backgroundColor: theme.colors.surfaceAlt },
  ctaText: { color: theme.colors.text, fontSize: theme.font.md, fontWeight: '700' },
  hint: {
    color: theme.colors.textMuted,
    fontSize: theme.font.xs,
    marginTop: theme.spacing(2),
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.font.md,
    fontWeight: '700',
    marginTop: theme.spacing(6),
    marginBottom: theme.spacing(3),
  },
  examples: { gap: theme.spacing(2) },
  chip: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(3),
    paddingHorizontal: theme.spacing(3.5),
  },
  chipText: { color: theme.colors.text, fontSize: theme.font.sm },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing(2) },
  typeChip: {
    borderWidth: 1,
    borderRadius: theme.radius.pill,
    paddingVertical: theme.spacing(1.5),
    paddingHorizontal: theme.spacing(3),
  },
  typeText: { color: theme.colors.textMuted, fontSize: theme.font.xs },
});
