import * as Clipboard from 'expo-clipboard';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { AI_MODELS } from '../src/data/models';
import { useLocale } from '../src/i18n/LocaleProvider';
import { buildPlan, PlanStep, planToText, topModel } from '../src/lib/planner';
import { theme } from '../src/theme';

export default function PlanScreen() {
  const { goal } = useLocalSearchParams<{ goal: string }>();
  const { t, isRTL, locale } = useLocale();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [copiedAll, setCopiedAll] = useState(false);

  const plan = useMemo(
    () => (goal ? buildPlan(goal, locale) : null),
    [goal, locale]
  );

  if (!plan) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>{t('planEmpty')}</Text>
      </View>
    );
  }

  const completed = plan.steps.filter((s) => done[s.id]).length;

  const copyAll = async () => {
    await Clipboard.setStringAsync(planToText(plan, locale));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  return (
    <>
      <Stack.Screen options={{ title: t('planTitle') }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={StyleSheet.flatten([styles.summary, { borderColor: plan.color }])}>
          <Text style={[styles.goal, isRTL && styles.rtlText]}>{plan.goal}</Text>
          <Text style={[styles.typeLine, isRTL && styles.rtlText]}>
            {t('planTypeLabel')}: {plan.emoji} {plan.typeTitle} · {plan.steps.length} {t('planSteps')}
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={StyleSheet.flatten([
                styles.progressFill,
                {
                  width: `${(completed / plan.steps.length) * 100}%`,
                  backgroundColor: plan.color,
                },
              ])}
            />
          </View>
          <Text style={[styles.progressText, isRTL && styles.rtlText]}>
            {completed}/{plan.steps.length} {t('planProgress')}
          </Text>
        </View>

        <Text style={[styles.hint, isRTL && styles.rtlText]}>💡 {t('planHint')}</Text>

        {plan.steps.map((step) => (
          <StepCard
            key={step.id}
            step={step}
            done={!!done[step.id]}
            open={!!open[step.id]}
            onToggleDone={() => setDone((prev) => ({ ...prev, [step.id]: !prev[step.id] }))}
            onToggleOpen={() => setOpen((prev) => ({ ...prev, [step.id]: !prev[step.id] }))}
          />
        ))}

        <View style={styles.footerActions}>
          <Pressable style={StyleSheet.flatten([styles.button, styles.primaryButton])} onPress={copyAll}>
            <Text style={styles.buttonText}>
              {copiedAll ? `✓ ${t('copied')}` : `📋 ${t('planCopyAll')}`}
            </Text>
          </Pressable>
          <Pressable
            style={StyleSheet.flatten([styles.button, styles.secondaryButton])}
            onPress={() => Share.share({ message: planToText(plan, locale) }).catch(() => {})}>
            <Text style={styles.buttonText}>↗ {t('share')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}

function StepCard({
  step,
  done,
  open,
  onToggleDone,
  onToggleOpen,
}: {
  step: PlanStep;
  done: boolean;
  open: boolean;
  onToggleDone: () => void;
  onToggleOpen: () => void;
}) {
  const { t, isRTL } = useLocale();
  const [copied, setCopied] = useState(false);
  const model = AI_MODELS[topModel(step.modelRatings)];

  const copy = async () => {
    await Clipboard.setStringAsync(step.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <View style={StyleSheet.flatten([styles.card, done && styles.cardDone])}>
      <View style={[styles.cardHead, isRTL && styles.rowRTL]}>
        <Pressable onPress={onToggleDone} hitSlop={8} style={styles.checkbox}>
          <Text style={styles.checkboxText}>{done ? '✓' : String(step.index)}</Text>
        </Pressable>
        <View style={styles.cardHeadText}>
          <Text style={[styles.stepTitle, isRTL && styles.rtlText]}>{step.title}</Text>
          <Text style={[styles.stepOutcome, isRTL && styles.rtlText]}>{step.outcome}</Text>
        </View>
      </View>

      <View style={[styles.metaRow, isRTL && styles.rowRTL]}>
        <View style={StyleSheet.flatten([styles.modelBadge, { borderColor: model.color }])}>
          <Text style={StyleSheet.flatten([styles.modelBadgeText, { color: model.color }])}>
            {model.emoji} {t('bestFor')} {model.name} · {step.modelRatings[model.id]}/10
          </Text>
        </View>
      </View>
      <Text style={[styles.note, isRTL && styles.rtlText]}>{step.ratingNote}</Text>

      {open ? (
        <View style={styles.promptBox}>
          <Text style={[styles.promptText, isRTL && styles.rtlText]} selectable>
            {step.prompt}
          </Text>
        </View>
      ) : null}

      <View style={[styles.cardActions, isRTL && styles.rowRTL]}>
        <Pressable style={StyleSheet.flatten([styles.smallButton, styles.primaryButton])} onPress={copy}>
          <Text style={styles.smallButtonText}>{copied ? `✓ ${t('copied')}` : `📋 ${t('copy')}`}</Text>
        </Pressable>
        <Pressable
          style={StyleSheet.flatten([styles.smallButton, styles.secondaryButton])}
          onPress={onToggleOpen}>
          <Text style={styles.smallButtonText}>{open ? t('hidePrompt') : t('showPrompt')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: theme.spacing(4), paddingBottom: theme.spacing(10) },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missingText: { color: theme.colors.textMuted, fontSize: theme.font.md },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  rowRTL: { flexDirection: 'row-reverse' },

  summary: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderRadius: theme.radius.lg,
    padding: theme.spacing(4),
    gap: theme.spacing(2),
  },
  goal: { color: theme.colors.text, fontSize: theme.font.lg, fontWeight: '700' },
  typeLine: { color: theme.colors.textMuted, fontSize: theme.font.xs },
  progressTrack: {
    height: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceAlt,
    overflow: 'hidden',
    marginTop: theme.spacing(1),
  },
  progressFill: { height: '100%', borderRadius: theme.radius.pill },
  progressText: { color: theme.colors.textMuted, fontSize: theme.font.xs },

  hint: {
    color: theme.colors.textMuted,
    fontSize: theme.font.xs,
    lineHeight: 18,
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(2),
  },

  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing(4),
    marginTop: theme.spacing(3),
    gap: theme.spacing(2.5),
  },
  cardDone: { opacity: 0.55, borderColor: theme.colors.success },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing(3) },
  cardHeadText: { flex: 1, gap: theme.spacing(1) },
  checkbox: {
    width: 30,
    height: 30,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxText: { color: theme.colors.accentSoft, fontSize: theme.font.sm, fontWeight: '700' },
  stepTitle: { color: theme.colors.text, fontSize: theme.font.md, fontWeight: '700' },
  stepOutcome: { color: theme.colors.textMuted, fontSize: theme.font.xs, lineHeight: 18 },

  metaRow: { flexDirection: 'row' },
  modelBadge: {
    borderWidth: 1,
    borderRadius: theme.radius.pill,
    paddingVertical: theme.spacing(1),
    paddingHorizontal: theme.spacing(2.5),
  },
  modelBadgeText: { fontSize: theme.font.xs, fontWeight: '700' },
  note: { color: theme.colors.textMuted, fontSize: theme.font.xs, lineHeight: 17 },

  promptBox: {
    backgroundColor: theme.colors.bg,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing(3.5),
  },
  promptText: { color: theme.colors.text, fontSize: theme.font.sm, lineHeight: 22 },

  cardActions: { flexDirection: 'row', gap: theme.spacing(2) },
  smallButton: {
    flex: 1,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(2.5),
    alignItems: 'center',
  },
  smallButtonText: { color: theme.colors.text, fontSize: theme.font.sm, fontWeight: '600' },

  footerActions: { flexDirection: 'row', gap: theme.spacing(3), marginTop: theme.spacing(6) },
  button: {
    flex: 1,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(3.5),
    alignItems: 'center',
  },
  buttonText: { color: theme.colors.text, fontSize: theme.font.sm, fontWeight: '700' },
  primaryButton: { backgroundColor: theme.colors.accent },
  secondaryButton: {
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
});
