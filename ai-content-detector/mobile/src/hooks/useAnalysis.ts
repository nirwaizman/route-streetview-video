import { useCallback, useRef, useState } from 'react';
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { analyzeText } from '../analysis/textHeuristics';
import { imageSignals, inspectImage } from '../analysis/imageForensics';
import { fuse, toVerdict } from '../analysis/fuse';
import { ApiError, verifyWithServer } from '../api/client';
import { addToHistory } from '../storage/history';
import { isValidBaseUrl, type Settings } from '../storage/settings';
import type { AnalysisInput, AnalysisResult, Signal } from '../types';

/** Server payload ceiling. Larger posts are truncated rather than rejected. */
const MAX_TEXT_CHARS = 12_000;
const MAX_UPLOAD_DIMENSION = 1024;

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Re-encodes the image small enough to upload. Metadata is intentionally analysed
 * on the ORIGINAL file before this step, because re-encoding destroys EXIF/C2PA.
 */
async function prepareUpload(uri: string): Promise<{ base64: string; mimeType: string } | null> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: MAX_UPLOAD_DIMENSION } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true },
    );
    if (!result.base64) return null;
    return { base64: result.base64, mimeType: 'image/jpeg' };
  } catch {
    try {
      const info = await FileSystem.getInfoAsync(uri, { size: true });
      const size = 'size' in info && typeof info.size === 'number' ? info.size : Number.MAX_SAFE_INTEGER;
      if (!info.exists || size > 4_000_000) return null;
      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      return { base64, mimeType: 'image/jpeg' };
    } catch {
      return null;
    }
  }
}

export interface AnalysisState {
  running: boolean;
  stage: string;
  result: AnalysisResult | null;
  error: string | null;
}

export function useAnalysis(settings: Settings) {
  const [state, setState] = useState<AnalysisState>({
    running: false,
    stage: '',
    result: null,
    error: null,
  });
  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState((s) => (s.running ? { ...s, running: false, stage: '', error: 'הבדיקה בוטלה' } : s));
  }, []);

  const run = useCallback(
    async (input: AnalysisInput): Promise<AnalysisResult | null> => {
      const text = (input.text ?? '').slice(0, MAX_TEXT_CHARS);
      const hasText = text.trim().length > 0;
      const hasImage = typeof input.imageUri === 'string' && input.imageUri.length > 0;

      if (!hasText && !hasImage) {
        setState({ running: false, stage: '', result: null, error: 'אין תוכן לבדיקה' });
        return null;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState({ running: true, stage: 'ניתוח מקומי…', result: null, error: null });

      const warnings: string[] = [];
      const signals: Signal[] = [];
      let contentMass = 0;

      try {
        const textAnalysis = hasText ? analyzeText(text) : null;
        if (textAnalysis) {
          signals.push(...textAnalysis.signals);
          contentMass += textAnalysis.wordCount;
          if (textAnalysis.wordCount < 15) {
            warnings.push('הטקסט קצר מדי לניתוח סגנוני אמין.');
          }
        }

        if (hasImage) {
          setState((s) => ({ ...s, stage: 'בדיקת מטא-דאטה של התמונה…' }));
          const forensics = await inspectImage(input.imageUri as string);
          signals.push(...imageSignals(forensics));
          if (forensics.error) warnings.push('ניתוח התמונה נכשל חלקית.');
          else contentMass += 60;
        }

        if (controller.signal.aborted) return null;

        let serverAi: number | undefined;
        let serverTruth: number | undefined;
        let serverConfidence: number | undefined;
        let claims: AnalysisResult['claims'] = [];
        let offline = true;

        const canGoOnline = settings.onlineVerification && isValidBaseUrl(settings.apiBaseUrl);
        if (!settings.onlineVerification) {
          warnings.push('אימות מקוון כבוי — הציון מבוסס על היוריסטיקות מקומיות בלבד.');
        } else if (!isValidBaseUrl(settings.apiBaseUrl)) {
          warnings.push('לא הוגדרה כתובת שרת תקינה בהגדרות.');
        }

        if (canGoOnline) {
          setState((s) => ({ ...s, stage: 'אימות עובדות מול מקורות…' }));
          let upload: { base64: string; mimeType: string } | null = null;
          if (hasImage) {
            upload = await prepareUpload(input.imageUri as string);
            if (!upload) warnings.push('התמונה גדולה מדי לשליחה — נבדקה מקומית בלבד.');
          }

          try {
            const response = await verifyWithServer(
              settings.apiBaseUrl,
              {
                text: hasText ? text : undefined,
                imageBase64: upload?.base64,
                imageMimeType: upload?.mimeType,
                sourceUrl: input.sourceUrl,
                language: textAnalysis?.language,
                candidateClaims: textAnalysis?.candidateClaims ?? [],
              },
              controller.signal,
            );
            serverAi = response.aiLikelihood;
            serverTruth = response.truthScore;
            serverConfidence = response.confidence;
            claims = response.claims;
            signals.push(...response.signals);
            offline = false;
          } catch (err) {
            const message = err instanceof ApiError ? err.message : 'האימות המקוון נכשל';
            warnings.push(`${message} — מוצג ניתוח מקומי בלבד.`);
          }
        }

        if (controller.signal.aborted) return null;

        const scores = fuse({
          signals,
          claims,
          serverAiLikelihood: serverAi,
          serverTruthScore: serverTruth,
          serverConfidence,
          contentMass,
        });

        const result: AnalysisResult = {
          id: makeId(),
          createdAt: Date.now(),
          input: { ...input, text },
          scores,
          verdict: toVerdict(scores),
          signals: signals.sort((a, b) => Math.abs(b.impact * b.weight) - Math.abs(a.impact * a.weight)),
          claims,
          offline,
          warnings,
        };

        await addToHistory(result);
        setState({ running: false, stage: '', result, error: null });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'שגיאה לא צפויה';
        setState({ running: false, stage: '', result: null, error: message });
        return null;
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [settings],
  );

  const reset = useCallback(() => setState({ running: false, stage: '', result: null, error: null }), []);

  return { ...state, run, cancel, reset };
}
