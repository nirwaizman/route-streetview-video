import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Banner } from '../components/Banner';
import { isValidBaseUrl, type Settings } from '../storage/settings';
import { theme } from '../theme';

interface Props {
  settings: Settings;
  onChange: (next: Settings) => void;
  onBack: () => void;
}

export function SettingsScreen({ settings, onChange, onBack }: Props) {
  const [url, setUrl] = useState(settings.apiBaseUrl);
  const urlValid = url.trim() === '' || isValidBaseUrl(url);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable onPress={onBack} hitSlop={8}><Text style={styles.link}>‹ חזרה</Text></Pressable>
      <Text style={styles.title}>הגדרות</Text>

      <View style={styles.rowBetween}>
        <Switch
          value={settings.onlineVerification}
          onValueChange={(v) => onChange({ ...settings, onlineVerification: v })}
        />
        <View style={styles.flex}>
          <Text style={styles.label}>אימות עובדות מקוון</Text>
          <Text style={styles.help}>
            כשמכובה, התוכן לעולם לא יוצא מהמכשיר ומוצג ניתוח היוריסטי בלבד.
          </Text>
        </View>
      </View>

      <Text style={[styles.label, styles.mt]}>כתובת שרת האימות</Text>
      <TextInput
        style={[styles.input, !urlValid && styles.inputError]}
        value={url}
        onChangeText={setUrl}
        onBlur={() => urlValid && onChange({ ...settings, apiBaseUrl: url.trim() })}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        placeholder="https://…"
        placeholderTextColor={theme.textDim}
      />
      {!urlValid ? <Banner tone="bad">כתובת לא תקינה</Banner> : null}

      <Text style={styles.help}>
        התוכן שאתם שולחים לבדיקה מועבר לשרת שלכם, ומשם למודל השפה לצורך אימות מול מקורות פתוחים.
        אל תשלחו תוכן פרטי או רגיש.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { color: theme.text, fontSize: 22, fontWeight: '800', textAlign: 'right', marginVertical: 16 },
  link: { color: theme.accent, fontSize: 15, textAlign: 'right' },
  rowBetween: { flexDirection: 'row-reverse', alignItems: 'center', gap: 14 },
  flex: { flex: 1 },
  label: { color: theme.text, fontSize: 16, textAlign: 'right' },
  help: { color: theme.textDim, fontSize: 13, textAlign: 'right', marginTop: 6, lineHeight: 19 },
  mt: { marginTop: 28 },
  input: {
    backgroundColor: theme.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    color: theme.text,
    padding: 12,
    marginTop: 8,
    textAlign: 'left',
  },
  inputError: { borderColor: theme.bad },
});
