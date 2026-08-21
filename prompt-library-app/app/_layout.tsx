import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LocaleProvider } from '../src/i18n/LocaleProvider';
import { FavoritesProvider } from '../src/store/FavoritesProvider';
import { theme } from '../src/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LocaleProvider>
        <FavoritesProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: theme.colors.bg },
              headerTintColor: theme.colors.text,
              headerTitleStyle: { fontWeight: '700' },
              contentStyle: { backgroundColor: theme.colors.bg },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </FavoritesProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  );
}
