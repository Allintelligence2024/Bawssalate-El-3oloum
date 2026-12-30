// محرّك التشفير الصافي لرموز تفعيل Pass Bac (16 حرفًا بصيغة Crockford Base32 · 80 بت · 100% دون إنترنت).
// صفر تبعيات خارجية — يعمل بشكل متزامن على كل المتصفّحات وAndroid WebView دون crypto.subtle.

export const CROCKFORD_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const PASS_BAC_CODE_LENGTH = 16;
export const PASS_BAC_MIN_SERIAL = 1;
export const PASS_BAC_MAX_SERIAL = 1_000_000;
export const PASS_BAC_BASE_YEAR = 2027;
export const PASS_BAC_MAX_YEAR = 2042;
export const PASS_BAC_DEV_SECRET = 'BOUSSOLE-DEV-ONLY-SECRET-NOT-FOR-PROD-2027';

export type PassBacTier = 'sciences' | 'math';

export type VerificationFailureReason =
  | 'format'
  | 'unconfigured'
  | 'unsupported_mode'
  | 'invalid'
  | 'expired';

export type VerificationCodeResult =
  | {
      ok: true;
      tier: PassBacTier;
      serial: number;
      expiryYear: number;
      expiresAtMs: number;
      formattedCode: string;
    }
  | {
      ok: false;
      reason: VerificationFailureReason;
      expiryYear?: number;
      expiresAtMs?: number;
    };

export interface VerifierCodeParams {
  code: string;
  supportCode: string;
  nowMs?: number;
  highWaterMarkMs?: number;
  secretOverride?: string | null;
}

export interface GenererCodeParams {
  serial: number;
  expiryYear: number;
  supportCode: string;
  secret: string;
  tier?: PassBacTier;
  mode?: 0 | 1;
}

// ── UTF-8 helper (صافي، بلا تبعيات) ───────────────────────────────────────────

export function utf8Encode(str: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return new Uint8Array(bytes);
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

// ── SHA-256 (FIPS 180-4) متزامن وصافي ─────────────────────────────────────────

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256(data: Uint8Array): Uint8Array {
  const len = data.length;
  const bitLen = len * 8;
  const paddedLen = Math.ceil((len + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(data);
  padded[len] = 0x80;

  const bitLenHi = Math.floor(bitLen / 0x100000000);
  const bitLenLo = bitLen >>> 0;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

// ── HMAC-SHA256 (RFC 2104 / 4231) ────────────────────────────────────────────

export function hmacSha256(key: Uint8Array, message: Uint8Array): Uint8Array {
  const blockSize = 64;
  const k = new Uint8Array(blockSize);
  if (key.length > blockSize) {
    k.set(sha256(key));
  } else {
    k.set(key);
  }

  const ipad = new Uint8Array(blockSize + message.length);
  const opad = new Uint8Array(blockSize + 32);
  for (let i = 0; i < blockSize; i++) {
    ipad[i] = k[i] ^ 0x36;
    opad[i] = k[i] ^ 0x5c;
  }
  ipad.set(message, blockSize);
  const inner = sha256(ipad);
  opad.set(inner, blockSize);
  return sha256(opad);
}

// ── مقارنة في زمن ثابت ───────────────────────────────────────────────────────

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

// ── Crockford Base32 (80 بت ↔ 16 حرفًا) ──────────────────────────────────────

const CROCKFORD_DECODE = new Map<string, number>();
for (let i = 0; i < CROCKFORD_ALPHABET.length; i++) {
  CROCKFORD_DECODE.set(CROCKFORD_ALPHABET[i], i);
}

export function normaliserCodePassBac16(raw: string): string | null {
  const cleaned = raw
    .replace(/[\s\-–—]+/g, '')
    .toUpperCase()
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (cleaned.length !== PASS_BAC_CODE_LENGTH) return null;
  for (let i = 0; i < cleaned.length; i++) {
    if (!CROCKFORD_DECODE.has(cleaned[i])) return null;
  }
  return cleaned;
}

export function formaterCodePassBac(clean16: string): string {
  const c = clean16.replace(/[\s\-–—]+/g, '').toUpperCase().slice(0, PASS_BAC_CODE_LENGTH);
  const parts: string[] = [];
  for (let i = 0; i < c.length; i += 4) {
    parts.push(c.slice(i, i + 4));
  }
  return parts.join('-');
}

export function formaterSaisieCodePassBac(raw: string): string {
  const c = raw
    .replace(/[\s\-–—]+/g, '')
    .toUpperCase()
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')
    .replace(/[^0-9A-Z]/g, '')
    .slice(0, PASS_BAC_CODE_LENGTH);
  return formaterCodePassBac(c);
}

export function normaliserCodeSupport(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function encode80BitsToCrockford(bytes10: Uint8Array): string {
  if (bytes10.length !== 10) {
    throw new Error('encode80BitsToCrockford expects exactly 10 bytes');
  }
  let bitBuf = 0;
  let bitCount = 0;
  let out = '';
  for (let i = 0; i < 10; i++) {
    bitBuf = (bitBuf << 8) | bytes10[i];
    bitCount += 8;
    while (bitCount >= 5) {
      bitCount -= 5;
      out += CROCKFORD_ALPHABET[(bitBuf >>> bitCount) & 0x1f];
    }
  }
  return out;
}

export function decodeCrockfordTo80Bits(clean16: string): Uint8Array | null {
  if (clean16.length !== PASS_BAC_CODE_LENGTH) return null;
  const out = new Uint8Array(10);
  let bitBuf = 0;
  let bitCount = 0;
  let idx = 0;
  for (let i = 0; i < PASS_BAC_CODE_LENGTH; i++) {
    const val = CROCKFORD_DECODE.get(clean16[i]);
    if (val === undefined) return null;
    bitBuf = (bitBuf << 5) | val;
    bitCount += 5;
    if (bitCount >= 8) {
      bitCount -= 8;
      out[idx++] = (bitBuf >>> bitCount) & 0xff;
    }
  }
  return idx === 10 ? out : null;
}

// ── إدارة السرّ وتاريخ الانتهاء (1 جويلية 00:00 بتوقيت الجزائر UTC+1) ────────

export function getPassBacSecret(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | boolean | undefined> }).env;
  const raw = typeof env?.VITE_PASS_BAC_SECRET === 'string' ? env.VITE_PASS_BAC_SECRET.trim() : '';
  if (raw.length >= 16) return raw;
  const isDev = env?.DEV === true;
  const isTest = env?.MODE === 'test';
  if (isDev || isTest) return PASS_BAC_DEV_SECRET;
  // في الإنتاج بدون VITE_PASS_BAC_SECRET: إغلاق آمن (fail-closed)
  return null;
}

export function getExpiryTimestampMs(expiryYear: number): number {
  // 1 جويلية 00:00 بتوقيت الجزائر (UTC+1) === 30 جوان 23:00 UTC
  return Date.UTC(expiryYear, 6, 1, 0, 0, 0) - 3_600_000;
}

// ── بنية الـ 80 بت: [maskedPayload25 (25 بت عليا) | tag55 (55 بت سفلى)] ──────

function extractTag55(hmac: Uint8Array): Uint8Array {
  const tag = new Uint8Array(7);
  for (let i = 0; i < 6; i++) tag[i] = hmac[i];
  tag[6] = hmac[6] & 0xfe; // الإبقاء على أعلى 7 بتّات فقط (48 + 7 = 55 بت)
  return tag;
}

function computeMask25(secretBytes: Uint8Array, tag55Bytes: Uint8Array): number {
  const hexTag = bytesToHex(tag55Bytes);
  const digest = hmacSha256(secretBytes, utf8Encode(`MASK-V1|${hexTag}`));
  // أعلى 25 بت من البايتات الأربعة الأولى
  return (((digest[0] << 24) | (digest[1] << 16) | (digest[2] << 8) | digest[3]) >>> 7) >>> 0;
}

function canonicalMessage(mode: number, expiryYear: number, serial: number, supportCode: string): string {
  const binding = normaliserCodeSupport(supportCode);
  // mode 0 = sciences (100% rétrocompatible avec tous les codes existants)
  // mode 1 = math (domaine HMAC distinct anti-switch : impossible de valider en tant que sciences)
  if (mode === 1) {
    return `BOUSSOLE-PASS-V1|MATH|${expiryYear}|${serial}|${binding}`;
  }
  return `BOUSSOLE-PASS-V1|${mode}|${expiryYear}|${serial}|${binding}`;
}

function pack80Bits(maskedPayload25: number, tag55Bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(10);
  out[0] = (maskedPayload25 >>> 17) & 0xff;
  out[1] = (maskedPayload25 >>> 9) & 0xff;
  out[2] = (maskedPayload25 >>> 1) & 0xff;
  out[3] = ((maskedPayload25 & 1) << 7) | (tag55Bytes[0] >>> 1);
  out[4] = ((tag55Bytes[0] & 1) << 7) | (tag55Bytes[1] >>> 1);
  out[5] = ((tag55Bytes[1] & 1) << 7) | (tag55Bytes[2] >>> 1);
  out[6] = ((tag55Bytes[2] & 1) << 7) | (tag55Bytes[3] >>> 1);
  out[7] = ((tag55Bytes[3] & 1) << 7) | (tag55Bytes[4] >>> 1);
  out[8] = ((tag55Bytes[4] & 1) << 7) | (tag55Bytes[5] >>> 1);
  out[9] = ((tag55Bytes[5] & 1) << 7) | (tag55Bytes[6] >>> 1);
  return out;
}

function unpack80Bits(bytes10: Uint8Array): { maskedPayload25: number; tag55Bytes: Uint8Array } {
  const maskedPayload25 =
    (((bytes10[0] << 17) | (bytes10[1] << 9) | (bytes10[2] << 1) | (bytes10[3] >>> 7)) >>> 0);
  const tag55Bytes = new Uint8Array(7);
  tag55Bytes[0] = ((bytes10[3] & 0x7f) << 1) | (bytes10[4] >>> 7);
  tag55Bytes[1] = ((bytes10[4] & 0x7f) << 1) | (bytes10[5] >>> 7);
  tag55Bytes[2] = ((bytes10[5] & 0x7f) << 1) | (bytes10[6] >>> 7);
  tag55Bytes[3] = ((bytes10[6] & 0x7f) << 1) | (bytes10[7] >>> 7);
  tag55Bytes[4] = ((bytes10[7] & 0x7f) << 1) | (bytes10[8] >>> 7);
  tag55Bytes[5] = ((bytes10[8] & 0x7f) << 1) | (bytes10[9] >>> 7);
  tag55Bytes[6] = (bytes10[9] & 0x7f) << 1;
  return { maskedPayload25, tag55Bytes };
}

// ── توليد رمز (للاختبارات وأداة البائع الخاصّة فقط — لا يُضمّن أي سرّ هنا) ─────

export function genererCodePassBac(params: GenererCodeParams): string {
  const mode: 0 | 1 =
    params.tier !== undefined
      ? params.tier === 'math'
        ? 1
        : 0
      : (params.mode ?? 0);
  if (mode !== 0 && mode !== 1) {
    throw new Error('mode must be 0 or 1');
  }
  const { serial, expiryYear, supportCode, secret } = params;
  if (!Number.isInteger(serial) || serial < PASS_BAC_MIN_SERIAL || serial > PASS_BAC_MAX_SERIAL) {
    throw new Error(`serial must be an integer between ${PASS_BAC_MIN_SERIAL} and ${PASS_BAC_MAX_SERIAL}`);
  }
  if (!Number.isInteger(expiryYear) || expiryYear < PASS_BAC_BASE_YEAR || expiryYear > PASS_BAC_MAX_YEAR) {
    throw new Error(`expiryYear must be an integer between ${PASS_BAC_BASE_YEAR} and ${PASS_BAC_MAX_YEAR}`);
  }
  if (!secret || secret.trim().length < 16) {
    throw new Error('secret must be at least 16 characters');
  }
  const normalizedSupport = normaliserCodeSupport(supportCode);
  if (!normalizedSupport) {
    throw new Error('supportCode is required');
  }

  const secretBytes = utf8Encode(secret.trim());
  const msg = canonicalMessage(mode, expiryYear, serial, normalizedSupport);
  const tag55Bytes = extractTag55(hmacSha256(secretBytes, utf8Encode(msg)));
  const yearOffset = expiryYear - PASS_BAC_BASE_YEAR;
  const payload25 = (((mode & 1) << 24) | ((yearOffset & 0xf) << 20) | (serial & 0xfffff)) >>> 0;
  const mask25 = computeMask25(secretBytes, tag55Bytes);
  const maskedPayload25 = (payload25 ^ mask25) >>> 0;
  const packed = pack80Bits(maskedPayload25, tag55Bytes);
  return formaterCodePassBac(encode80BitsToCrockford(packed));
}

// ── التحقق الفعلي من الرمز على جهاز التلميذ ──────────────────────────────────

export function verifierCodePassBac(params: VerifierCodeParams): VerificationCodeResult {
  const clean16 = normaliserCodePassBac16(params.code);
  if (!clean16) {
    return { ok: false, reason: 'format' };
  }

  const resolvedSecret =
    params.secretOverride !== undefined ? params.secretOverride : getPassBacSecret();
  if (!resolvedSecret || resolvedSecret.trim().length < 16) {
    return { ok: false, reason: 'unconfigured' };
  }

  const bytes10 = decodeCrockfordTo80Bits(clean16);
  if (!bytes10) {
    return { ok: false, reason: 'format' };
  }

  const secretBytes = utf8Encode(resolvedSecret.trim());
  const { maskedPayload25, tag55Bytes } = unpack80Bits(bytes10);
  const mask25 = computeMask25(secretBytes, tag55Bytes);
  const payload25 = (maskedPayload25 ^ mask25) >>> 0;

  const mode = (payload25 >>> 24) & 1;
  const yearOffset = (payload25 >>> 20) & 0xf;
  const serial = payload25 & 0xfffff;
  const expiryYear = PASS_BAC_BASE_YEAR + yearOffset;
  const expiresAtMs = getExpiryTimestampMs(expiryYear);

  if (mode !== 0 && mode !== 1) {
    return { ok: false, reason: 'unsupported_mode' };
  }

  const tier: PassBacTier = mode === 1 ? 'math' : 'sciences';

  if (serial < PASS_BAC_MIN_SERIAL || serial > PASS_BAC_MAX_SERIAL) {
    return { ok: false, reason: 'invalid' };
  }

  const normalizedSupport = normaliserCodeSupport(params.supportCode);
  const expectedMsg = canonicalMessage(mode, expiryYear, serial, normalizedSupport);
  const expectedTag55 = extractTag55(hmacSha256(secretBytes, utf8Encode(expectedMsg)));
  if (!constantTimeEqual(tag55Bytes, expectedTag55)) {
    return { ok: false, reason: 'invalid' };
  }

  const nowMs = params.nowMs ?? Date.now();
  const effectiveNow = Math.max(nowMs, params.highWaterMarkMs ?? 0);
  if (effectiveNow >= expiresAtMs) {
    return { ok: false, reason: 'expired', expiryYear, expiresAtMs };
  }

  return {
    ok: true,
    tier,
    serial,
    expiryYear,
    expiresAtMs,
    formattedCode: formaterCodePassBac(clean16),
  };
}
