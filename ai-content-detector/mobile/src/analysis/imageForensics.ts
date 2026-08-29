import * as FileSystem from 'expo-file-system';
import { Image } from 'react-native';
import type { ImageForensics, Signal } from '../types';
import { base64ToBinary, findGeneratorMarker, isKnownCamera, parseExifAscii } from './exifScan';

/**
 * Metadata-level image forensics that runs fully on device.
 *
 * We deliberately avoid pixel-level "GAN detectors": they are unreliable on the
 * re-compressed, re-cropped images social networks serve. What *is* reliable is
 * provenance metadata — C2PA / Content Credentials manifests and the IPTC
 * digitalSourceType declaration the major generators now embed. Its absence proves
 * nothing (platforms strip metadata from everything), so absence-based signals carry
 * a deliberately tiny weight.
 */

const HEAD_BYTES = 256 * 1024; // manifests sit near the start of the file
const TAIL_BYTES = 32 * 1024; // ...except PNG text chunks, which can trail

async function getDimensions(uri: string): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({}), 4000); // Image.getSize can hang on odd URIs
    Image.getSize(
      uri,
      (width, height) => {
        clearTimeout(timer);
        resolve({ width, height });
      },
      () => {
        clearTimeout(timer);
        resolve({});
      },
    );
  });
}

async function readChunk(uri: string, position: number, length: number): Promise<string> {
  const raw = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
    position,
    // base64 decodes in 3-byte groups; align so a chunk boundary cannot corrupt bytes
    length: Math.max(3, length - (length % 3)),
  });
  return base64ToBinary(raw);
}

export async function inspectImage(uri: string): Promise<ImageForensics> {
  const base: ImageForensics = { c2pa: false, iptcAiDeclaration: false, hasCameraExif: false, bytes: 0 };
  try {
    const info = await FileSystem.getInfoAsync(uri, { size: true });
    if (!info.exists) return { ...base, error: 'הקובץ לא נמצא' };
    const size = 'size' in info && typeof info.size === 'number' ? info.size : 0;
    if (size === 0) return { ...base, error: 'הקובץ ריק' };

    const head = await readChunk(uri, 0, Math.min(HEAD_BYTES, size));
    const tail =
      size > HEAD_BYTES + TAIL_BYTES ? await readChunk(uri, size - TAIL_BYTES, TAIL_BYTES) : '';

    const lower = `${head}${tail}`.toLowerCase();
    const exif = parseExifAscii(head);
    const dims = await getDimensions(uri);

    const generatorTag =
      findGeneratorMarker((exif.software ?? '').toLowerCase()) ?? findGeneratorMarker(lower);

    return {
      c2pa: lower.includes('c2pa') || lower.includes('jumbf') || lower.includes('contentcredentials'),
      generatorTag,
      iptcAiDeclaration: lower.includes('trainedalgorithmicmedia'),
      hasCameraExif: isKnownCamera(exif.make),
      hasEditingSoftwareTag: exif.software,
      width: dims.width,
      height: dims.height,
      bytes: size,
    };
  } catch (err) {
    return { ...base, error: err instanceof Error ? err.message : 'שגיאה בקריאת התמונה' };
  }
}

export function imageSignals(f: ImageForensics): Signal[] {
  const signals: Signal[] = [];
  if (f.error) {
    return [
      { id: 'img.unreadable', axis: 'both', impact: 0, weight: 0, label: `לא ניתן לנתח את התמונה: ${f.error}` },
    ];
  }

  if (f.iptcAiDeclaration || f.generatorTag) {
    signals.push({
      id: 'img.generatorTag',
      axis: 'ai',
      impact: 75,
      weight: 0.95,
      label: 'המטא-דאטה מצהיר שהתמונה נוצרה על ידי AI',
      evidence: f.generatorTag ?? 'IPTC digitalSourceType',
    });
  } else if (f.c2pa) {
    signals.push({
      id: 'img.c2pa',
      axis: 'both',
      impact: -10,
      weight: 0.4,
      label: 'קיים מניפסט אותנטיות (Content Credentials) בקובץ',
    });
  }

  if (f.hasCameraExif) {
    signals.push({
      id: 'img.cameraExif',
      axis: 'ai',
      impact: -25,
      weight: 0.55,
      label: 'נתוני מצלמה מקוריים (EXIF) נמצאו בקובץ',
    });
  } else if (!f.generatorTag) {
    signals.push({
      id: 'img.noExif',
      axis: 'ai',
      impact: 6,
      weight: 0.12, // social networks strip EXIF from everything — barely evidence
      label: 'אין נתוני מצלמה. שימו לב: רשתות חברתיות מוחקות אותם גם מתמונות אמיתיות',
    });
  }

  if (f.width && f.height && f.width === f.height && [512, 768, 1024, 1280, 1536, 2048].includes(f.width)) {
    signals.push({
      id: 'img.genDimensions',
      axis: 'ai',
      impact: 10,
      weight: 0.25,
      label: 'ממדים ריבועיים אופייניים למחוללי תמונות',
      evidence: `${f.width}×${f.height}`,
    });
  }

  return signals;
}
