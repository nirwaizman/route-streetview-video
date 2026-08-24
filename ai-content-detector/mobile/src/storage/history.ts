import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnalysisResult } from '../types';

const KEY = 'truthlens.history.v1';
const MAX_ITEMS = 50;
const MAX_TEXT_SNIPPET = 400;

/** Trim before persisting: full post bodies and image URIs would bloat storage. */
function slim(result: AnalysisResult): AnalysisResult {
  return {
    ...result,
    input: {
      ...result.input,
      text: result.input.text?.slice(0, MAX_TEXT_SNIPPET),
    },
    signals: result.signals.slice(0, 12),
    claims: result.claims.slice(0, 6),
  };
}

export async function loadHistory(): Promise<AnalysisResult[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AnalysisResult =>
        typeof item === 'object' && item !== null && typeof (item as AnalysisResult).id === 'string',
    );
  } catch {
    return [];
  }
}

export async function addToHistory(result: AnalysisResult): Promise<AnalysisResult[]> {
  const current = await loadHistory();
  const next = [slim(result), ...current].slice(0, MAX_ITEMS);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Best effort — a failed write should not fail the analysis the user just ran.
  }
  return next;
}

export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
