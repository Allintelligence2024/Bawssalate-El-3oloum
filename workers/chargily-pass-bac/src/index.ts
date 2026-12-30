import {
  PASS_BAC_BASE_YEAR,
  PASS_BAC_MAX_SERIAL,
  bytesToHex,
  constantTimeEqual,
  genererCodePassBac,
  hmacSha256,
  normaliserCodeSupport,
  utf8Encode,
  type PassBacTier,
} from '../../../src/utils/passBacCrypto';

export interface KVStoreLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface Env {
  CHARGILY_MODE: 'test' | 'live' | string;
  CIB_ENABLED?: string;
  APP_WEB_URL: string;
  ALLOWED_ORIGINS?: string;
  CHARGILY_SECRET_KEY: string;
  PASS_BAC_SECRET: string;
  PASS_BAC_ORDERS: KVStoreLike;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

export interface StoredOrder {
  checkoutId: string;
  deviceRef: string;
  tier: PassBacTier;
  amountDa: 300 | 500;
  code: string;
  serial: number;
  expiryYear: number;
  status: 'paid';
  paidAt: string;
}

export type FetchLike = typeof fetch;

const CURRENCY = 'dzd';

export function resolveTier(raw: unknown): PassBacTier {
  return raw === 'math' ? 'math' : 'sciences';
}

export function getAmountForTier(tier: PassBacTier): 300 | 500 {
  return tier === 'math' ? 300 : 500;
}

export function getPlanIdForTier(tier: PassBacTier): string {
  return tier === 'math' ? 'pass_bac_math_2027' : 'pass_bac_sciences_2027';
}

export function getPackLabelForTier(tier: PassBacTier): string {
  return tier === 'math' ? 'باقة شعبة الرياضيات' : 'باقة العلوم التجريبية';
}

export function getChargilyApiBase(mode: string | undefined): string {
  return mode === 'live'
    ? 'https://pay.chargily.net/api/v2'
    : 'https://pay.chargily.net/test/api/v2';
}

export function isCibEnabled(env: Pick<Env, 'CIB_ENABLED'>): boolean {
  return env.CIB_ENABLED === 'true';
}

export function resolvePaymentMethod(
  requested: string | undefined,
  cibEnabled: boolean,
): 'edahabia' | 'cib' {
  if (cibEnabled && requested === 'cib') return 'cib';
  return 'edahabia';
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secretKey: string,
): boolean {
  if (!signatureHeader || !secretKey) return false;
  const provided = signatureHeader.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(provided)) return false;
  const computed = bytesToHex(hmacSha256(utf8Encode(secretKey), utf8Encode(rawBody))).toLowerCase();
  return constantTimeEqual(utf8Encode(computed), utf8Encode(provided));
}

function getCorsHeaders(request: Request, env: Env): Record<string, string> {
  const allowed = (env.ALLOWED_ORIGINS ?? '*').trim();
  const origin = request.headers.get('Origin') ?? '';
  let allowOrigin = '*';
  if (allowed !== '*') {
    const list = allowed.split(',').map((s) => s.trim()).filter(Boolean);
    allowOrigin = list.includes(origin) ? origin : (list[0] ?? '');
  }
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, signature',
    Vary: 'Origin',
  };
}

function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
    },
  });
}

function htmlResponse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDeviceRef(raw: string): string {
  const clean = normaliserCodeSupport(raw);
  if (clean.length === 8) return `${clean.slice(0, 4)}-${clean.slice(4)}`;
  return clean;
}

export async function mintOrGetOrder(
  env: Env,
  checkoutId: string,
  deviceRefRaw: string,
  nowIso: string = new Date().toISOString(),
  tierRaw: unknown = 'sciences',
): Promise<StoredOrder> {
  const orderKey = `checkout:${checkoutId}`;
  const existing = await env.PASS_BAC_ORDERS.get(orderKey);
  if (existing) {
    const parsed = JSON.parse(existing) as Partial<StoredOrder>;
    const tier = resolveTier(parsed.tier);
    return {
      ...(parsed as StoredOrder),
      tier,
      amountDa: parsed.amountDa === 300 || parsed.amountDa === 500 ? parsed.amountDa : getAmountForTier(tier),
    };
  }

  const deviceRef = formatDeviceRef(deviceRefRaw);
  if (!deviceRef) {
    throw new Error('INVALID_DEVICE_REF');
  }
  if (!env.PASS_BAC_SECRET || env.PASS_BAC_SECRET.trim().length < 16) {
    throw new Error('PASS_BAC_SECRET_UNCONFIGURED');
  }

  const tier = resolveTier(tierRaw);
  const amountDa = getAmountForTier(tier);

  const serialKey = `meta:next_serial:${PASS_BAC_BASE_YEAR}`;
  const currentRaw = await env.PASS_BAC_ORDERS.get(serialKey);
  const current = currentRaw ? Number(currentRaw) : 1;
  const serial = Number.isInteger(current) && current >= 1 && current <= PASS_BAC_MAX_SERIAL ? current : 1;

  const code = genererCodePassBac({
    serial,
    expiryYear: PASS_BAC_BASE_YEAR,
    supportCode: deviceRef,
    secret: env.PASS_BAC_SECRET.trim(),
    tier,
  });

  const order: StoredOrder = {
    checkoutId,
    deviceRef,
    tier,
    amountDa,
    code,
    serial,
    expiryYear: PASS_BAC_BASE_YEAR,
    status: 'paid',
    paidAt: nowIso,
  };

  await env.PASS_BAC_ORDERS.put(orderKey, JSON.stringify(order));
  await env.PASS_BAC_ORDERS.put(serialKey, String(Math.min(serial + 1, PASS_BAC_MAX_SERIAL)));
  return order;
}

async function createChargilyCheckout(
  env: Env,
  workerOrigin: string,
  deviceRefRaw: string,
  requestedMethod: string | undefined,
  requestedTier: unknown,
  fetcher: FetchLike,
): Promise<{ checkoutUrl: string; checkoutId: string; paymentMethod: 'edahabia' | 'cib'; tier: PassBacTier; amountDa: 300 | 500 }> {
  const deviceRef = formatDeviceRef(deviceRefRaw);
  if (!deviceRef || deviceRef.length < 4) {
    throw new Error('INVALID_DEVICE_REF');
  }
  if (!env.CHARGILY_SECRET_KEY) {
    throw new Error('CHARGILY_SECRET_MISSING');
  }

  // Verrouillage prix côté serveur (NE JAMAIS faire confiance au client)
  const tier = resolveTier(requestedTier);
  const amountDa = getAmountForTier(tier);
  const plan = getPlanIdForTier(tier);
  const packLabel = getPackLabelForTier(tier);

  const paymentMethod = resolvePaymentMethod(requestedMethod, isCibEnabled(env));
  const apiBase = getChargilyApiBase(env.CHARGILY_MODE);

  const payload = {
    amount: amountDa,
    currency: CURRENCY,
    locale: 'ar',
    payment_method: paymentMethod,
    description: `${packLabel} — بوصلة العلوم (${deviceRef})`,
    success_url: `${workerOrigin}/success?checkout_id={checkout_id}`,
    failure_url: `${workerOrigin}/cancel`,
    metadata: {
      deviceRef,
      tier,
      plan,
    },
  };

  const res = await fetcher(`${apiBase}/checkouts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.CHARGILY_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`CHARGILY_HTTP_${res.status}`);
  }

  const data = (await res.json()) as { id?: string; checkout_url?: string };
  if (!data.id || !data.checkout_url) {
    throw new Error('CHARGILY_INVALID_RESPONSE');
  }

  return {
    checkoutId: data.id,
    checkoutUrl: data.checkout_url,
    paymentMethod,
    tier,
    amountDa,
  };
}

async function fetchChargilyCheckout(
  env: Env,
  checkoutId: string,
  fetcher: FetchLike,
): Promise<{ id?: string; status?: string; metadata?: { deviceRef?: string; tier?: string } }> {
  const apiBase = getChargilyApiBase(env.CHARGILY_MODE);
  const res = await fetcher(`${apiBase}/checkouts/${encodeURIComponent(checkoutId)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${env.CHARGILY_SECRET_KEY}`,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`CHARGILY_VERIFY_HTTP_${res.status}`);
  }
  return (await res.json()) as { id?: string; status?: string; metadata?: { deviceRef?: string; tier?: string } };
}

function pageShell(title: string, innerHtml: string): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 18px;
      font-family: system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif;
      background: radial-gradient(circle at top, #12362a 0%, #081c15 65%, #05110d 100%);
      color: #f3f6f4;
    }
    .card {
      width: 100%;
      max-width: 460px;
      border-radius: 24px;
      border: 1px solid rgba(202, 232, 219, 0.22);
      background: rgba(13, 33, 27, 0.94);
      padding: 24px 20px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
      text-align: center;
    }
    .badge {
      display: inline-block;
      border-radius: 999px;
      border: 1px solid rgba(232, 203, 115, 0.45);
      background: rgba(232, 203, 115, 0.14);
      color: #f0d88b;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 800;
    }
    h1 { margin: 14px 0 6px; font-size: 22px; line-height: 1.35; }
    p { margin: 8px 0; font-size: 14px; line-height: 1.65; color: #b5cbc1; }
    .code-box {
      margin: 18px 0 12px;
      border-radius: 16px;
      border: 1px dashed rgba(110, 231, 183, 0.5);
      background: rgba(6, 20, 15, 0.8);
      padding: 16px 12px;
      direction: ltr;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 22px;
      font-weight: 900;
      letter-spacing: 0.08em;
      color: #d1fae5;
      user-select: all;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 48px;
      margin-top: 10px;
      border-radius: 14px;
      border: none;
      font-size: 15px;
      font-weight: 800;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-primary { background: #10b981; color: #052e16; }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.08);
      color: #f3f6f4;
      border: 1px solid rgba(255, 255, 255, 0.16);
    }
    .note {
      margin-top: 14px;
      padding: 12px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.05);
      font-size: 12.5px;
      color: #cbd5e1;
      text-align: right;
    }
  </style>
</head>
<body>
  <main class="card">${innerHtml}</main>
</body>
</html>`;
}

export function renderSuccessHtml(order: StoredOrder, appWebUrl: string): string {
  const baseUrl = appWebUrl.replace(/\/+$/, '');
  const tier = resolveTier(order.tier);
  const amountDa = order.amountDa ?? getAmountForTier(tier);
  const packLabel = getPackLabelForTier(tier);
  const activateUrl = `${baseUrl}/?passCode=${encodeURIComponent(order.code)}`;
  const waMessage =
    `تم تفعيل ${packLabel} — ${amountDa} دج بنجاح (بوصلة العلوم) ✅\n` +
    `رمز التفعيل الخاص بجهازك (${order.deviceRef}):\n${order.code}\n` +
    `صالح حتى 1 جويلية ${order.expiryYear}.`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

  return pageShell(
    `تمّ الدفع بنجاح — ${packLabel}`,
    `<span class="badge">${escapeHtml(packLabel)} — ${escapeHtml(String(amountDa))} دج · صالح حتى 1 جويلية ${escapeHtml(String(order.expiryYear))}</span>
    <h1>مبروك! رمز التفعيل جاهز</h1>
    <p>مرتبط بجهاز <strong dir="ltr">${escapeHtml(order.deviceRef)}</strong> (الطلب #${escapeHtml(String(order.serial))})</p>
    <div id="pass-code" class="code-box">${escapeHtml(order.code)}</div>
    <button type="button" id="copy-btn" class="btn btn-secondary">نسخ الرمز</button>
    <a class="btn btn-primary" href="${escapeHtml(activateUrl)}">فتح التطبيق وتفعيل فوري</a>
    <a class="btn btn-secondary" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">إرسال الرمز عبر واتساب</a>
    <div class="note">
      <strong>ملاحظة لمستخدمي تطبيق أندرويد (APK):</strong> انسخ الرمز أعلاه أو أرسله لنفسك عبر واتساب، ثمّ افتح التطبيق واختر «عندي رمز تفعيل مسبقًا» وألصق الرمز لتفعيله فورًا (يعمل دون إنترنت).
    </div>
    <script>
      const btn = document.getElementById('copy-btn');
      const code = document.getElementById('pass-code')?.textContent?.trim() || '';
      btn?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(code); btn.textContent = 'تمّ النسخ ✅'; }
        catch { btn.textContent = 'حدّد الرمز وانسخه يدويًا'; }
      });
    </script>`,
  );
}

function renderCancelHtml(appWebUrl: string): string {
  const baseUrl = appWebUrl.replace(/\/+$/, '');
  return pageShell(
    'تم إلغاء عملية الدفع — بوصلة العلوم',
    `<span class="badge">لم يتمّ سحب أي مبلغ</span>
    <h1>تم إلغاء الدفع</h1>
    <p>يمكنك العودة إلى بوصلة العلوم وإعادة المحاولة في أي وقت بالبطاقة الذهبية أو عبر بريدي موب / CCP.</p>
    <a class="btn btn-primary" href="${escapeHtml(baseUrl)}">العودة إلى التطبيق</a>`,
  );
}

export async function handleRequest(
  request: Request,
  env: Env,
  fetcher: FetchLike = fetch,
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const corsHeaders = getCorsHeaders(request, env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // 1. POST /api/checkout
  if (request.method === 'POST' && path === '/api/checkout') {
    try {
      const body = (await request.json()) as {
        deviceRef?: string;
        support_code?: string;
        method?: string;
        tier?: string;
      };
      const deviceRef = body.deviceRef ?? body.support_code ?? '';
      const created = await createChargilyCheckout(
        env,
        url.origin,
        deviceRef,
        body.method,
        body.tier,
        fetcher,
      );
      return jsonResponse(created, 200, corsHeaders);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'CHECKOUT_ERROR';
      const status = msg === 'INVALID_DEVICE_REF' ? 400 : 502;
      return jsonResponse({ error: msg }, status, corsHeaders);
    }
  }

  // 2. GET /pay?ref=DEVICE_REF&tier=math|sciences (direct parent WhatsApp link -> 302 Chargily)
  if (request.method === 'GET' && path === '/pay') {
    const ref = url.searchParams.get('ref') ?? '';
    const tierParam = url.searchParams.get('tier') ?? 'sciences';
    try {
      const created = await createChargilyCheckout(env, url.origin, ref, 'edahabia', tierParam, fetcher);
      return Response.redirect(created.checkoutUrl, 302);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'PAY_ERROR';
      return htmlResponse(
        pageShell(
          'تعذّر فتح رابط الدفع',
          `<h1>تعذّر فتح الدفع الآن</h1>
          <p>تأكّد من صحّة رابط جهاز التلميذ أو أعد المحاولة لاحقًا (${escapeHtml(msg)}).</p>
          <a class="btn btn-secondary" href="${escapeHtml(env.APP_WEB_URL)}">العودة إلى التطبيق</a>`,
        ),
        msg === 'INVALID_DEVICE_REF' ? 400 : 502,
      );
    }
  }

  // 3. GET /success?checkout_id=...
  if (request.method === 'GET' && path === '/success') {
    const checkoutId = (url.searchParams.get('checkout_id') ?? '').trim();
    if (!checkoutId) {
      return htmlResponse(
        pageShell('طلب غير مكتمل', '<h1>رمز الطلب مفقود</h1><p>يرجى العودة إلى التطبيق.</p>'),
        400,
      );
    }
    try {
      const existing = await env.PASS_BAC_ORDERS.get(`checkout:${checkoutId}`);
      if (existing) {
        return htmlResponse(renderSuccessHtml(JSON.parse(existing) as StoredOrder, env.APP_WEB_URL));
      }
      const remote = await fetchChargilyCheckout(env, checkoutId, fetcher);
      if (remote.status !== 'paid') {
        return htmlResponse(
          pageShell(
            'الدفع قيد التأكيد',
            `<h1>الدفع لم يُؤكَّد بعد</h1>
            <p>إذا تمّ خصم المبلغ، انتظر ثوانٍ ثم أعد تحميل هذه الصفحة.</p>
            <a class="btn btn-primary" href="${escapeHtml(url.toString())}">إعادة التحقق</a>`,
          ),
          202,
        );
      }
      const deviceRef = remote.metadata?.deviceRef ?? '';
      const order = await mintOrGetOrder(
        env,
        checkoutId,
        deviceRef,
        new Date().toISOString(),
        remote.metadata?.tier,
      );
      return htmlResponse(renderSuccessHtml(order, env.APP_WEB_URL));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'VERIFY_ERROR';
      return htmlResponse(
        pageShell(
          'تعذّر التحقق من الدفع',
          `<h1>تعذّر التحقق الآن</h1><p>${escapeHtml(msg)}</p>`,
        ),
        502,
      );
    }
  }

  // 4. GET /cancel
  if (request.method === 'GET' && path === '/cancel') {
    return htmlResponse(renderCancelHtml(env.APP_WEB_URL));
  }

  // 5. POST /api/webhook
  if (request.method === 'POST' && path === '/api/webhook') {
    const rawBody = await request.text();
    const signature = request.headers.get('signature');
    if (!verifyWebhookSignature(rawBody, signature, env.CHARGILY_SECRET_KEY)) {
      return jsonResponse({ error: 'INVALID_SIGNATURE' }, 401, corsHeaders);
    }
    try {
      const event = JSON.parse(rawBody) as {
        type?: string;
        data?: { id?: string; status?: string; metadata?: { deviceRef?: string; tier?: string } };
      };
      if (event.type === 'checkout.paid' && event.data?.id && event.data.metadata?.deviceRef) {
        const order = await mintOrGetOrder(
          env,
          event.data.id,
          event.data.metadata.deviceRef,
          new Date().toISOString(),
          event.data.metadata.tier,
        );
        return jsonResponse({ ok: true, checkoutId: order.checkoutId, serial: order.serial, tier: order.tier, amountDa: order.amountDa }, 200, corsHeaders);
      }
      return jsonResponse({ ok: true, ignored: true }, 200, corsHeaders);
    } catch {
      return jsonResponse({ error: 'INVALID_WEBHOOK_PAYLOAD' }, 400, corsHeaders);
    }
  }

  return jsonResponse({ error: 'NOT_FOUND' }, 404, corsHeaders);
}

export async function pingSupabaseKeepAlive(
  env: Pick<Env, 'SUPABASE_URL' | 'SUPABASE_ANON_KEY'>,
  fetcher: FetchLike = fetch,
): Promise<boolean> {
  const url = env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const anonKey = env.SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return false;
  try {
    const res = await fetcher(`${url}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
  scheduled(
    _event: { scheduledTime: number; cron: string },
    env: Env,
    ctx: { waitUntil(promise: Promise<unknown>): void },
  ): void {
    ctx.waitUntil(pingSupabaseKeepAlive(env));
  },
};
