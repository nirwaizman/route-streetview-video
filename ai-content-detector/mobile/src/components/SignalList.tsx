import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';
import type { Signal } from '../types';

export function SignalList({ signals }: { signals: Signal[] }) {
  if (signals.length === 0) {
    return <Text style={styles.empty}>לא נמצאו סימנים חריגים.</Text>;
  }
  return (
    <View>
      {signals.map((s) => {
        const negative = s.impact > 0;
        return (
          <View key={s.id} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: negative ? theme.bad : theme.good }]} />
            <View style={styles.body}>
              <Text style={styles.label}>{s.label}</Text>
              {s.evidence ? <Text style={styles.evidence} numberOfLines={2}>{s.evidence}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row-reverse', alignItems: 'flex-start', marginBottom: 12, gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  body: { flex: 1 },
  label: { color: theme.text, fontSize: 15, textAlign: 'right' },
  evidence: { color: theme.textDim, fontSize: 12, marginTop: 2, textAlign: 'right' },
  empty: { color: theme.textDim, textAlign: 'right' },
});
