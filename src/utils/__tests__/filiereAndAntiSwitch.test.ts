import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  UNITES_MATH,
  UNITES_SCIENCES,
  estUniteDansFiliere,
  getDomainesPourFiliere,
  getMetaExamenFiliere,
  getNumeroAfficheUnite,
  getPrixPassBac,
  getUnitesPourFiliere,
} from '../filiere';
import {
  aPassPourFiliere,
  activerPassBacParCode,
  estExerciceBacDebloque,
  estUniteDebloquee,
  reinitialiserRateLimit,
} from '../passBac';
import {
  CROCKFORD_ALPHABET,
  genererCodePassBac,
  getExpiryTimestampMs,
  verifierCodePassBac,
} from '../passBacCrypto';
import { creerRequeteCheckoutPassBac } from '../passBacCheckout';
import {
  handleRequest,
  type Env,
  type KVStoreLike,
} from '../../../workers/chargily-pass-bac/src/index';

const TEST_SECRET = 'TEST-ONLY-SECRET-KEY-FOR-ANTI-SWITCH-0123456789ABCDEF';
const DEVICE_REF = '5C49-F66D';

function makeKv(): KVStoreLike {
  const map = new Map<string, string>();
  return {
    async get(key) {
      return map.get(key) ?? null;
    },
    async put(key, value) {
      map.set(key, value);
    },
  };
}

function makeStorage(): Storage {
  const store = new Map<string, string>();
  return {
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
}

describe('Double Filière — Source de vérité', () => {
  it('retourne exactement 3 unités (u1, u2, u4) numérotées 1, 2, 3 et 1 domaine pour math', () => {
    expect(UNITES_MATH).toEqual(['u1', 'u2', 'u4']);
    expect(UNITES_SCIENCES).toHaveLength(11);
    expect(getUnitesPourFiliere('math').map((u) => u.id)).toEqual(['u1', 'u2', 'u4']);
    expect(getNumeroAfficheUnite('u1', 'math')).toBe(1);
    expect(getNumeroAfficheUnite('u2', 'math')).toBe(2);
    expect(getNumeroAfficheUnite('u4', 'math')).toBe(3);
    expect(getNumeroAfficheUnite('u4', 'sciences')).toBe(4);
    expect(getDomainesPourFiliere('math').map((d) => d.id)).toEqual(['d1']);
    expect(getDomainesPourFiliere('sciences').map((d) => d.id)).toEqual(['d1', 'd2', 'd3']);
    expect(getPrixPassBac('math')).toBe(300);
    expect(getPrixPassBac('sciences')).toBe(500);
    expect(getMetaExamenFiliere('math').coeff).toBe(2);
    expect(getMetaExamenFiliere('sciences').coeff).toBe(6);
    expect(estUniteDansFiliere('u5', 'math')).toBe(false);
    expect(estUniteDansFiliere('u4', 'math')).toBe(true);
  });
});

describe('Protection anti-switch cryptographique (tier math vs sciences)', () => {
  const beforeExpiryMs = getExpiryTimestampMs(2027) - 10_000;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: makeStorage(),
      configurable: true,
      writable: true,
    });
    reinitialiserRateLimit();
  });

  it('code tier=math débloque u4 mais REFUSE u5..u11 même après switch vers sciences', () => {
    const mathCode = genererCodePassBac({
      serial: 42,
      expiryYear: 2027,
      supportCode: DEVICE_REF,
      secret: TEST_SECRET,
      tier: 'math',
    });

    const verif = verifierCodePassBac({
      code: mathCode,
      supportCode: DEVICE_REF,
      nowMs: beforeExpiryMs,
      secretOverride: TEST_SECRET,
    });
    expect(verif.ok).toBe(true);
    if (!verif.ok) return;
    expect(verif.tier).toBe('math');

    const activated = activerPassBacParCode(mathCode, {
      nowMs: beforeExpiryMs,
      supportCodeOverride: DEVICE_REF,
      secretOverride: TEST_SECRET,
    });
    expect(activated.ok).toBe(true);
    if (!activated.ok) return;
    expect(activated.etat.tier).toBe('math');
    expect(aPassPourFiliere(activated.etat, 'math')).toBe(true);
    expect(aPassPourFiliere(activated.etat, 'sciences')).toBe(false);

    // u1..u3 gratuits, u4 débloquée par math, u5..u11 TOUJOURS verrouillées
    expect(estUniteDebloquee('u1', activated.etat)).toBe(true);
    expect(estUniteDebloquee('u4', activated.etat)).toBe(true);
    for (const lockedId of ['u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11']) {
      expect(estUniteDebloquee(lockedId, activated.etat)).toBe(false);
    }

    // Exercices Bac
    expect(estExerciceBacDebloque('2026-1', ['u1', 'u2'], activated.etat)).toBe(true);
    expect(estExerciceBacDebloque('2025-1', ['u4'], activated.etat)).toBe(true);
    expect(estExerciceBacDebloque('2025-1', ['u5'], activated.etat)).toBe(false);
    expect(estExerciceBacDebloque('2025-1', ['u3'], activated.etat)).toBe(false);
    expect(estExerciceBacDebloque('2025-1', ['u10'], activated.etat)).toBe(false);
  });

  it('toute falsification d’un code math en sciences échoue', () => {
    const mathCode = genererCodePassBac({
      serial: 99,
      expiryYear: 2027,
      supportCode: DEVICE_REF,
      secret: TEST_SECRET,
      tier: 'math',
    });
    const clean = mathCode.replace(/-/g, '');
    for (let i = 0; i < clean.length; i++) {
      const orig = clean[i];
      const repl = CROCKFORD_ALPHABET[(CROCKFORD_ALPHABET.indexOf(orig) + 1) % CROCKFORD_ALPHABET.length];
      const tampered = clean.slice(0, i) + repl + clean.slice(i + 1);
      const res = verifierCodePassBac({
        code: tampered,
        supportCode: DEVICE_REF,
        nowMs: beforeExpiryMs,
        secretOverride: TEST_SECRET,
      });
      expect(res.ok).toBe(false);
    }
  });

  it('ancien code sciences (mode 0) reste 100% rétrocompatible et upgrade math -> sciences sans downgrade', () => {
    const mathCode = genererCodePassBac({
      serial: 1,
      expiryYear: 2027,
      supportCode: DEVICE_REF,
      secret: TEST_SECRET,
      tier: 'math',
    });
    const sciencesCode = genererCodePassBac({
      serial: 2,
      expiryYear: 2027,
      supportCode: DEVICE_REF,
      secret: TEST_SECRET,
      mode: 0,
    });

    const actMath = activerPassBacParCode(mathCode, {
      nowMs: beforeExpiryMs,
      supportCodeOverride: DEVICE_REF,
      secretOverride: TEST_SECRET,
    });
    expect(actMath.ok).toBe(true);
    if (actMath.ok) expect(actMath.etat.tier).toBe('math');

    const upgraded = activerPassBacParCode(sciencesCode, {
      nowMs: beforeExpiryMs,
      supportCodeOverride: DEVICE_REF,
      secretOverride: TEST_SECRET,
    });
    expect(upgraded.ok).toBe(true);
    if (upgraded.ok) {
      expect(upgraded.etat.tier).toBe('sciences');
      expect(estUniteDebloquee('u5', upgraded.etat)).toBe(true);
      expect(estUniteDebloquee('u11', upgraded.etat)).toBe(true);
    }

    // Ne jamais rétrograder sciences -> math
    const attemptedDowngrade = activerPassBacParCode(mathCode, {
      nowMs: beforeExpiryMs,
      supportCodeOverride: DEVICE_REF,
      secretOverride: TEST_SECRET,
    });
    expect(attemptedDowngrade.ok).toBe(true);
    if (attemptedDowngrade.ok) {
      expect(attemptedDowngrade.etat.tier).toBe('sciences');
    }
  });
});

describe('Worker Chargily — verrouillage prix serveur 300/500 DZD', () => {
  it('crée checkout 300 DZD pour math et 500 DZD pour sciences même si le client triche sur amount', async () => {
    const capturedBodies: Array<Record<string, unknown>> = [];
    const fetcher = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      capturedBodies.push(JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>);
      return new Response(
        JSON.stringify({ id: 'chk_test', checkout_url: 'https://pay.chargily.net/test/chk_test' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }) as unknown as typeof fetch;

    const env: Env = {
      CHARGILY_MODE: 'test',
      APP_WEB_URL: 'https://boussole.example',
      CHARGILY_SECRET_KEY: 'test_secret_key_chargily',
      PASS_BAC_SECRET: TEST_SECRET,
      PASS_BAC_ORDERS: makeKv(),
    };

    const mathRes = await handleRequest(
      new Request('https://worker.example/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceRef: DEVICE_REF, tier: 'math', amount: 100, amount_dzd: 50 }),
      }),
      env,
      fetcher,
    );
    expect(mathRes.status).toBe(200);
    expect(capturedBodies[0].amount).toBe(300);
    expect((capturedBodies[0].metadata as Record<string, unknown>).tier).toBe('math');

    const sciRes = await handleRequest(
      new Request('https://worker.example/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceRef: DEVICE_REF, tier: 'sciences', amount: 100, amount_dzd: 1 }),
      }),
      env,
      fetcher,
    );
    expect(sciRes.status).toBe(200);
    expect(capturedBodies[1].amount).toBe(500);
    expect((capturedBodies[1].metadata as Record<string, unknown>).tier).toBe('sciences');

    expect(creerRequeteCheckoutPassBac(DEVICE_REF, 'edahabia', 'math').amount_dzd).toBe(300);
    expect(creerRequeteCheckoutPassBac(DEVICE_REF, 'edahabia', 'sciences').amount_dzd).toBe(500);
  });
});
