import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { scoreColor, theme } from '../theme';

interface Props {
  score: number;
  caption: string;
  size?: number;
  /** When true a high number is bad (e.g. AI likelihood) and colours invert. */
  invert?: boolean;
}

export function ScoreDial({ score, caption, size = 148, invert = false }: Props) {
  const safe = Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = scoreColor(invert ? 100 - safe : safe);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={theme.border} strokeWidth={stroke} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={circumference * (1 - safe / 100)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <Text style={[styles.value, { color }]}>{Math.round(safe)}</Text>
      </View>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  value: { fontSize: 40, fontWeight: '800' },
  caption: { color: theme.textDim, marginTop: 8, fontSize: 13, textAlign: 'center' },
});
