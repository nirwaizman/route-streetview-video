import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { rankedModels } from '../data/models';
import { Prompt } from '../data/types';
import { useLocale } from '../i18n/LocaleProvider';
import { theme } from '../theme';

export function ModelScoreBar({ prompt }: { prompt: Prompt }) {
  const { t, L, isRTL } = useLocale();
  const ranked = rankedModels(prompt);

  return (
    <View style={styles.container}>
      <Text style={[styles.heading, isRTL && styles.rtlText]}>{t('modelScores')}</Text>

      {ranked.map(({ model, score }, index) => (
        <View key={model.id} style={[styles.row, isRTL && styles.rowRTL]}>
          <Text style={styles.name}>
            {model.emoji} {model.name}
          </Text>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${score * 10}%`,
                  backgroundColor: model.color,
                  opacity: index === 0 ? 1 : 0.6,
                },
              ]}
            />
          </View>
          <Text style={[styles.score, index === 0 && { color: model.color }]}>{score}/10</Text>
        </View>
      ))}

      <Text style={[styles.note, isRTL && styles.rtlText]}>💡 {L(prompt.ratingNote)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing(4),
    gap: theme.spacing(2.5),
  },
  heading: { color: theme.colors.text, fontSize: theme.font.md, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing(2) },
  rowRTL: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  name: { width: 96, color: theme.colors.text, fontSize: theme.font.sm },
  track: {
    flex: 1,
    height: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: theme.radius.pill },
  score: { width: 44, color: theme.colors.textMuted, fontSize: theme.font.xs, fontWeight: '600' },
  note: { color: theme.colors.textMuted, fontSize: theme.font.xs, lineHeight: 18 },
});
