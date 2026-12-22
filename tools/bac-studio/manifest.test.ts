import { describe, expect, it } from 'vitest';
import {
  buildFigureRelPath,
  idToRelPath,
  isPathTraversalSafe,
  parseFigureRelPath,
  parseWebpDimensions,
  validateWebpForSave,
} from './manifest';

function makeHeader(chunk: 'VP8 ' | 'VP8L' | 'VP8X', payload: Uint8Array): Uint8Array {
  const buf = new Uint8Array(Math.max(30, 12 + 4 + 4 + payload.byteLength));
  const setAscii = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) buf[offset + i] = s.charCodeAt(i);
  };
  setAscii(0, 'RIFF');
  setAscii(8, 'WEBP');
  setAscii(12, chunk);
  const view = new DataView(buf.buffer);
  view.setUint32(4, buf.byteLength - 8, true);
  view.setUint32(16, payload.byteLength, true);
  buf.set(payload, 20);
  return buf;
}

function makeVp8(width: number, height: number, totalSize?: number): Uint8Array {
  const payload = new Uint8Array(Math.max(10, (totalSize ?? 30) - 20));
  payload[3] = 0x9d;
  payload[4] = 0x01;
  payload[5] = 0x2a;
  const view = new DataView(payload.buffer);
  view.setUint16(6, width & 0x3fff, true);
  view.setUint16(8, height & 0x3fff, true);
  return makeHeader('VP8 ', payload);
}

function makeVp8L(width: number, height: number): Uint8Array {
  const payload = new Uint8Array(10);
  payload[0] = 0x2f;
  const bits = ((width - 1) & 0x3fff) | (((height - 1) & 0x3fff) << 14);
  const view = new DataView(payload.buffer);
  view.setUint32(1, bits >>> 0, true);
  return makeHeader('VP8L', payload);
}

function makeVp8X(width: number, height: number): Uint8Array {
  const payload = new Uint8Array(10);
  const wm = width - 1;
  const hm = height - 1;
  payload[4] = wm & 0xff;
  payload[5] = (wm >> 8) & 0xff;
  payload[6] = (wm >> 16) & 0xff;
  payload[7] = hm & 0xff;
  payload[8] = (hm >> 8) & 0xff;
  payload[9] = (hm >> 16) & 0xff;
  return makeHeader('VP8X', payload);
}

describe('bac-studio manifest helpers', () => {
  it('parses full relative path se/2025-s1/ex1-doc1-a.webp', () => {
    const parsed = parseFigureRelPath('se/2025-s1/ex1-doc1-a.webp');
    expect(parsed).toEqual({
      filiere: 'se',
      annee: 2025,
      sujet: 1,
      exercice: 1,
      doc: 1,
      figure: 'a',
      relPath: 'se/2025-s1/ex1-doc1-a.webp',
      id: 'se-2025-s1-ex1-doc1-a',
      manifestPath: 'bac/se/2025-s1/ex1-doc1-a.webp',
      storage: 'bundled',
      labelAr: 'الوثيقة (١) — الشكل (أ)',
    });
  });

  it('routes 2013-2022 to pack storage and rejects out-of-range years', () => {
    const archive = parseFigureRelPath('m/2019-s2/ex3-doc2.webp');
    expect(archive?.storage).toBe('pack');
    expect(archive?.id).toBe('m-2019-s2-ex3-doc2');
    expect(archive?.figure).toBeUndefined();

    expect(parseFigureRelPath('se/2012-s1/ex1-doc1.webp')).toBeNull();
    expect(parseFigureRelPath('se/2027-s1/ex1-doc1.webp')).toBeNull();
  });

  it('converts ids back to exact relative paths', () => {
    expect(idToRelPath('se-2025-s1-ex1-doc1-a')).toBe('se/2025-s1/ex1-doc1-a.webp');
    expect(idToRelPath('m-2024-s2-ex3-doc4')).toBe('m/2024-s2/ex3-doc4.webp');
    expect(idToRelPath('../etc/passwd')).toBeNull();
    expect(idToRelPath('ex1-doc1-a')).toBeNull();
  });

  it('rejects malformed paths and path traversal attempts', () => {
    expect(isPathTraversalSafe('se/2025-s1/ex1-doc1-a.webp')).toBe(true);
    expect(isPathTraversalSafe('../se/2025-s1/ex1-doc1-a.webp')).toBe(false);
    expect(isPathTraversalSafe('se\\2025-s1\\ex1-doc1-a.webp')).toBe(false);
    expect(isPathTraversalSafe('/se/2025-s1/ex1-doc1-a.webp')).toBe(false);
    expect(parseFigureRelPath('ex1-doc1-a.webp')).toBeNull();
    expect(parseFigureRelPath('se/2025-s1/ex1-doc1-a.png')).toBeNull();
    expect(parseFigureRelPath('se/2025-s3/ex1-doc1.webp')).toBeNull();
    expect(() =>
      buildFigureRelPath({ filiere: 'se', annee: 2025, sujet: 1, exercice: 4, doc: 1 }),
    ).toThrow();
  });

  it('reads exact width x height from VP8, VP8L and VP8X WebP headers', () => {
    expect(parseWebpDimensions(makeVp8(800, 500))).toEqual({
      width: 800,
      height: 500,
      format: 'VP8',
    });
    expect(parseWebpDimensions(makeVp8L(960, 640))).toEqual({
      width: 960,
      height: 640,
      format: 'VP8L',
    });
    expect(parseWebpDimensions(makeVp8X(1000, 720))).toEqual({
      width: 1000,
      height: 720,
      format: 'VP8X',
    });
  });

  it('validates save constraints (width >= 350, <= 1000, sizeKb <= 110)', () => {
    expect(validateWebpForSave(makeVp8(800, 500)).width).toBe(800);
    expect(() => validateWebpForSave(makeVp8(300, 200))).toThrow(/insuffisante/i);
    expect(() => validateWebpForSave(makeVp8(1200, 800))).toThrow(/excessive/i);
    expect(() => validateWebpForSave(makeVp8(800, 500, 120 * 1024))).toThrow(/Poids/i);
    expect(() => validateWebpForSave(new Uint8Array(40))).toThrow(/RIFF\/WEBP/i);
  });
});
