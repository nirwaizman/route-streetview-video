/**
 * Pure byte-level helpers used by the image forensics module.
 * Kept free of React Native / Expo imports so they can be unit tested in plain Node.
 */

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** base64 -> latin1 string. RN has no dependable global atob, and we only need raw bytes. */
export function base64ToBinary(input: string): string {
  const clean = input.replace(/[^A-Za-z0-9+/]/g, '');
  let out = '';
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64_ALPHABET.indexOf(clean[i] ?? '');
    const c1 = B64_ALPHABET.indexOf(clean[i + 1] ?? '');
    if (c0 < 0 || c1 < 0) break; // truncated group: stop rather than emit garbage
    const c2 = clean[i + 2] === undefined ? -1 : B64_ALPHABET.indexOf(clean[i + 2] as string);
    const c3 = clean[i + 3] === undefined ? -1 : B64_ALPHABET.indexOf(clean[i + 3] as string);
    out += String.fromCharCode(((c0 << 2) | (c1 >> 4)) & 0xff);
    if (c2 >= 0) out += String.fromCharCode(((c1 << 4) | (c2 >> 2)) & 0xff);
    if (c2 >= 0 && c3 >= 0) out += String.fromCharCode(((c2 << 6) | c3) & 0xff);
  }
  return out;
}

export function readUint(bytes: string, offset: number, size: number, littleEndian: boolean): number {
  let value = 0;
  for (let i = 0; i < size; i += 1) {
    const byte = bytes.charCodeAt(offset + (littleEndian ? i : size - 1 - i)) & 0xff;
    value += byte * 256 ** i;
  }
  return value;
}

export interface ExifStrings {
  make?: string;
  model?: string;
  software?: string;
}

/**
 * Minimal IFD0 reader for the three ASCII tags we care about.
 * Returns {} for anything missing, truncated or implausible — never throws.
 */
export function parseExifAscii(bytes: string): ExifStrings {
  const exifStart = bytes.indexOf('Exif\0\0');
  if (exifStart < 0) return {};
  const tiff = exifStart + 6;
  const byteOrder = bytes.slice(tiff, tiff + 2);
  if (byteOrder !== 'II' && byteOrder !== 'MM') return {};
  const le = byteOrder === 'II';
  if (readUint(bytes, tiff + 2, 2, le) !== 0x002a) return {};

  const ifd0 = tiff + readUint(bytes, tiff + 4, 4, le);
  if (ifd0 <= tiff || ifd0 + 2 > bytes.length) return {};
  const entries = readUint(bytes, ifd0, 2, le);
  if (entries === 0 || entries > 512) return {}; // implausible count: treat as corrupt

  const wanted: Record<number, keyof ExifStrings> = {
    0x010f: 'make',
    0x0110: 'model',
    0x0131: 'software',
  };
  const out: ExifStrings = {};

  for (let i = 0; i < entries; i += 1) {
    const entry = ifd0 + 2 + i * 12;
    if (entry + 12 > bytes.length) break;
    const tag = readUint(bytes, entry, 2, le);
    const key = wanted[tag];
    if (!key) continue;
    if (readUint(bytes, entry + 2, 2, le) !== 2) continue; // ASCII type only
    const count = readUint(bytes, entry + 4, 4, le);
    if (count === 0 || count > 512) continue;
    // Values of up to 4 bytes are stored inline in the entry itself.
    const valueOffset = count <= 4 ? entry + 8 : tiff + readUint(bytes, entry + 8, 4, le);
    if (valueOffset < 0 || valueOffset + count > bytes.length) continue;
    const value = bytes.slice(valueOffset, valueOffset + count).replace(/\0+$/, '').trim();
    if (value) out[key] = value;
  }
  return out;
}

export const GENERATOR_MARKERS: { needle: string; label: string }[] = [
  { needle: 'trainedalgorithmicmedia', label: 'הצהרת IPTC: מדיה שנוצרה באלגוריתם' },
  { needle: 'compositewithtrainedalgorithmicmedia', label: 'הצהרת IPTC: שילוב עם מדיה מיוצרת' },
  { needle: 'midjourney', label: 'Midjourney' },
  { needle: 'dall-e', label: 'DALL·E' },
  { needle: 'openai', label: 'OpenAI' },
  { needle: 'stable diffusion', label: 'Stable Diffusion' },
  { needle: 'stablediffusion', label: 'Stable Diffusion' },
  { needle: 'automatic1111', label: 'Stable Diffusion WebUI' },
  { needle: 'comfyui', label: 'ComfyUI' },
  { needle: 'adobe firefly', label: 'Adobe Firefly' },
  { needle: 'made with google ai', label: 'Google AI' },
  { needle: 'imagen', label: 'Google Imagen' },
  { needle: 'grok', label: 'Grok Imagine' },
  { needle: 'sora', label: 'Sora' },
  { needle: 'flux.1', label: 'FLUX' },
  { needle: 'ai generated', label: 'תיוג AI generated' },
];

export const CAMERA_MAKERS = [
  'apple', 'samsung', 'canon', 'nikon', 'sony', 'xiaomi', 'huawei', 'google',
  'oneplus', 'fujifilm', 'panasonic', 'olympus', 'motorola', 'oppo', 'vivo',
];

export function findGeneratorMarker(haystackLower: string): string | undefined {
  return GENERATOR_MARKERS.find((m) => haystackLower.includes(m.needle))?.label;
}

export function isKnownCamera(make: string | undefined): boolean {
  if (!make) return false;
  const lower = make.toLowerCase();
  return CAMERA_MAKERS.some((maker) => lower.includes(maker));
}
