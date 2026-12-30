import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  CLE_PASS_BAC,
  CLE_PASS_BAC_CLOCK,
  CLE_PASS_BAC_RATELIMIT,
  MAX_ESSAIS_PASS_BAC,
  PASS_BAC_BASE_YEAR,
  PASS_BAC_MAX_SERIAL,
  PASS_BAC_MIN_SERIAL,
  activerPassBacParCode,
  chargerPassBac,
  estPassBacActif,
  getPassBacStatut,
  lireEtatRateLimit,
  lireMaxSeenAt,
  mettreAJourMaxSeenAt,
  reinitialiserRateLimit,
} from '../passBac';
import {
  CROCKFORD_ALPHABET,
  bytesToHex,
  constantTimeEqual,
  decodeCrockfordTo80Bits,
  encode80BitsToCrockford,
  formaterCodePassBac,
  genererCodePassBac,
  getExpiryTimestampMs,
  hmacSha256,
  normaliserCodePassBac16,
  sha256,
  utf8Encode,
  verifierCodePassBac,
} from '../passBacCrypto';

const TEST_SECRET = 'TEST-ONLY-SECRET-KEY-FOR-VITEST-0123456789ABCDEF';
const SUPPORT_A = 'EAF5-B68E';
const SUPPORT_B = '1234-ABCD';

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

describe('SHA-256 (FIPS 180-4 vectors)', () => {
  it('matches empty string vector', () => {
    expect(bytesToHex(sha256(utf8Encode('')))).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });

  it('matches "abc" vector', () => {
    expect(bytesToHex(sha256(utf8Encode('abc')))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('matches 448-bit multi-block vector', () => {
    expect(
      bytesToHex(sha256(utf8Encode('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'))),
    ).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });
});

describe('HMAC-SHA256 (RFC 4231 vectors)', () => {
  it('matches Test Case 1', () => {
    const key = new Uint8Array(20).fill(0x0b);
    const data = utf8Encode('Hi There');
    expect(bytesToHex(hmacSha256(key, data))).toBe(
      'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7',
    );
  });

  it('matches Test Case 2 (Jefe)', () => {
    const key = utf8Encode('Jefe');
    const data = utf8Encode('what do ya want for nothing?');
    expect(bytesToHex(hmacSha256(key, data))).toBe(
      '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843',
    );
  });

  it('matches Test Case 6 (key > block size 64 bytes)', () => {
    const key = new Uint8Array(131).fill(0xaa);
    const data = utf8Encode('Test Using Larger Than Block-Size Key - Hash Key First');
    expect(bytesToHex(hmacSha256(key, data))).toBe(
      '60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54',
    );
  });

  it('constantTimeEqual compares byte arrays accurately', () => {
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2, 3]))).toBe(false);
  });
});

describe('Crockford Base32 80-bit encoding', () => {
  it('round-trips 10 arbitrary bytes to 16 chars', () => {
    const sample = hexToBytes('0123456789abcdef5a0f');
    const enc = encode80BitsToCrockford(sample);
    expect(enc).toHaveLength(16);
    expect(decodeCrockfordTo80Bits(enc)).toEqual(sample);
  });

  it('normalizes spaces, dashes, lowercase, O→0, I/L→1', () => {
    expect(normaliserCodePassBac16('abcd-efgh-jk01-oIl1')).toBe('ABCDEFGHJK010111');
    expect(normaliserCodePassBac16('ABCD – EFGH — JK01 0111')).toBe('ABCDEFGHJK010111');
    expect(normaliserCodePassBac16('SHORT')).toBeNull();
    expect(normaliserCodePassBac16('UUUU-UUUU-UUUU-UUUU')).toBeNull();
    expect(formaterCodePassBac('0123456789ABCDEF')).toBe('0123-4567-89AB-CDEF');
  });
});

describe('Pass Bac 16-char license generation & verification', () => {
  const beforeExpiryMs = getExpiryTimestampMs(2027) - 1000;
  const atExpiryMs = getExpiryTimestampMs(2027);

  it('generates and verifies boundary serials 1, 500_000 and 1_000_000 and years 2027..2042', () => {
    for (const [serial, year] of [
      [PASS_BAC_MIN_SERIAL, PASS_BAC_BASE_YEAR],
      [500_000, 2027],
      [PASS_BAC_MAX_SERIAL, 2042],
    ] as const) {
      const code = genererCodePassBac({
        serial,
        expiryYear: year,
        supportCode: SUPPORT_A,
        secret: TEST_SECRET,
      });
      expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){3}$/);
      const res = verifierCodePassBac({
        code,
        supportCode: SUPPORT_A,
        nowMs: beforeExpiryMs,
        secretOverride: TEST_SECRET,
      });
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.serial).toBe(serial);
        expect(res.expiryYear).toBe(year);
        expect(res.formattedCode).toBe(code);
      }
    }
  });

  it('masks consecutive serials so #1 and #2 look completely different', () => {
    const c1 = genererCodePassBac({ serial: 1, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    const c2 = genererCodePassBac({ serial: 2, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    expect(c1).not.toBe(c2);
    let samePositions = 0;
    for (let i = 0; i < c1.length; i++) {
      if (c1[i] !== '-' && c1[i] === c2[i]) samePositions++;
    }
    expect(samePositions).toBeLessThan(8);
  });

  it('rejects serial 0 and 1_000_001 during generation', () => {
    expect(() =>
      genererCodePassBac({ serial: 0, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET }),
    ).toThrow();
    expect(() =>
      genererCodePassBac({ serial: 1_000_001, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET }),
    ).toThrow();
  });

  it('accepts mode=1 as tier=math (distinct HMAC domain anti-switch)', () => {
    const codeMode1 = genererCodePassBac({
      serial: 7,
      expiryYear: 2027,
      supportCode: SUPPORT_A,
      secret: TEST_SECRET,
      mode: 1,
    });
    const res = verifierCodePassBac({
      code: codeMode1,
      supportCode: SUPPORT_A,
      nowMs: beforeExpiryMs,
      secretOverride: TEST_SECRET,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.tier).toBe('math');
      expect(res.serial).toBe(7);
      expect(res.expiryYear).toBe(2027);
    }
  });

  it('rejects code bound to a different supportCode (EAF5-B68E vs 1111-2222)', () => {
    const code = genererCodePassBac({ serial: 10, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    expect(
      verifierCodePassBac({
        code,
        supportCode: SUPPORT_B,
        nowMs: beforeExpiryMs,
        secretOverride: TEST_SECRET,
      }),
    ).toEqual({ ok: false, reason: 'invalid' });
    expect(
      verifierCodePassBac({
        code,
        supportCode: '1111-2222',
        nowMs: beforeExpiryMs,
        secretOverride: TEST_SECRET,
      }),
    ).toEqual({ ok: false, reason: 'invalid' });
  });

  it('rejects 10,000 random 16-char codes (0 accepted)', () => {
    // Deterministic PRNG (Mulberry32) for reproducible CI
    let seed = 0x5eed1234;
    const nextRand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let accepted = 0;
    for (let i = 0; i < 10_000; i++) {
      let code = '';
      for (let j = 0; j < 16; j++) {
        code += CROCKFORD_ALPHABET[Math.floor(nextRand() * CROCKFORD_ALPHABET.length)];
      }
      if (
        verifierCodePassBac({
          code,
          supportCode: SUPPORT_A,
          nowMs: beforeExpiryMs,
          secretOverride: TEST_SECRET,
        }).ok
      ) {
        accepted++;
      }
    }
    expect(accepted).toBe(0);
  });

  it('rejects any single-character modification of a valid code', () => {
    const code = genererCodePassBac({ serial: 77, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    const clean = code.replace(/-/g, '');
    for (let i = 0; i < clean.length; i++) {
      const orig = clean[i];
      const replacement = CROCKFORD_ALPHABET[(CROCKFORD_ALPHABET.indexOf(orig) + 1) % CROCKFORD_ALPHABET.length];
      const mutated = clean.slice(0, i) + replacement + clean.slice(i + 1);
      const res = verifierCodePassBac({
        code: mutated,
        supportCode: SUPPORT_A,
        nowMs: beforeExpiryMs,
        secretOverride: TEST_SECRET,
      });
      expect(res.ok).toBe(false);
    }
  });

  it('accepts valid code with lowercase, stripped dashes, and o/i/l typos', () => {
    const code = genererCodePassBac({ serial: 123, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    const noisy = code
      .replace(/-/g, '')
      .toLowerCase()
      .replace(/0/g, 'o')
      .replace(/1/g, (_, idx: number) => (idx % 2 === 0 ? 'i' : 'l'));
    const res = verifierCodePassBac({
      code: noisy,
      supportCode: SUPPORT_A,
      nowMs: beforeExpiryMs,
      secretOverride: TEST_SECRET,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.formattedCode).toBe(code);
      expect(res.serial).toBe(123);
    }
  });

  it('cross-consistency: code generated by tools/pass-bac-admin.html is accepted by verifierCodePassBac', () => {
    const html = readFileSync(resolve(process.cwd(), 'tools/pass-bac-admin.html'), 'utf8');
    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(match).toBeTruthy();
    // Slice before DOM bindings (`const $ = (id) => ...`)
    const algoOnly = match![1].split('const $ = (id) =>')[0];
    const sandbox: Record<string, unknown> = {
      Uint8Array,
      Uint32Array,
      DataView,
      TextEncoder,
      Math,
      Object,
      Array,
    };
    vm.runInNewContext(`${algoOnly}\nthis.__adminGenerate = generate;`, sandbox);
    const adminGenerate = sandbox.__adminGenerate as (
      secret: string,
      support: string,
      year: number,
      serial: number,
    ) => string;

    const adminCode = adminGenerate(TEST_SECRET, SUPPORT_A, 2027, 4242);
    const res = verifierCodePassBac({
      code: adminCode,
      supportCode: SUPPORT_A,
      nowMs: beforeExpiryMs,
      secretOverride: TEST_SECRET,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.serial).toBe(4242);
      expect(res.expiryYear).toBe(2027);
    }
  });

  it('rejects fail-closed when secret is missing (unconfigured)', () => {
    const code = genererCodePassBac({ serial: 10, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    const res = verifierCodePassBac({
      code,
      supportCode: SUPPORT_A,
      nowMs: beforeExpiryMs,
      secretOverride: null,
    });
    expect(res).toEqual({ ok: false, reason: 'unconfigured' });
  });

  it('expires strictly at July 1st 00:00 Algeria time (UTC+1)', () => {
    // 30/06/2027 23:59 UTC+1 === 30/06/2027 22:59 UTC
    const june30_2359 = Date.UTC(2027, 5, 30, 22, 59, 0);
    // 01/07/2027 00:00 UTC+1 === 30/06/2027 23:00 UTC
    expect(getExpiryTimestampMs(2027)).toBe(Date.UTC(2027, 5, 30, 23, 0, 0));
    const code = genererCodePassBac({ serial: 15, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });

    expect(
      verifierCodePassBac({
        code,
        supportCode: SUPPORT_A,
        nowMs: june30_2359,
        secretOverride: TEST_SECRET,
      }).ok,
    ).toBe(true);

    expect(
      verifierCodePassBac({
        code,
        supportCode: SUPPORT_A,
        nowMs: atExpiryMs,
        secretOverride: TEST_SECRET,
      }),
    ).toEqual({ ok: false, reason: 'expired', expiryYear: 2027, expiresAtMs: atExpiryMs });
  });

  it('blocks clock rollback via highWaterMarkMs (02/07/2027 -> 15/06/2027)', () => {
    const code = genererCodePassBac({ serial: 16, expiryYear: 2027, supportCode: SUPPORT_A, secret: TEST_SECRET });
    const res = verifierCodePassBac({
      code,
      supportCode: SUPPORT_A,
      nowMs: Date.UTC(2027, 5, 15, 12, 0, 0),
      highWaterMarkMs: Date.UTC(2027, 6, 2, 12, 0, 0),
      secretOverride: TEST_SECRET,
    });
    expect(res).toEqual({ ok: false, reason: 'expired', expiryYear: 2027, expiresAtMs: atExpiryMs });
  });
});

describe('Pass Bac storage, anti-rollback & rate-limiting', () => {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      configurable: true,
      writable: true,
    });
    store.clear();
    reinitialiserRateLimit();
  });

  it('never trusts a bare actif:true boolean in localStorage', () => {
    localStorage.setItem(CLE_PASS_BAC, JSON.stringify({ actif: true, expireLe: '2099-01-01' }));
    expect(estPassBacActif()).toBe(false);
    expect(getPassBacStatut()).toBe('free');
  });

  it('activates, expires on July 1st via maxSeenAt, and preserves student progress', () => {
    const now = Date.UTC(2027, 1, 1);
    localStorage.setItem('boussole_error_srs_v1', JSON.stringify({ keep: 'yes' }));

    const code = genererCodePassBac({
      serial: 99,
      expiryYear: 2027,
      supportCode: SUPPORT_A,
      secret: TEST_SECRET,
    });

    const act = activerPassBacParCode(code, {
      nowMs: now,
      supportCodeOverride: SUPPORT_A,
      secretOverride: TEST_SECRET,
    });
    expect(act.ok).toBe(true);
    expect(estPassBacActif({ nowMs: now, supportCodeOverride: SUPPORT_A, secretOverride: TEST_SECRET })).toBe(true);

    // Move clock past July 1st 2027
    const july2 = getExpiryTimestampMs(2027) + 86_400_000;
    mettreAJourMaxSeenAt(july2);
    expect(lireMaxSeenAt()).toBe(july2);

    // Even if device clock is rolled back to February 2027, license stays expired
    const afterRollback = chargerPassBac({
      nowMs: now,
      supportCodeOverride: SUPPORT_A,
      secretOverride: TEST_SECRET,
    });
    expect(afterRollback.actif).toBe(false);
    expect(afterRollback.statut).toBe('expired');
    expect(localStorage.getItem('boussole_error_srs_v1')).toBe(JSON.stringify({ keep: 'yes' }));
  });

  it('locks activation for 30s after 5 failed attempts and resets on success', () => {
    const t0 = Date.UTC(2027, 1, 1);
    for (let i = 0; i < MAX_ESSAIS_PASS_BAC; i++) {
      const r = activerPassBacParCode('0000-0000-0000-0000', {
        nowMs: t0,
        supportCodeOverride: SUPPORT_A,
        secretOverride: TEST_SECRET,
      });
      expect(r.ok).toBe(false);
    }

    const rl = lireEtatRateLimit(t0);
    expect(rl.remainingSec).toBe(30);
    expect(localStorage.getItem(CLE_PASS_BAC_RATELIMIT)).toBeTruthy();

    const code = genererCodePassBac({
      serial: 1,
      expiryYear: 2027,
      supportCode: SUPPORT_A,
      secret: TEST_SECRET,
    });

    const lockedAttempt = activerPassBacParCode(code, {
      nowMs: t0 + 10_000,
      supportCodeOverride: SUPPORT_A,
      secretOverride: TEST_SECRET,
    });
    expect(lockedAttempt.ok).toBe(false);
    if (!lockedAttempt.ok) expect(lockedAttempt.reason).toBe('rate_limited');

    const okAfterWait = activerPassBacParCode(code, {
      nowMs: t0 + 31_000,
      supportCodeOverride: SUPPORT_A,
      secretOverride: TEST_SECRET,
    });
    expect(okAfterWait.ok).toBe(true);
    expect(lireEtatRateLimit(t0 + 31_000).failures).toBe(0);
    expect(localStorage.getItem(CLE_PASS_BAC_CLOCK)).toBeTruthy();
  });
});
