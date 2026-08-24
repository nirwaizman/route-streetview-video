import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { Banner } from '../components/Banner';
import { theme } from '../theme';
import type { AnalysisInput } from '../types';

interface Props {
  pending: AnalysisInput | null;
  running: boolean;
  stage: string;
  error: string | null;
  onAnalyze: (input: AnalysisInput) => void;
  onCancel: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function HomeScreen(props: Props) {
  const { pending, running, stage, error, onAnalyze, onCancel } = props;
  const [text, setText] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | undefined>(undefined);
  const [pickerError, setPickerError] = useState<string | null>(null);

  // Content arriving from the OS share sheet pre-fills the form.
  useEffect(() => {
    if (!pending) return;
    if (pending.text) setText(pending.text);
    if (pending.imageUri) setImageUri(pending.imageUri);
    setSourceUrl(pending.sourceUrl);
  }, [pending]);

  const pasteFromClipboard = async () => {
    try {
      const clip = await Clipboard.getStringAsync();
      if (clip.trim()) setText(clip);
      else setPickerError('הלוח ריק');
    } catch {
      setPickerError('אין גישה ללוח');
    }
  };

  const pickImage = async () => {
    setPickerError(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPickerError('נדרשת הרשאה לגלריה כדי לבחור תמונה');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        // EXIF must survive: metadata is the strongest on-device signal we have.
        exif: true,
      });
      if (!result.canceled && result.assets[0]) setImageUri(result.assets[0].uri);
    } catch {
      setPickerError('בחירת התמונה נכשלה');
    }
  };

  const canRun = text.trim().length > 0 || imageUri !== null;
  const kind: AnalysisInput['kind'] =
    text.trim() && imageUri ? 'text+image' : imageUri ? 'image' : 'text';

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>TruthLens</Text>
        <View style={styles.headerActions}>
          <Pressable onPress={props.onOpenHistory} hitSlop={8}><Text style={styles.link}>היסטוריה</Text></Pressable>
          <Pressable onPress={props.onOpenSettings} hitSlop={8}><Text style={styles.link}>הגדרות</Text></Pressable>
        </View>
      </View>
      <Text style={styles.subtitle}>
        שתפו פוסט או תמונה מכל רשת חברתית אל האפליקציה, או הדביקו כאן — ותקבלו ציון אמינות והסבר.
      </Text>

      {error ? <Banner tone="bad">{error}</Banner> : null}
      {pickerError ? <Banner tone="warn">{pickerError}</Banner> : null}

      <TextInput
        style={styles.input}
        multiline
        placeholder="הדביקו את תוכן הפוסט…"
        placeholderTextColor={theme.textDim}
        value={text}
        onChangeText={setText}
        textAlign="right"
        editable={!running}
      />

      <View style={styles.row}>
        <Pressable style={styles.secondary} onPress={pasteFromClipboard} disabled={running}>
          <Text style={styles.secondaryText}>הדבק מהלוח</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={pickImage} disabled={running}>
          <Text style={styles.secondaryText}>{imageUri ? 'החלף תמונה' : 'בחר תמונה'}</Text>
        </Pressable>
        {(text || imageUri) && !running ? (
          <Pressable
            style={styles.secondary}
            onPress={() => {
              setText('');
              setImageUri(null);
              setSourceUrl(undefined);
            }}
          >
            <Text style={styles.secondaryText}>נקה</Text>
          </Pressable>
        ) : null}
      </View>

      {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="cover" /> : null}

      {running ? (
        <View style={styles.runningBox}>
          <ActivityIndicator color={theme.accent} />
          <Text style={styles.stage}>{stage || 'מנתח…'}</Text>
          <Pressable onPress={onCancel} hitSlop={8}><Text style={styles.link}>ביטול</Text></Pressable>
        </View>
      ) : (
        <Pressable
          style={[styles.primary, !canRun && styles.primaryDisabled]}
          disabled={!canRun}
          onPress={() => onAnalyze({ kind, text: text.trim() || undefined, imageUri: imageUri ?? undefined, sourceUrl })}
        >
          <Text style={styles.primaryText}>בדוק אמינות</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  headerActions: { flexDirection: 'row-reverse', gap: 16 },
  title: { color: theme.text, fontSize: 26, fontWeight: '800' },
  subtitle: { color: theme.textDim, marginTop: 8, marginBottom: 18, textAlign: 'right', lineHeight: 20 },
  input: {
    minHeight: 140,
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    color: theme.text,
    padding: 14,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  row: { flexDirection: 'row-reverse', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  secondary: {
    backgroundColor: theme.cardAlt,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  secondaryText: { color: theme.text, fontSize: 14 },
  preview: { width: '100%', height: 200, borderRadius: theme.radius, marginTop: 14 },
  primary: {
    backgroundColor: theme.accent,
    borderRadius: theme.radius,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryDisabled: { opacity: 0.4 },
  primaryText: { color: '#08101F', fontWeight: '800', fontSize: 16 },
  runningBox: { alignItems: 'center', gap: 10, marginTop: 24 },
  stage: { color: theme.textDim },
  link: { color: theme.accent, fontSize: 14 },
});
