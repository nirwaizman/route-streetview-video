import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { I18nManager, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useShareIntent } from 'expo-share-intent';
import { HomeScreen } from './src/screens/HomeScreen';
import { ResultScreen } from './src/screens/ResultScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useAnalysis } from './src/hooks/useAnalysis';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from './src/storage/settings';
import { theme } from './src/theme';
import type { AnalysisInput, AnalysisResult } from './src/types';

// The UI is Hebrew-first; force RTL once so shared/pasted content lays out correctly.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

type Route = 'home' | 'result' | 'history' | 'settings';

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [route, setRoute] = useState<Route>('home');
  const [pending, setPending] = useState<AnalysisInput | null>(null);
  const [viewing, setViewing] = useState<AnalysisResult | null>(null);
  const analysis = useAnalysis(settings);
  const { hasShareIntent, shareIntent, resetShareIntent, error: shareError } = useShareIntent({
    resetOnBackground: true,
  });

  useEffect(() => {
    loadSettings().then(setSettings);
  }, []);

  const updateSettings = useCallback((next: Settings) => {
    setSettings(next);
    void saveSettings(next);
  }, []);

  // Content handed over by the OS share sheet (Instagram, X, WhatsApp, Facebook…).
  useEffect(() => {
    if (!hasShareIntent || !shareIntent) return;
    const firstImage = shareIntent.files?.find((f) => (f.mimeType ?? '').startsWith('image/'));
    const text = [shareIntent.text, shareIntent.webUrl].filter(Boolean).join('\n').trim();
    if (!text && !firstImage) {
      resetShareIntent();
      return;
    }
    setPending({
      kind: text && firstImage ? 'text+image' : firstImage ? 'image' : 'text',
      text: text || undefined,
      imageUri: firstImage?.path,
      sourceUrl: shareIntent.webUrl ?? undefined,
    });
    setRoute('home');
    resetShareIntent();
  }, [hasShareIntent, shareIntent, resetShareIntent]);

  const onAnalyze = useCallback(
    async (input: AnalysisInput) => {
      const result = await analysis.run(input);
      if (result) {
        setViewing(result);
        setRoute('result');
      }
    },
    [analysis],
  );

  const homeError = useMemo(
    () => analysis.error ?? (shareError ? 'קבלת התוכן מהשיתוף נכשלה' : null),
    [analysis.error, shareError],
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.root}>
          {route === 'home' ? (
            <HomeScreen
              pending={pending}
              running={analysis.running}
              stage={analysis.stage}
              error={homeError}
              onAnalyze={onAnalyze}
              onCancel={analysis.cancel}
              onOpenHistory={() => setRoute('history')}
              onOpenSettings={() => setRoute('settings')}
            />
          ) : null}

          {route === 'result' && viewing ? (
            <ResultScreen
              result={viewing}
              onBack={() => {
                analysis.reset();
                setPending(null);
                setRoute('home');
              }}
            />
          ) : null}

          {route === 'history' ? (
            <HistoryScreen
              onBack={() => setRoute('home')}
              onOpen={(r) => {
                setViewing(r);
                setRoute('result');
              }}
            />
          ) : null}

          {route === 'settings' ? (
            <SettingsScreen settings={settings} onChange={updateSettings} onBack={() => setRoute('home')} />
          ) : null}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
});
