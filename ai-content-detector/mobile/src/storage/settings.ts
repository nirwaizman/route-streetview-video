import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

export interface Settings {
  apiBaseUrl: string;
  /** When false the app never leaves the device — heuristics only. */
  onlineVerification: boolean;
}

const KEY = 'truthlens.settings.v1';

function defaultBaseUrl(): string {
  const extra = Constants.expoConfig?.extra as { defaultApiBaseUrl?: string } | undefined;
  return typeof extra?.defaultApiBaseUrl === 'string' ? extra.defaultApiBaseUrl : '';
}

export const DEFAULT_SETTINGS: Settings = {
  apiBaseUrl: defaultBaseUrl(),
  onlineVerification: true,
};

export function isValidBaseUrl(value: string): boolean {
  if (value.trim() === '') return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      apiBaseUrl: typeof parsed.apiBaseUrl === 'string' ? parsed.apiBaseUrl : DEFAULT_SETTINGS.apiBaseUrl,
      onlineVerification:
        typeof parsed.onlineVerification === 'boolean'
          ? parsed.onlineVerification
          : DEFAULT_SETTINGS.onlineVerification,
    };
  } catch {
    return DEFAULT_SETTINGS; // corrupt storage must not brick the app
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage full / unavailable: settings stay in memory for this session.
  }
}
