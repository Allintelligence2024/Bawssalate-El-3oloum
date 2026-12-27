// التليمترية المجهولة الهوية (Offline-first) وإدارة الموافقة الصريحة (`kunz_consent_v1`).
// خفيف جدًّا (< 5 Ko) — لا يستورد Supabase أبدًا عند الإقلاع، بل فقط ديناميكيًّا لحظة الإرسال.

import { APP_VERSION, PRIVACY_POLICY_VERSION } from '../config/support';

export const CLE_CONSENT_V1 = 'kunz_consent_v1';
export const CLE_ANON_DEVICE_ID = 'kunz_anon_device_id_v1';
export const CLE_TELEMETRY_QUEUE = 'kunz_telemetry_queue_v1';
export const EVENT_CONSENT_MAJ = 'boussole:consent-maj';

export const MAX_TELEMETRY_QUEUE = 100;
export const TELEMETRY_FLUSH_THRESHOLD = 5;
export const TELEMETRY_STARTUP_GUARD_MS = 3500;
export const TELEMETRY_ENVOI_MS = 8000;

function avecDelai<T>(promesse: Promise<T>, ms = TELEMETRY_ENVOI_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('telemetry-timeout')), ms);
    promesse.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

export interface EtatConsentement {
  accepted: boolean;
  telemetryEnabled: boolean;
  version: string;
  acceptedAt: string;
}

export type TelemetryEventMap = {
  bac_answer: {
    sujetId: string;
    exercice: number;
    questionId: string;
    atelier: string;
    scorePct: number;
    attempts: number;
    competence: string;
  };
  methodo_complete: {
    moduleId: string;
    scorePct: number;
    durationSec: number;
  };
  lesson_done: {
    uniteId: string;
    lessonId: string;
    scorePct: number;
  };
  error_logged: {
    source: string;
    competence: string;
    uniteId: string;
  };
  session_open: {
    appVersion: string;
    isStandalone: boolean;
    darkMode: boolean;
  };
  srs_review: {
    uniteId: string;
    quality: number;
    fromErrorLog: boolean;
    cardId: string;
  };
};

export type TelemetryEventType = keyof TelemetryEventMap;

export interface QueuedTelemetryEvent {
  event_type: TelemetryEventType;
  payload: Record<string, string | number | boolean>;
  app_version: string;
  created_at: string;
}

const bootTimestamp = Date.now();
let flushEnCours = false;
let cycleDeVieInitialise = false;
let clientCache: {
  from: (table: string) => { insert: (rows: unknown[]) => Promise<{ error: unknown }> };
} | null = null;

function lireStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function emettreMajConsentement(): void {
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_CONSENT_MAJ));
    }
  } catch {
    // بيئة بدون نافذة
  }
}

// ── إدارة الموافقة الصريحة (kunz_consent_v1) ───────────────────────────────

export function chargerConsentement(): EtatConsentement | null {
  const st = lireStorage();
  if (!st) return null;
  try {
    const brut = st.getItem(CLE_CONSENT_V1);
    if (!brut) return null;
    const p = JSON.parse(brut) as Partial<EtatConsentement>;
    if (!p || typeof p !== 'object' || p.accepted !== true || typeof p.version !== 'string') {
      return null;
    }
    return {
      accepted: true,
      telemetryEnabled: p.telemetryEnabled === true,
      version: p.version,
      acceptedAt: typeof p.acceptedAt === 'string' ? p.acceptedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function doitAfficherConsentement(): boolean {
  const etat = chargerConsentement();
  return !etat || !etat.accepted || etat.version !== PRIVACY_POLICY_VERSION;
}

export function estTelemetrieAutorisee(): boolean {
  const st = lireStorage();
  if (st) {
    try {
      const initial = st.getItem('boussole_consent_v1');
      if (initial) {
        const parsed = JSON.parse(initial) as { accepted?: unknown };
        if (parsed?.accepted === true) return true;
      }
    } catch {
      // تجاهل
    }
  }
  const etat = chargerConsentement();
  return Boolean(etat?.accepted && etat.version === PRIVACY_POLICY_VERSION && etat.telemetryEnabled);
}

export function hasTelemetryConsent(): boolean {
  return estTelemetrieAutorisee();
}

export function enregistrerConsentement(telemetryEnabled: boolean): EtatConsentement {
  const etat: EtatConsentement = {
    accepted: true,
    telemetryEnabled,
    version: PRIVACY_POLICY_VERSION,
    acceptedAt: new Date().toISOString(),
  };
  const st = lireStorage();
  if (st) {
    try {
      st.setItem(CLE_CONSENT_V1, JSON.stringify(etat));
      if (!telemetryEnabled) st.removeItem(CLE_TELEMETRY_QUEUE);
    } catch {
      // مساحة تخزين ممتلئة
    }
  }
  emettreMajConsentement();
  return etat;
}

export function definirTelemetrieActivee(enabled: boolean): EtatConsentement {
  return enregistrerConsentement(enabled);
}

export function abonnerConsentement(cb: (etat: EtatConsentement | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb(chargerConsentement());
  window.addEventListener(EVENT_CONSENT_MAJ, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(EVENT_CONSENT_MAJ, handler);
    window.removeEventListener('storage', handler);
  };
}

// ── المعرّف المجهول ورمز الدعم ─────────────────────────────────────────────

function genererUuidAnonyme(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const octets = new Uint8Array(16);
      crypto.getRandomValues(octets);
      const hex = Array.from(octets, (b) => b.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
    }
  } catch {
    // fallback
  }
  const alea = Math.random().toString(16).slice(2, 10) + Date.now().toString(16).slice(-8);
  return `${alea.slice(0, 8)}-${alea.slice(8, 12)}-4000-8000-${alea.slice(0, 12).padEnd(12, '0')}`;
}

export function getAnonDeviceId(): string {
  const st = lireStorage();
  if (st) {
    try {
      const existant = st.getItem(CLE_ANON_DEVICE_ID);
      if (existant && /^[a-zA-Z0-9_-]{8,64}$/.test(existant)) return existant;
    } catch {
      // تجاهل
    }
  }
  const nouveau = genererUuidAnonyme();
  if (st) {
    try {
      st.setItem(CLE_ANON_DEVICE_ID, nouveau);
    } catch {
      // تجاهل
    }
  }
  return nouveau;
}

/** رمز دعم مجهول مكوّن من 8 رموز بصيغة XXXX-XXXX (مشتقّ من المعرّف العشوائي فقط). */
export function getSupportCode(): string {
  const brut = getAnonDeviceId().replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8).padEnd(8, '0');
  return `${brut.slice(0, 4)}-${brut.slice(4, 8)}`;
}

// ── طابور التليمترية المحلي + تعقيم الحمولة ────────────────────────────────

function strSure(val: unknown, max = 64): string {
  return typeof val === 'string' ? val.trim().slice(0, max) : '';
}

function numSur(val: unknown, min = 0, max = 100000): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : 0;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function nettoyerPayload<K extends TelemetryEventType>(
  eventType: K,
  payload: TelemetryEventMap[K],
): Record<string, string | number | boolean> {
  switch (eventType) {
    case 'bac_answer': {
      const p = payload as TelemetryEventMap['bac_answer'];
      return {
        sujetId: strSure(p.sujetId, 24),
        exercice: numSur(p.exercice, 1, 5),
        questionId: strSure(p.questionId, 48),
        atelier: strSure(p.atelier, 32),
        scorePct: numSur(p.scorePct, 0, 100),
        attempts: numSur(p.attempts, 1, 50),
        competence: strSure(p.competence, 24),
      };
    }
    case 'methodo_complete': {
      const p = payload as TelemetryEventMap['methodo_complete'];
      return {
        moduleId: strSure(p.moduleId, 48),
        scorePct: numSur(p.scorePct, 0, 100),
        durationSec: numSur(p.durationSec, 0, 7200),
      };
    }
    case 'lesson_done': {
      const p = payload as TelemetryEventMap['lesson_done'];
      return {
        uniteId: strSure(p.uniteId, 16),
        lessonId: strSure(p.lessonId, 64),
        scorePct: numSur(p.scorePct, 0, 100),
      };
    }
    case 'error_logged': {
      const p = payload as TelemetryEventMap['error_logged'];
      return {
        source: strSure(p.source, 24),
        competence: strSure(p.competence, 24),
        uniteId: strSure(p.uniteId, 16),
      };
    }
    case 'session_open': {
      const p = payload as TelemetryEventMap['session_open'];
      return {
        appVersion: strSure(p.appVersion, 24),
        isStandalone: Boolean(p.isStandalone),
        darkMode: Boolean(p.darkMode),
      };
    }
    case 'srs_review': {
      const p = payload as TelemetryEventMap['srs_review'];
      return {
        uniteId: strSure(p.uniteId, 20),
        quality: numSur(p.quality, 0, 5),
        fromErrorLog: Boolean(p.fromErrorLog),
        cardId: strSure(p.cardId, 120),
      };
    }
  }
}

export function lireFileTelemetrie(): QueuedTelemetryEvent[] {
  const st = lireStorage();
  if (!st) return [];
  try {
    const brut = st.getItem(CLE_TELEMETRY_QUEUE);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    return Array.isArray(parsed) ? (parsed as QueuedTelemetryEvent[]) : [];
  } catch {
    return [];
  }
}

function sauverFileTelemetrie(events: QueuedTelemetryEvent[]): void {
  const st = lireStorage();
  if (!st) return;
  try {
    if (events.length === 0) st.removeItem(CLE_TELEMETRY_QUEUE);
    else st.setItem(CLE_TELEMETRY_QUEUE, JSON.stringify(events.slice(-MAX_TELEMETRY_QUEUE)));
  } catch {
    // مساحة تخزين ممتلئة
  }
}

export function trackTelemetryEvent<K extends TelemetryEventType>(
  eventType: K,
  payload: TelemetryEventMap[K],
): void {
  // حارس مطلق: لا تخزين ولا إرسال دون موافقة صريحة مفعّلة.
  if (!hasTelemetryConsent()) return;

  const entree: QueuedTelemetryEvent = {
    event_type: eventType,
    payload: nettoyerPayload(eventType, payload),
    app_version: APP_VERSION,
    created_at: new Date().toISOString(),
  };

  const file = lireFileTelemetrie();
  file.push(entree);
  const bornee = file.length > MAX_TELEMETRY_QUEUE ? file.slice(-MAX_TELEMETRY_QUEUE) : file;
  sauverFileTelemetrie(bornee);

  if (
    bornee.length >= TELEMETRY_FLUSH_THRESHOLD &&
    Date.now() - bootTimestamp >= TELEMETRY_STARTUP_GUARD_MS
  ) {
    void flushTelemetryQueue();
  }
}

function configSupabaseTelemetrie(): { url: string; key: string } | null {
  try {
    const url = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim();
    const key = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
    if (!url || !key) return null;
    if (!url.startsWith('https://')) return null;
    return { url, key };
  } catch {
    return null;
  }
}

export async function flushTelemetryQueue(options?: {
  forceBypassStartupGuard?: boolean;
}): Promise<boolean> {
  if (flushEnCours) return false;
  if (!hasTelemetryConsent()) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  if (!options?.forceBypassStartupGuard && Date.now() - bootTimestamp < TELEMETRY_STARTUP_GUARD_MS) {
    return false;
  }

  const file = lireFileTelemetrie();
  if (file.length === 0) return false;

  const cfg = configSupabaseTelemetrie();
  if (!cfg) return false;

  flushEnCours = true;
  try {
    if (!clientCache) {
      const { createClient } = await import('@supabase/supabase-js');
      clientCache = createClient(cfg.url, cfg.key, {
        auth: { persistSession: false, autoRefreshToken: false },
      }) as unknown as typeof clientCache;
    }
    if (!clientCache) return false;

    const anonDeviceId = getAnonDeviceId();
    const lot = file.slice(0, MAX_TELEMETRY_QUEUE);
    const lignes = lot.map((e) => ({
      anon_device_id: anonDeviceId,
      event_type: e.event_type,
      payload: e.payload,
      app_version: e.app_version,
      created_at: e.created_at,
    }));

    const { error } = await avecDelai(clientCache.from('telemetry_events').insert(lignes));
    if (error) return false;

    // نحذف فقط العناصر المُرسَلة ونحتفظ بأي أحداث جديدة أضيفت أثناء الإرسال
    const actuelle = lireFileTelemetrie();
    sauverFileTelemetrie(actuelle.slice(lot.length));
    return true;
  } catch {
    // فشل صامت تمامًا (صفر أخطاء في الكونسول) مع حفظ الطابور للمحاولة لاحقًا
    return false;
  } finally {
    flushEnCours = false;
  }
}

/**
 * تهيئة مستمعي دورة الحياة (`online` و `visibilitychange`) وتسجيل `session_open`
 * دون أيّ طلب شبكة خلال الثواني الثلاث الأولى من الإقلاع.
 */
export function initTelemetryLifecycle(): void {
  if (cycleDeVieInitialise || typeof window === 'undefined') return;
  cycleDeVieInitialise = true;

  if (hasTelemetryConsent()) {
    const isStandalone = Boolean(
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone,
    );
    const darkMode = document.documentElement.getAttribute('data-theme') === 'dark';
    trackTelemetryEvent('session_open', {
      appVersion: APP_VERSION,
      isStandalone,
      darkMode,
    });
  }

  window.addEventListener('online', () => {
    void flushTelemetryQueue();
  });

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        void flushTelemetryQueue();
      }
    });
  }
}

/** للاختبارات فقط. */
export function _reinitialiserTelemetrieTest(): void {
  flushEnCours = false;
  cycleDeVieInitialise = false;
  clientCache = null;
}
