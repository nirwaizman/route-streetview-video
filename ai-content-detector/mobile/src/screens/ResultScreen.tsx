import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScoreDial } from '../components/ScoreDial';
import { SignalList } from '../components/SignalList';
import { Banner } from '../components/Banner';
import { VERDICT_LABEL } from '../analysis/fuse';
import { scoreColor, theme } from '../theme';
import type { AnalysisResult, ClaimCheck } from '../types';

const CLAIM_LABEL: Record<ClaimCheck['status'], string> = {
  supported: 'מאומת',
  disputed: 'הופרך',
  unsupported: 'ללא תימוכין',
  unverifiable: 'לא ניתן לאמת',
};

const CLAIM_COLOR: Record<ClaimCheck['status'], string> = {
  supported: theme.good,
  disputed: theme.bad,
  unsupported: theme.warn,
  unverifiable: theme.textDim,
};

export function ResultScreen({ result, onBack }: { result: AnalysisResult; onBack: () => void }) {
  const { scores } = result;
  const confidencePct = Math.round(scores.confidence * 100);

  const openUrl = async (url: string) => {
    try {
      if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    } catch {
      /* a dead link should not crash the screen */
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable onPress={onBack} hitSlop={8}><Text style={styles.link}>‹ בדיקה חדשה</Text></Pressable>

      <View style={styles.dials}>
        <ScoreDial score={scores.truthScore} caption="ציון אמינות התוכן" />
        <ScoreDial score={scores.aiLikelihood} caption="סבירות שנוצר ב-AI" invert />
      </View>

      <Text style={[styles.verdict, { color: scoreColor(scores.truthScore) }]}>
        {VERDICT_LABEL[result.verdict]}
      </Text>
      <Text style={styles.confidence}>
        רמת ביטחון הבדיקה: {confidencePct}%{result.offline ? ' · ניתוח מקומי בלבד' : ''}
      </Text>

      {confidencePct < 40 ? (
        <Banner tone="warn">
          יש מעט מדי מידע לבדיקה חד-משמעית. התייחסו לתוצאה כאינדיקציה בלבד.
        </Banner>
      ) : null}
      {result.warnings.map((w) => (
        <Banner key={w} tone="info">{w}</Banner>
      ))}

      {result.claims.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>בדיקת טענות</Text>
          {result.claims.map((c, i) => (
            <View key={`${i}-${c.claim.slice(0, 24)}`} style={styles.claim}>
              <Text style={[styles.claimStatus, { color: CLAIM_COLOR[c.status] }]}>{CLAIM_LABEL[c.status]}</Text>
              <Text style={styles.claimText}>{c.claim}</Text>
              <Text style={styles.claimExplain}>{c.explanation}</Text>
              {c.sources.map((s) => (
                <Pressable key={s.url} onPress={() => openUrl(s.url)}>
                  <Text style={styles.source} numberOfLines={1}>↗ {s.title || s.url}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>מה זיהינו</Text>
        <SignalList signals={result.signals} />
      </View>

      <Text style={styles.disclaimer}>
        הכלי מספק הערכה הסתברותית ואינו מהווה קביעה עובדתית. בדקו תמיד מול מקור ראשוני.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  link: { color: theme.accent, fontSize: 15, textAlign: 'right' },
  dials: { flexDirection: 'row-reverse', justifyContent: 'space-around', marginTop: 20 },
  verdict: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginTop: 22 },
  confidence: { color: theme.textDim, textAlign: 'center', marginTop: 6, marginBottom: 18 },
  card: {
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    marginTop: 14,
  },
  cardTitle: { color: theme.text, fontSize: 17, fontWeight: '700', textAlign: 'right', marginBottom: 14 },
  claim: { marginBottom: 16 },
  claimStatus: { fontSize: 12, fontWeight: '700', textAlign: 'right' },
  claimText: { color: theme.text, fontSize: 15, textAlign: 'right', marginTop: 4 },
  claimExplain: { color: theme.textDim, fontSize: 13, textAlign: 'right', marginTop: 4, lineHeight: 18 },
  source: { color: theme.accent, fontSize: 12, textAlign: 'right', marginTop: 4 },
  disclaimer: { color: theme.textDim, fontSize: 12, textAlign: 'center', marginTop: 24, lineHeight: 18 },
});
