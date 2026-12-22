import { APP_VERSION } from '../config/support';

export const CLE_BETA_PROFILE = 'beta_tester_profile_v1';
export const CLE_BETA_OUTBOX = 'beta_telemetry_outbox_v1';
export const CLE_BETA_DEVICE = 'beta_device_id_v1';
export const BETA_OUTBOX_MAX = 300;
export const BETA_BATCH_SIZE = 25;
export const BETA_PAYLOAD_MAX = 4096;

export type BetaEventType =
  | 'session_start'
  | 'screen_view'
  | 'station_step_result'
  | 'station_abandoned'
  | 'bac_action'
  | 'app_error'
  | 'beta_feedback';

export interface BetaTesterProfile {
  testerLabel: string;
  deviceId: string;
  acceptedAt: string;
  betaMode: boolean;
}

export interface BetaQueuedEvent {
  client_ts: string;
  device_id: string;
  tester_label: string;
  app_version: string;
  event_type: BetaEventType;
  screen: string | null;
  payload: Record<string, string | number | boolean | null>;
}

type FetchFn = typeof fetch;

let inFlight = false;
let lifecycleDone = false;
let errorHandlersDone = false;

function storage(): Storage | null {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

export function betaModeEnabled(): boolean {
  try { return (import.meta.env?.VITE_BETA_MODE as string | undefined) === 'true'; } catch { return false; }
}

function uuid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16); crypto.getRandomValues(b);
      const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
    }
  } catch { /* fallback */ }
  return `${Math.random().toString(16).slice(2, 10)}-${Date.now().toString(16).slice(-8)}-4000-8000-${Date.now().toString(16)}`.padEnd(36, '0').slice(0, 36);
}

export function getBetaDeviceId(): string {
  const st = storage();
  if (st) {
    try {
      const v = st.getItem(CLE_BETA_DEVICE);
      if (v && /^[a-zA-Z0-9_-]{8,64}$/.test(v)) return v;
    } catch { /* ignore */ }
  }
  const id = uuid();
  if (st) { try { st.setItem(CLE_BETA_DEVICE, id); } catch { /* ignore */ } }
  return id;
}

export function chargerProfilBeta(): BetaTesterProfile | null {
  const st = storage(); if (!st) return null;
  try {
    const raw = st.getItem(CLE_BETA_PROFILE); if (!raw) return null;
    const p = JSON.parse(raw) as Partial<BetaTesterProfile>;
    if (!p || typeof p.testerLabel !== 'string' || !p.testerLabel.trim() || typeof p.deviceId !== 'string') return null;
    return {
      testerLabel: p.testerLabel.trim().slice(0, 40),
      deviceId: p.deviceId,
      acceptedAt: typeof p.acceptedAt === 'string' ? p.acceptedAt : new Date().toISOString(),
      betaMode: true,
    };
  } catch { return null; }
}

export function enregistrerProfilBeta(testerLabel: string): BetaTesterProfile {
  const clean = testerLabel.trim().slice(0, 40);
  const profil: BetaTesterProfile = {
    testerLabel: clean,
    deviceId: getBetaDeviceId(),
    acceptedAt: new Date().toISOString(),
    betaMode: true,
  };
  const st = storage();
  if (st) { try { st.setItem(CLE_BETA_PROFILE, JSON.stringify(profil)); } catch { /* ignore */ } }
  return profil;
}

export function effacerProfilBeta(): void {
  try { storage()?.removeItem(CLE_BETA_PROFILE); } catch { /* ignore */ }
}

export function lireOutbox(): BetaQueuedEvent[] {
  const st = storage(); if (!st) return [];
  try {
    const raw = st.getItem(CLE_BETA_OUTBOX); if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BetaQueuedEvent[]) : [];
  } catch { return []; }
}

function sauverOutbox(events: BetaQueuedEvent[]): void {
  const st = storage(); if (!st) return;
  try {
    if (events.length === 0) st.removeItem(CLE_BETA_OUTBOX);
    else st.setItem(CLE_BETA_OUTBOX, JSON.stringify(events.slice(-BETA_OUTBOX_MAX)));
  } catch { /* ignore */ }
}

function sanitizePayload(payload: Record<string, unknown>): Record<string, string | number | boolean | null> {
  const out: Record<string, string | number | boolean | null> = {};
  for (const [k, v] of Object.entries(payload)) {
    if (v === null || v === undefined) out[k] = null;
    else if (typeof v === 'boolean' || typeof v === 'number') out[k] = Number.isFinite(v as number) ? v : 0;
    else out[k] = String(v).slice(0, 300);
  }
  // hard cap 4096 chars (mirrors SQL check) — shrink message payloads if needed
  let s = JSON.stringify(out);
  if (s.length > BETA_PAYLOAD_MAX && typeof out.message === 'string') {
    out.message = out.message.slice(0, 200);
    s = JSON.stringify(out);
  }
  if (s.length > BETA_PAYLOAD_MAX) {
    for (const k of Object.keys(out)) {
      if (s.length <= BETA_PAYLOAD_MAX) break;
      if (typeof out[k] === 'string' && (out[k] as string).length > 60) {
        out[k] = (out[k] as string).slice(0, 60);
        s = JSON.stringify(out);
      }
    }
  }
  return out;
}

export function trackBetaEvent(
  eventType: BetaEventType,
  payload: Record<string, string | number | boolean | null> = {},
  screen?: string | null,
): void {
  try {
    if (!betaModeEnabled()) return;
    const profil = chargerProfilBeta();
    if (!profil) return;
    const ev: BetaQueuedEvent = {
      client_ts: new Date().toISOString(),
      device_id: profil.deviceId,
      tester_label: profil.testerLabel,
      app_version: APP_VERSION,
      event_type: eventType,
      screen: (screen ?? (typeof document !== 'undefined' ? document.title || null : null))?.toString().slice(0, 80) ?? null,
      payload: sanitizePayload(payload as Record<string, unknown>),
    };
    const queue = lireOutbox();
    queue.push(ev);
    sauverOutbox(queue.length > BETA_OUTBOX_MAX ? queue.slice(-BETA_OUTBOX_MAX) : queue);
  } catch { /* jamais bloquant */ }
}

function configSupabase(): { url: string; key: string } | null {
  try {
    const url = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim();
    const key = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
    if (!url || !key || !url.startsWith('https://')) return null;
    return { url, key };
  } catch { return null; }
}

export type FlushResult = { flushed: number; remaining: number; ok: boolean };

export async function flushBetaTelemetry(opts?: {
  fetchImpl?: FetchFn;
  batchSize?: number;
}): Promise<FlushResult> {
  if (inFlight) return { flushed: 0, remaining: lireOutbox().length, ok: false };
  if (!betaModeEnabled()) return { flushed: 0, remaining: lireOutbox().length, ok: false };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { flushed: 0, remaining: lireOutbox().length, ok: false };
  const queue = lireOutbox();
  if (queue.length === 0) return { flushed: 0, remaining: 0, ok: true };
  const cfg = configSupabase();
  if (!cfg) return { flushed: 0, remaining: queue.length, ok: false };
  const fetchFn: FetchFn = opts?.fetchImpl ?? fetch;
  const batch = (opts?.batchSize ?? BETA_BATCH_SIZE) || BETA_BATCH_SIZE;
  inFlight = true;
  let flushed = 0;
  try {
    while (true) {
      const current = lireOutbox();
      if (current.length === 0) break;
      const lot = current.slice(0, batch);
      const res = await fetchFn(`${cfg.url}/rest/v1/beta_telemetry_events`, {
        method: 'POST',
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(lot),
      });
      if (!res.ok) return { flushed, remaining: lireOutbox().length, ok: false };
      flushed += lot.length;
      const after = lireOutbox();
      sauverOutbox(after.slice(lot.length));
      if (lot.length < batch) break;
    }
    return { flushed, remaining: lireOutbox().length, ok: true };
  } catch {
    return { flushed, remaining: lireOutbox().length, ok: false };
  } finally { inFlight = false; }
}

export function installerErreursGlobalesBeta(getScreen?: () => string | null): void {
  if (errorHandlersDone || typeof window === 'undefined') return;
  errorHandlersDone = true;
  const viewport = `${window.innerWidth}x${window.innerHeight}`;
  window.addEventListener('error', (e) => {
    try {
      const msg = (e instanceof ErrorEvent ? e.message : 'error').slice(0, 300);
      trackBetaEvent('app_error', { message: msg, viewport, source: 'window.error' }, getScreen?.() ?? null);
    } catch { /* ignore */ }
  });
  window.addEventListener('unhandledrejection', (e) => {
    try {
      const r = (e as PromiseRejectionEvent).reason;
      const msg = (r instanceof Error ? r.message : String(r ?? 'unhandledrejection')).slice(0, 300);
      trackBetaEvent('app_error', { message: msg, viewport, source: 'unhandledrejection' }, getScreen?.() ?? null);
    } catch { /* ignore */ }
  });
}

export function initBetaLifecycle(opts?: { getScreen?: () => string | null }): void {
  if (lifecycleDone || typeof window === 'undefined') return;
  lifecycleDone = true;
  if (!betaModeEnabled()) return;
  const profil = chargerProfilBeta();
  if (profil) {
    trackBetaEvent('session_start', {
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      platform: navigator.platform ?? '',
      appVersion: APP_VERSION,
    });
    void flushBetaTelemetry();
  }
  window.addEventListener('online', () => { void flushBetaTelemetry(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flushBetaTelemetry();
  });
  installerErreursGlobalesBeta(opts?.getScreen);
}

/** Tests only. */
export function _resetBetaTest(): void {
  inFlight = false;
  lifecycleDone = false;
  errorHandlersDone = false;
}
