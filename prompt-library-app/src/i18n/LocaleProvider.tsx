import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager } from 'react-native';

import { Locale, Localized } from '../data/types';
import { t as translate, UIKey } from './strings';

const STORAGE_KEY = 'promptlib.locale';

interface LocaleContextValue {
  locale: Locale;
  isRTL: boolean;
  ready: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: UIKey) => string;
  /** Pick the current language out of a bilingual field. */
  L: (value: Localized) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function deviceLocale(): Locale {
  const tag = Localization.getLocales()[0]?.languageCode ?? 'en';
  return tag === 'he' || tag === 'iw' ? 'he' : 'en';
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('he');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let stored: string | null = null;
      try {
        stored = await AsyncStorage.getItem(STORAGE_KEY);
      } catch {
        // Storage unavailable — fall back to the device language.
      }
      if (cancelled) return;
      setLocaleState(stored === 'he' || stored === 'en' ? stored : deviceLocale());
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
    const shouldBeRTL = next === 'he';
    // Native RTL flips only take effect after a reload; layout styles below
    // handle direction on the fly so the UI stays usable either way.
    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.allowRTL(shouldBeRTL);
    }
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      isRTL: locale === 'he',
      ready,
      setLocale,
      toggleLocale: () => setLocale(locale === 'he' ? 'en' : 'he'),
      t: (key: UIKey) => translate(key, locale),
      L: (v: Localized) => v[locale],
    }),
    [locale, ready, setLocale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within a LocaleProvider');
  return ctx;
}
