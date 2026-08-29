import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { VERDICT_LABEL } from '../analysis/fuse';
import { clearHistory, loadHistory } from '../storage/history';
import { scoreColor, theme } from '../theme';
import type { AnalysisResult } from '../types';

export function HistoryScreen({ onBack, onOpen }: { onBack: () => void; onOpen: (r: AnalysisResult) => void }) {
  const [items, setItems] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    loadHistory().then((history) => {
      if (alive) {
        setItems(history);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={8}><Text style={styles.link}>‹ חזרה</Text></Pressable>
        {items.length > 0 ? (
          <Pressable onPress={() => clearHistory().then(() => setItems([]))} hitSlop={8}>
            <Text style={styles.link}>נקה הכל</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.title}>בדיקות אחרונות</Text>
      {loading ? null : items.length === 0 ? (
        <Text style={styles.empty}>עדיין לא ביצעתם בדיקות.</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable style={styles.row} onPress={() => onOpen(item)}>
              <Text style={[styles.score, { color: scoreColor(item.scores.truthScore) }]}>
                {item.scores.truthScore}
              </Text>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle} numberOfLines={2}>
                  {item.input.text?.trim() || (item.input.kind === 'image' ? 'תמונה' : 'ללא טקסט')}
                </Text>
                <Text style={styles.rowMeta}>
                  {VERDICT_LABEL[item.verdict]} · {new Date(item.createdAt).toLocaleDateString('he-IL')}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  title: { color: theme.text, fontSize: 22, fontWeight: '800', textAlign: 'right', marginVertical: 16 },
  link: { color: theme.accent, fontSize: 15 },
  empty: { color: theme.textDim, textAlign: 'center', marginTop: 40 },
  row: {
    flexDirection: 'row-reverse',
    gap: 14,
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
  },
  rowBody: { flex: 1 },
  score: { fontSize: 22, fontWeight: '800', width: 44, textAlign: 'center' },
  rowTitle: { color: theme.text, textAlign: 'right' },
  rowMeta: { color: theme.textDim, fontSize: 12, textAlign: 'right', marginTop: 4 },
});
