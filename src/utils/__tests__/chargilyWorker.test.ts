import { describe, expect, it, vi } from 'vitest';
import {
  getChargilyApiBase,
  handleRequest,
  mintOrGetOrder,
  pingSupabaseKeepAlive,
  resolvePaymentMethod,
  verifyWebhookSignature,
  type Env,
  type KVStoreLike,
} from '../../../workers/chargily-pass-bac/src/index';
import { bytesToHex, hmacSha256, utf8Encode, verifierCodePassBac } from '../passBacCrypto';

const TEST_PASS_BAC_SECRET = 'WORKER-TEST-PASS-BAC-SECRET-40-CHARS-XYZ';
const TEST_CHARGILY_KEY = 'test_sk_chargily_fake_key_for_unit_tests';

function createMemoryKv(): KVStoreLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async put(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function makeEnv(overrides: Partial<Env> = {}): Env {
  return {
    CHARGILY_MODE: 'test',
    CIB_ENABLED: 'false',
    APP_WEB_URL: 'https://bawssalate-el-3oloum.pages.dev',
    ALLOWED_ORIGINS: '*',
    CHARGILY_SECRET_KEY: TEST_CHARGILY_KEY,
    PASS_BAC_SECRET: TEST_PASS_BAC_SECRET,
    PASS_BAC_ORDERS: createMemoryKv(),
    ...overrides,
  };
}

describe('Cloudflare Worker Chargily Pass Bac', () => {
  it('route correctement entre mode test et mode live', () => {
    expect(getChargilyApiBase('test')).toBe('https://pay.chargily.net/test/api/v2');
    expect(getChargilyApiBase(undefined)).toBe('https://pay.chargily.net/test/api/v2');
    expect(getChargilyApiBase('live')).toBe('https://pay.chargily.net/api/v2');
  });

  it('bloque CIB quand CIB_ENABLED=false et l’autorise quand true', () => {
    expect(resolvePaymentMethod('cib', false)).toBe('edahabia');
    expect(resolvePaymentMethod('edahabia', false)).toBe('edahabia');
    expect(resolvePaymentMethod('cib', true)).toBe('cib');
  });

  it('vérifie la signature HMAC-SHA256 du webhook Chargily', () => {
    const payload = JSON.stringify({ type: 'checkout.paid', data: { id: 'chk_1' } });
    const validSig = bytesToHex(hmacSha256(utf8Encode(TEST_CHARGILY_KEY), utf8Encode(payload)));

    expect(verifyWebhookSignature(payload, validSig, TEST_CHARGILY_KEY)).toBe(true);
    expect(verifyWebhookSignature(payload, validSig.replace(/^./, validSig[0] === 'a' ? 'b' : 'a'), TEST_CHARGILY_KEY)).toBe(false);
    expect(verifyWebhookSignature(payload + ' ', validSig, TEST_CHARGILY_KEY)).toBe(false);
    expect(verifyWebhookSignature(payload, null, TEST_CHARGILY_KEY)).toBe(false);
  });

  it('POST /api/checkout force edahabia quand CIB_ENABLED=false', async () => {
    const env = makeEnv();
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: 'chk_123', checkout_url: 'https://pay.chargily.net/test/checkouts/chk_123' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const req = new Request('https://worker.example.com/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceRef: '5C49-F66D', method: 'cib' }),
    });

    const res = await handleRequest(req, env, fetcher);
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      checkoutUrl: string;
      checkoutId: string;
      paymentMethod: string;
      tier: string;
      amountDa: number;
    };
    expect(data).toEqual({
      checkoutId: 'chk_123',
      checkoutUrl: 'https://pay.chargily.net/test/checkouts/chk_123',
      paymentMethod: 'edahabia',
      tier: 'sciences',
      amountDa: 500,
    });

    const [calledUrl, calledInit] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe('https://pay.chargily.net/test/api/v2/checkouts');
    const sentBody = JSON.parse(String(calledInit.body)) as Record<string, unknown>;
    expect(sentBody.payment_method).toBe('edahabia');
    expect(sentBody.amount).toBe(500);
    expect(sentBody.currency).toBe('dzd');
    expect(sentBody.locale).toBe('ar');
    expect(sentBody.metadata).toEqual({
      deviceRef: '5C49-F66D',
      tier: 'sciences',
      plan: 'pass_bac_sciences_2027',
    });
  });

  it('pingSupabaseKeepAlive ignore proprement si absent et envoie GET /rest/v1/ si configuré', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('', { status: 200 }));
    expect(await pingSupabaseKeepAlive({}, fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();

    expect(
      await pingSupabaseKeepAlive(
        { SUPABASE_URL: 'https://example.supabase.co/', SUPABASE_ANON_KEY: 'anon-test-key' },
        fetcher,
      ),
    ).toBe(true);
    expect(fetcher).toHaveBeenCalledWith('https://example.supabase.co/rest/v1/', {
      method: 'GET',
      headers: { apikey: 'anon-test-key' },
    });
  });

  it('GET /pay?ref=... redirige (302) vers Chargily Edahabia', async () => {
    const env = makeEnv({ CHARGILY_MODE: 'live' });
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: 'chk_live_1', checkout_url: 'https://pay.chargily.net/checkouts/chk_live_1' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const req = new Request('https://worker.example.com/pay?ref=5C49-F66D', { method: 'GET' });
    const res = await handleRequest(req, env, fetcher);
    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('https://pay.chargily.net/checkouts/chk_live_1');
    expect((fetcher.mock.calls[0] as [string])[0]).toBe('https://pay.chargily.net/api/v2/checkouts');
  });

  it('code minté par le Worker est 100 % compatible avec le validateur hors-ligne src/ et idempotent', async () => {
    const env = makeEnv();
    const order1 = await mintOrGetOrder(env, 'chk_compat_1', '5C49-F66D', '2026-12-30T10:00:00.000Z');
    const order2 = await mintOrGetOrder(env, 'chk_compat_1', '5C49-F66D', '2026-12-30T10:05:00.000Z');

    // Idempotence KV
    expect(order2.code).toBe(order1.code);
    expect(order2.serial).toBe(order1.serial);

    // Validé par le validateur offline de l'application
    const ok = verifierCodePassBac({
      code: order1.code,
      supportCode: '5C49-F66D',
      nowMs: Date.UTC(2026, 11, 30),
      secretOverride: TEST_PASS_BAC_SECRET,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.serial).toBe(order1.serial);
      expect(ok.expiryYear).toBe(2027);
    }

    // Refusé pour un autre téléphone
    const wrongDevice = verifierCodePassBac({
      code: order1.code,
      supportCode: 'A89B-D7CD',
      nowMs: Date.UTC(2026, 11, 30),
      secretOverride: TEST_PASS_BAC_SECRET,
    });
    expect(wrongDevice.ok).toBe(false);
  });

  it('POST /api/webhook refuse signature invalide (401) et accepte checkout.paid valide', async () => {
    const env = makeEnv();
    const payload = JSON.stringify({
      type: 'checkout.paid',
      data: { id: 'chk_wh_1', status: 'paid', metadata: { deviceRef: '5C49-F66D' } },
    });

    const badRes = await handleRequest(
      new Request('https://worker.example.com/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', signature: '0'.repeat(64) },
        body: payload,
      }),
      env,
    );
    expect(badRes.status).toBe(401);

    const sig = bytesToHex(hmacSha256(utf8Encode(TEST_CHARGILY_KEY), utf8Encode(payload)));
    const okRes = await handleRequest(
      new Request('https://worker.example.com/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', signature: sig },
        body: payload,
      }),
      env,
    );
    expect(okRes.status).toBe(200);
    const saved = await env.PASS_BAC_ORDERS.get('checkout:chk_wh_1');
    expect(saved).toBeTruthy();
  });

  it('GET /success vérifie le paiement côté serveur et renvoie la page reçu RTL', async () => {
    const env = makeEnv();
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: 'chk_ok_1', status: 'paid', metadata: { deviceRef: '5C49-F66D' } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const res = await handleRequest(
      new Request('https://worker.example.com/success?checkout_id=chk_ok_1', { method: 'GET' }),
      env,
      fetcher,
    );
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('نسخ الرمز');
    expect(html).toContain('/?passCode=');
    expect(html).toContain('فتح التطبيق وتفعيل فوري');
  });
});
