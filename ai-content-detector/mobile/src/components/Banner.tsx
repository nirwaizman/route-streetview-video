import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';

export function Banner({ tone, children }: { tone: 'warn' | 'bad' | 'info'; children: string }) {
  const color = tone === 'bad' ? theme.bad : tone === 'warn' ? theme.warn : theme.accent;
  return (
    <View style={[styles.box, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12, backgroundColor: theme.card },
  text: { fontSize: 13, textAlign: 'right' },
});
