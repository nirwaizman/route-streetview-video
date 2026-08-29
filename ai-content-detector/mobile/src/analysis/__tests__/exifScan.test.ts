import { base64ToBinary, findGeneratorMarker, isKnownCamera, parseExifAscii } from '../exifScan';

/** Builds a TIFF/Exif segment with the three ASCII tags, in either byte order. */
function buildExif(
  tags: { make?: string; model?: string; software?: string },
  littleEndian: boolean,
): string {
  const entries: { tag: number; value: string }[] = [];
  if (tags.make !== undefined) entries.push({ tag: 0x010f, value: tags.make });
  if (tags.model !== undefined) entries.push({ tag: 0x0110, value: tags.model });
  if (tags.software !== undefined) entries.push({ tag: 0x0131, value: tags.software });

  const header = Buffer.from(littleEndian ? 'II' : 'MM', 'latin1');
  const ifdOffset = 8;
  const dataStart = ifdOffset + 2 + entries.length * 12 + 4;

  const parts: Buffer[] = [];
  const overflow: Buffer[] = [];
  let overflowCursor = dataStart;

  const u16 = (n: number) => {
    const b = Buffer.alloc(2);
    if (littleEndian) b.writeUInt16LE(n);
    else b.writeUInt16BE(n);
    return b;
  };
  const u32 = (n: number) => {
    const b = Buffer.alloc(4);
    if (littleEndian) b.writeUInt32LE(n);
    else b.writeUInt32BE(n);
    return b;
  };

  for (const { tag, value } of entries) {
    const bytes = Buffer.from(`${value}\0`, 'latin1');
    const entry = [u16(tag), u16(2), u32(bytes.length)];
    if (bytes.length <= 4) {
      const inline = Buffer.alloc(4);
      bytes.copy(inline);
      entry.push(inline);
    } else {
      entry.push(u32(overflowCursor));
      overflow.push(bytes);
      overflowCursor += bytes.length;
    }
    parts.push(Buffer.concat(entry));
  }

  const tiff = Buffer.concat([
    header,
    u16(0x2a),
    u32(ifdOffset),
    u16(entries.length),
    ...parts,
    u32(0),
    ...overflow,
  ]);
  return `\xFF\xD8\xFF\xE1\x00\x20Exif\0\0${tiff.toString('latin1')}`;
}

describe('base64ToBinary', () => {
  it('round-trips arbitrary bytes', () => {
    // latin1 round-trip: the decoder returns raw bytes, not decoded text
    const original = 'Exif\0\0MM\x00*\x01\x7f\x80\xfe binary';
    const b64 = Buffer.from(original, 'latin1').toString('base64');
    expect(base64ToBinary(b64)).toBe(original);
  });

  it('ignores whitespace and stops cleanly on a truncated group', () => {
    const b64 = Buffer.from('abcdef', 'latin1').toString('base64');
    expect(base64ToBinary(b64.slice(0, 4) + '\n' + b64.slice(4))).toBe('abcdef');
    expect(() => base64ToBinary('QQ')).not.toThrow();
    expect(base64ToBinary('')).toBe('');
  });
});

describe('parseExifAscii', () => {
  for (const littleEndian of [true, false]) {
    it(`reads make/model/software (${littleEndian ? 'II' : 'MM'})`, () => {
      const blob = buildExif({ make: 'Apple', model: 'iPhone 15 Pro', software: '17.4' }, littleEndian);
      expect(parseExifAscii(blob)).toEqual({
        make: 'Apple',
        model: 'iPhone 15 Pro',
        software: '17.4',
      });
    });
  }

  it('returns an empty result for missing, truncated or corrupt data', () => {
    expect(parseExifAscii('')).toEqual({});
    expect(parseExifAscii('no metadata here')).toEqual({});
    expect(parseExifAscii('Exif\0\0XX\x00*garbage')).toEqual({});
    const truncated = buildExif({ make: 'Canon' }, true).slice(0, 20);
    expect(() => parseExifAscii(truncated)).not.toThrow();
    expect(parseExifAscii(truncated)).toEqual({});
  });
});

describe('marker matching', () => {
  it('detects generator declarations', () => {
    expect(findGeneratorMarker('xmp:digitalsourcetype trainedalgorithmicmedia')).toBeDefined();
    expect(findGeneratorMarker('created with midjourney v6')).toBe('Midjourney');
    expect(findGeneratorMarker('shot on a rainy tuesday')).toBeUndefined();
  });

  it('recognises real camera makers only', () => {
    expect(isKnownCamera('Apple')).toBe(true);
    expect(isKnownCamera('NIKON CORPORATION')).toBe(true);
    expect(isKnownCamera('AI Studio')).toBe(false);
    expect(isKnownCamera(undefined)).toBe(false);
  });
});
