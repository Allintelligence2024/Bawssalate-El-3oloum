// Synchronisation légère des élèves (invités + comptes connectés) & soft-gate d'essai.
// 100 % offline-first : ne charge @supabase/supabase-js qu'à la demande,
// ne bloque jamais l'UI et n'émet aucune erreur console si hors-ligne ou non configuré.

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Etat } from '../types';
import { WILAYA_PAR_CODE } from '../data/wilayas';
import { EVENT_SRS_UPDATED, loadErrorSrs } from './errorSrs';
import { getAnonDeviceId } from './telemetry';
import { xpDe } from './xp';

export type SvtBand = '<10' | '10-12' | '12-15' | '15+';
export type AuthProviderKind = 'email' | 'google' | 'facebook' | 'offline_local';

export interface StudentProfile {
  userId?: string;
  deviceRef: string;
  username: string;
  wilayaCode: number;
  wilayaName: string;
  birthDate: string; // YYYY-MM-DD
  usualSvtNote: number | null;
  usualSvtBand: SvtBand;
  authProvider: AuthProviderKind;
  updatedAt: string;
  synced: boolean;
}

export interface StudentProfileInput {
  username: string;
  wilayaCode: number;
  birthDate: string;
  usualSvtNote?: number | null;
  usualSvtBand?: SvtBand | null;
  authProvider?: AuthProviderKind;
  userId?: string;
}

export interface StudentAnswerEntry {
  id: string;
  kind: 'exercise' | 'bac' | 'flashcard' | 'lesson' | 'drill';
  scorePct?: number;
  correct?: boolean;
  unitId?: string;
  at: string;
}

export interface CompactMistakeEntry {
  id: string;
  source: string;
  unitId?: string;
  titleAr: string;
  box: 1 | 2 | 3;
  lastFailedAt: number;
}

export interface StudentProgressSummary {
  xp: number;
  streak: number;
  completedLessons: number;
  activeUnits: number;
  updatedAt: string;
}

export interface StudentActivityPayload {
  deviceRef: string;
  answers: StudentAnswerEntry[];
  mistakes: CompactMistakeEntry[];
  progress: StudentProgressSummary;
}

export interface SyncFlushResult {
  status: 'synced_user' | 'synced_guest' | 'queued_offline' | 'unconfigured' | 'error';
  merged?: boolean;
}

export const KEY_STUDENT_PROFILE = 'boussole_student_profile_v1';
export const KEY_STUDENT_ANSWERS = 'boussole_student_answers_v1';
export const KEY_STUDENT_SYNC_QUEUE = 'boussole_student_sync_queue_v1';
export const KEY_SOFT_GATE_STATE = 'boussole_soft_gate_v1';
export const EVENT_STUDENT_PROFILE_UPDATED = 'boussole:student-profile-updated';

export const SOFT_GATE_FREE_ACTIONS = 2;
export const STUDENT_SYNC_DEBOUNCE_MS = 10_000;
export const STUDENT_ACTIVITY_MAX_BYTES = 131_072; // 128 KB strict cap
const MAX_ANSWERS_STORED = 120;
const MAX_MISTAKES_SYNCED = 80;
const SYNC_TIMEOUT_MS = 8_000;

export const SVT_BAND_OPTIONS: ReadonlyArray<{
  value: SvtBand;
  label: string;
  defaultNote: number;
}> = [
  { value: '<10', label: 'أقل من 10', defaultNote: 8.5 },
  { value: '10-12', label: '10–12', defaultNote: 11 },
  { value: '12-15', label: '12–15', defaultNote: 13.5 },
  { value: '15+', label: '15+', defaultNote: 16.5 },
];

export const BAC_BIRTH_YEARS: readonly number[] = [
  2008, 2009, 2007, 2010, 2006, 2011, 2005,
  ...Array.from({ length: 15 }, (_, i) => 2004 - i),
];

export function bandFromNote(note: number): SvtBand {
  if (note < 10) return '<10';
  if (note < 12) return '10-12';
  if (note < 15) return '12-15';
  return '15+';
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function isOnline(): boolean {
  try {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  } catch {
    return true;
  }
}

function withTimeout<T>(promise: Promise<T>, ms = SYNC_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('student-sync-timeout')), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

// ── Configuration Supabase & Flags OAuth ────────────────────────────────────

function getEnv(key: string): string {
  try {
    const val = (import.meta.env as Record<string, unknown> | undefined)?.[key];
    return typeof val === 'string' ? val.trim() : '';
  } catch {
    return '';
  }
}

export function getSupabaseEnvConfig(): { url: string; key: string } | null {
  const url = getEnv('VITE_SUPABASE_URL');
  const key = getEnv('VITE_SUPABASE_ANON_KEY');
  if (!url || !key || !url.startsWith('https://')) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnvConfig() !== null;
}

export function isGoogleAuthEnabled(): boolean {
  return isSupabaseConfigured() && getEnv('VITE_AUTH_GOOGLE_ENABLED').toLowerCase() === 'true';
}

export function isFacebookAuthEnabled(): boolean {
  return isSupabaseConfigured() && getEnv('VITE_AUTH_FACEBOOK_ENABLED').toLowerCase() === 'true';
}

export function getDeviceRef(): string {
  return getAnonDeviceId();
}

export function isCapacitorNative(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    return typeof cap?.isNativePlatform === 'function' ? cap.isNativePlatform() : false;
  } catch {
    return false;
  }
}

export function getOAuthRedirectUrl(): string {
  if (isCapacitorNative()) {
    return 'com.boussole.sciences://auth/callback';
  }
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return '';
}

// ── Client Supabase lazy (Auth + DB) ────────────────────────────────────────

type StudentSyncSupabaseClient = Pick<SupabaseClient, 'auth' | 'from' | 'rpc'>;

let clientCache: StudentSyncSupabaseClient | null = null;
let testClientOverride: StudentSyncSupabaseClient | null = null;
let flushInFlight = false;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let lifecycleInitialized = false;
let cachedProgressSummary: StudentProgressSummary | null = null;

async function getSupabaseClient(): Promise<StudentSyncSupabaseClient | null> {
  if (testClientOverride) return testClientOverride;
  const cfg = getSupabaseEnvConfig();
  if (!cfg) return null;
  if (clientCache) return clientCache;
  try {
    const { createClient } = await withTimeout(import('@supabase/supabase-js'));
    clientCache = createClient(cfg.url, cfg.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'boussole-student-auth-v1',
      },
    });
    return clientCache;
  } catch {
    return null;
  }
}

// ── Validation & Persistance du profil élève ────────────────────────────────

export interface ProfileValidationResult {
  valid: boolean;
  error?: string;
  normalized?: StudentProfile;
}

export function validateStudentProfile(input: StudentProfileInput): ProfileValidationResult {
  const username = (input.username ?? '').trim().replace(/\s+/g, ' ');
  if (username.length < 2 || username.length > 64) {
    return { valid: false, error: 'أدخل اسم مستخدم واضح (حرفين على الأقل).' };
  }

  const wilayaCode = Number(input.wilayaCode);
  const codeStr = Number.isInteger(wilayaCode) ? String(wilayaCode).padStart(2, '0') : '';
  const wilaya = WILAYA_PAR_CODE[codeStr];
  if (!Number.isInteger(wilayaCode) || wilayaCode < 1 || wilayaCode > 58 || !wilaya) {
    return { valid: false, error: 'اختر ولايتك من القائمة (01 إلى 58).' };
  }

  const birthDate = (input.birthDate ?? '').trim();
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!dateMatch) {
    return { valid: false, error: 'أدخل تاريخ ميلاد صحيح.' };
  }
  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1980 ||
    year > 2015 ||
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return { valid: false, error: 'تاريخ الميلاد غير صالح.' };
  }

  let usualSvtNote: number | null = null;
  if (input.usualSvtNote !== undefined && input.usualSvtNote !== null && !Number.isNaN(input.usualSvtNote)) {
    const n = Number(input.usualSvtNote);
    if (!Number.isFinite(n) || n < 0 || n > 20) {
      return { valid: false, error: 'المعدّل في العلوم يجب أن يكون بين 0 و 20.' };
    }
    usualSvtNote = Math.round(n * 100) / 100;
  }

  const validBands: SvtBand[] = ['<10', '10-12', '12-15', '15+'];
  let usualSvtBand: SvtBand;
  if (input.usualSvtBand && validBands.includes(input.usualSvtBand)) {
    usualSvtBand = input.usualSvtBand;
  } else if (usualSvtNote !== null) {
    usualSvtBand = bandFromNote(usualSvtNote);
  } else {
    return { valid: false, error: 'اختر معدّلك المعتاد في العلوم.' };
  }

  const authProvider: AuthProviderKind = input.authProvider ?? 'offline_local';
  return {
    valid: true,
    normalized: {
      userId: input.userId,
      deviceRef: getDeviceRef(),
      username,
      wilayaCode,
      wilayaName: wilaya.nom,
      birthDate,
      usualSvtNote,
      usualSvtBand,
      authProvider,
      updatedAt: new Date().toISOString(),
      synced: false,
    },
  };
}

export function loadStudentProfile(): StudentProfile | null {
  const st = getStorage();
  if (!st) return null;
  try {
    const raw = st.getItem(KEY_STUDENT_PROFILE);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<StudentProfile>;
    if (
      !p ||
      typeof p.username !== 'string' ||
      typeof p.wilayaCode !== 'number' ||
      typeof p.wilayaName !== 'string' ||
      typeof p.birthDate !== 'string' ||
      typeof p.usualSvtBand !== 'string'
    ) {
      return null;
    }
    return {
      userId: typeof p.userId === 'string' && p.userId ? p.userId : undefined,
      deviceRef: typeof p.deviceRef === 'string' && p.deviceRef ? p.deviceRef : getDeviceRef(),
      username: p.username,
      wilayaCode: p.wilayaCode,
      wilayaName: p.wilayaName,
      birthDate: p.birthDate,
      usualSvtNote: typeof p.usualSvtNote === 'number' ? p.usualSvtNote : null,
      usualSvtBand: p.usualSvtBand as SvtBand,
      authProvider: (p.authProvider as AuthProviderKind) ?? 'offline_local',
      updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : new Date().toISOString(),
      synced: Boolean(p.synced),
    };
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  const st = getStorage();
  if (st) {
    try {
      st.setItem(KEY_STUDENT_PROFILE, JSON.stringify(profile));
    } catch {
      // storage full
    }
  }
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_STUDENT_PROFILE_UPDATED, { detail: profile }));
    }
  } catch {
    // non-browser env
  }
}

export function isStudentProfileComplete(): boolean {
  const p = loadStudentProfile();
  return Boolean(p && p.username.trim().length >= 2 && p.wilayaCode >= 1 && p.wilayaCode <= 58 && p.birthDate);
}

// ── Soft-gate d'essai (2 actions libres, déclenchement à la 3e) ─────────────

interface SoftGateState {
  actions: number;
  dismissed: boolean;
}

function readSoftGateState(): SoftGateState {
  const st = getStorage();
  if (!st) return { actions: 0, dismissed: false };
  try {
    const raw = st.getItem(KEY_SOFT_GATE_STATE);
    if (!raw) return { actions: 0, dismissed: false };
    const parsed = JSON.parse(raw) as Partial<SoftGateState>;
    return {
      actions: typeof parsed.actions === 'number' && Number.isFinite(parsed.actions) ? Math.max(0, Math.floor(parsed.actions)) : 0,
      dismissed: Boolean(parsed.dismissed),
    };
  } catch {
    return { actions: 0, dismissed: false };
  }
}

function writeSoftGateState(next: SoftGateState): void {
  const st = getStorage();
  if (!st) return;
  try {
    st.setItem(KEY_SOFT_GATE_STATE, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function getTrialActionsCount(): number {
  return readSoftGateState().actions;
}

export function shouldTriggerSoftGate(): boolean {
  if (isStudentProfileComplete()) return false;
  return readSoftGateState().actions >= SOFT_GATE_FREE_ACTIONS;
}

/**
 * Enregistre une action d'apprentissage réelle.
 * - Les 2 premières actions passent librement (shouldOpenGate: false).
 * - À partir de la 3e action, si le profil élève n'est pas complété, ouvre le soft-gate.
 */
export function registerLearningAction(): { shouldOpenGate: boolean; count: number } {
  if (isStudentProfileComplete()) {
    return { shouldOpenGate: false, count: readSoftGateState().actions };
  }
  const current = readSoftGateState();
  const nextCount = current.actions + 1;
  if (nextCount > SOFT_GATE_FREE_ACTIONS) {
    // On garde le compteur pour le suivi mais on signale l'ouverture du modal
    writeSoftGateState({ ...current, actions: nextCount });
    return { shouldOpenGate: true, count: nextCount };
  }
  writeSoftGateState({ ...current, actions: nextCount });
  return { shouldOpenGate: false, count: nextCount };
}

// ── File locale des réponses & construction du payload compact (<= 128 KB) ─

export function loadStudentAnswers(): StudentAnswerEntry[] {
  const st = getStorage();
  if (!st) return [];
  try {
    const raw = st.getItem(KEY_STUDENT_ANSWERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudentAnswerEntry[]).slice(-MAX_ANSWERS_STORED) : [];
  } catch {
    return [];
  }
}

export function recordStudentAnswer(entry: Omit<StudentAnswerEntry, 'at'> & { at?: string }): void {
  const st = getStorage();
  const next: StudentAnswerEntry = {
    ...entry,
    at: entry.at ?? new Date().toISOString(),
  };
  if (st) {
    try {
      const current = loadStudentAnswers();
      current.push(next);
      st.setItem(KEY_STUDENT_ANSWERS, JSON.stringify(current.slice(-MAX_ANSWERS_STORED)));
    } catch {
      // ignore
    }
  }
  queueActivitySync();
}

export function summarizeProgressFromEtat(etat: Etat): StudentProgressSummary {
  const entries = Object.values(etat.progression ?? {});
  const completedLessons = entries.filter((p) => p.statut === 'terminee').length;
  const activeUnits = new Set(
    Object.keys(etat.progression ?? {}).map((id) => id.split('-')[0] || id),
  ).size;
  const streak = new Set(etat.journal ?? []).size;
  return {
    xp: xpDe(etat),
    streak,
    completedLessons,
    activeUnits,
    updatedAt: new Date().toISOString(),
  };
}

function byteLength(value: unknown): number {
  const str = JSON.stringify(value);
  try {
    return new TextEncoder().encode(str).byteLength;
  } catch {
    return str.length;
  }
}

export function buildActivityPayload(etat?: Etat): StudentActivityPayload {
  const deviceRef = getDeviceRef();
  if (etat) {
    cachedProgressSummary = summarizeProgressFromEtat(etat);
  }
  const progress: StudentProgressSummary = cachedProgressSummary ?? {
    xp: 0,
    streak: 0,
    completedLessons: 0,
    activeUnits: 0,
    updatedAt: new Date().toISOString(),
  };

  let answers = loadStudentAnswers().slice(-MAX_ANSWERS_STORED);
  let mistakes: CompactMistakeEntry[] = loadErrorSrs()
    .slice(-MAX_MISTAKES_SYNCED)
    .map((m) => ({
      id: m.id,
      source: m.source,
      unitId: m.unitId,
      titleAr: m.titleAr.slice(0, 80),
      box: m.box,
      lastFailedAt: m.lastFailedAt,
    }));

  // Garantie stricte <= 128 KB avant tout envoi réseau
  while (
    byteLength(answers) + byteLength(mistakes) + byteLength(progress) > STUDENT_ACTIVITY_MAX_BYTES &&
    (answers.length > 0 || mistakes.length > 0)
  ) {
    if (answers.length >= mistakes.length && answers.length > 0) {
      answers = answers.slice(Math.ceil(answers.length / 4));
    } else if (mistakes.length > 0) {
      mistakes = mistakes.slice(Math.ceil(mistakes.length / 4));
    }
  }

  return { deviceRef, answers, mistakes, progress };
}

interface SyncQueueMeta {
  dirty: boolean;
  updatedAt: string;
}

function setQueueDirty(dirty: boolean): void {
  const st = getStorage();
  if (!st) return;
  try {
    if (!dirty) {
      st.removeItem(KEY_STUDENT_SYNC_QUEUE);
    } else {
      const meta: SyncQueueMeta = { dirty: true, updatedAt: new Date().toISOString() };
      st.setItem(KEY_STUDENT_SYNC_QUEUE, JSON.stringify(meta));
    }
  } catch {
    // ignore
  }
}

export function hasPendingActivitySync(): boolean {
  const st = getStorage();
  if (!st) return false;
  try {
    const raw = st.getItem(KEY_STUDENT_SYNC_QUEUE);
    if (!raw) return false;
    const meta = JSON.parse(raw) as Partial<SyncQueueMeta>;
    return meta.dirty === true;
  } catch {
    return false;
  }
}

// ── Auth OAuth & Email ──────────────────────────────────────────────────────

export interface AuthSessionInfo {
  userId: string;
  email?: string;
  fullName?: string;
  provider: AuthProviderKind;
}

function extractSessionInfo(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
}): AuthSessionInfo {
  const rawProvider = String(user.app_metadata?.provider ?? 'email').toLowerCase();
  const provider: AuthProviderKind =
    rawProvider === 'google' ? 'google' : rawProvider === 'facebook' ? 'facebook' : 'email';
  const metaName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name) ||
    '';
  return {
    userId: user.id,
    email: user.email,
    fullName: metaName.trim() || undefined,
    provider,
  };
}

export async function startOAuthLogin(
  provider: 'google' | 'facebook',
): Promise<{ ok: boolean; error?: string }> {
  if (!isOnline()) {
    return { ok: false, error: 'أنت دون إنترنت حاليًّا — سجّل معلوماتك محليًّا الآن.' };
  }
  const sb = await getSupabaseClient();
  if (!sb) {
    return { ok: false, error: 'خدمة الحسابات السحابية غير مفعّلة حاليًّا.' };
  }
  try {
    const { error } = await sb.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: getOAuthRedirectUrl(),
      },
    });
    if (error) {
      return { ok: false, error: 'تعذّر فتح تسجيل الدخول حاليًّا — جرّب الطريقة العادية.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'تعذّر الاتصال بخدمة الدخول — يمكنك المتابعة محليًّا.' };
  }
}

export async function signInOrUpWithEmail(
  mode: 'signin' | 'signup',
  email: string,
  password: string,
): Promise<{ ok: boolean; session?: AuthSessionInfo; error?: string }> {
  if (!isOnline()) {
    return { ok: false, error: 'أنت دون إنترنت حاليًّا.' };
  }
  const sb = await getSupabaseClient();
  if (!sb) {
    return { ok: false, error: 'خدمة الحسابات السحابية غير مفعّلة.' };
  }
  try {
    const cleanEmail = email.trim().toLowerCase();
    const res =
      mode === 'signup'
        ? await withTimeout(sb.auth.signUp({ email: cleanEmail, password }))
        : await withTimeout(sb.auth.signInWithPassword({ email: cleanEmail, password }));
    if (res.error || !res.data.user) {
      return { ok: false, error: res.error?.message || 'تعذّر تسجيل الدخول بالبريد.' };
    }
    return { ok: true, session: extractSessionInfo(res.data.user) };
  } catch {
    return { ok: false, error: 'تعذّر الاتصال بالخادم — حاول مجددًا.' };
  }
}

export async function restoreAuthSessionAfterRedirect(): Promise<AuthSessionInfo | null> {
  if (!isSupabaseConfigured() && !testClientOverride) return null;
  if (!isOnline()) return null;
  const sb = await getSupabaseClient();
  if (!sb) return null;
  try {
    const { data, error } = await withTimeout(sb.auth.getSession());
    if (error || !data?.session?.user) return null;
    return extractSessionInfo(data.session.user);
  } catch {
    return null;
  }
}

// ── Synchronisation (invité + connecté) et fusion device_ref -> user_id ─────

export function queueActivitySync(etat?: Etat): void {
  if (etat) {
    cachedProgressSummary = summarizeProgressFromEtat(etat);
  }
  setQueueDirty(true);

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void flushStudentSync();
  }, STUDENT_SYNC_DEBOUNCE_MS);
  if (typeof (debounceTimer as unknown as { unref?: () => void }).unref === 'function') {
    (debounceTimer as unknown as { unref: () => void }).unref();
  }
}

async function upsertProfileRemote(
  sb: StudentSyncSupabaseClient,
  profile: StudentProfile,
): Promise<boolean> {
  if (!profile.userId) return false;
  try {
    const { error } = await withTimeout(
      sb.from('student_profiles').upsert(
        {
          user_id: profile.userId,
          device_ref: profile.deviceRef,
          username: profile.username,
          wilaya_code: profile.wilayaCode,
          wilaya_name: profile.wilayaName,
          birth_date: profile.birthDate,
          usual_svt_note: profile.usualSvtNote,
          usual_svt_band: profile.usualSvtBand,
          auth_provider: profile.authProvider,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      ) as unknown as Promise<{ error: unknown }>,
    );
    if (error) return false;
    saveStudentProfile({ ...profile, synced: true });
    return true;
  } catch {
    return false;
  }
}

export async function flushStudentSync(options?: {
  force?: boolean;
  etat?: Etat;
}): Promise<SyncFlushResult> {
  if (options?.etat) {
    cachedProgressSummary = summarizeProgressFromEtat(options.etat);
  }
  if (!isSupabaseConfigured() && !testClientOverride) {
    return { status: 'unconfigured' };
  }
  if (!isOnline()) {
    setQueueDirty(true);
    return { status: 'queued_offline' };
  }
  if (flushInFlight && !options?.force) {
    return { status: 'queued_offline' };
  }

  flushInFlight = true;
  try {
    const sb = await getSupabaseClient();
    if (!sb) return { status: 'unconfigured' };

    const payload = buildActivityPayload();
    const profile = loadStudentProfile();

    // Déterminer si l'élève a une session authentifiée active
    let userId: string | null = profile?.userId ?? null;
    try {
      const sessRes = await withTimeout(sb.auth.getSession());
      if (sessRes?.data?.session?.user?.id) {
        userId = sessRes.data.session.user.id;
      }
    } catch {
      // garder userId local si getSession échoue
    }

    if (userId) {
      let merged = false;
      try {
        await withTimeout(
          sb.rpc('claim_device_activity', { p_device_ref: payload.deviceRef }) as unknown as Promise<{
            error: unknown;
          }>,
        );
        merged = true;
      } catch {
        // non bloquant si RPC indispo
      }

      const { error } = await withTimeout(
        sb.from('student_activity_sync').upsert(
          {
            device_ref: payload.deviceRef,
            user_id: userId,
            answers_json: payload.answers,
            mistakes_json: payload.mistakes,
            progress_summary: payload.progress,
            synced_at: new Date().toISOString(),
          },
          { onConflict: 'device_ref' },
        ) as unknown as Promise<{ error: unknown }>,
      );

      if (error) {
        setQueueDirty(true);
        return { status: 'error' };
      }

      if (profile && (!profile.synced || profile.userId !== userId)) {
        await upsertProfileRemote(sb, { ...profile, userId });
      }

      setQueueDirty(false);
      return { status: 'synced_user', merged };
    }

    // Invité anonyme : passage obligatoire par la RPC sécurisée (limite 128 KB)
    const { error } = await withTimeout(
      sb.rpc('sync_guest_activity', {
        p_device_ref: payload.deviceRef,
        p_answers: payload.answers,
        p_mistakes: payload.mistakes,
        p_progress: payload.progress,
      }) as unknown as Promise<{ error: unknown }>,
    );

    if (error) {
      setQueueDirty(true);
      return { status: 'error' };
    }

    setQueueDirty(false);
    return { status: 'synced_guest' };
  } catch {
    setQueueDirty(true);
    return { status: 'error' };
  } finally {
    flushInFlight = false;
  }
}

/**
 * Fusionne explicitement l'activité locale (`device_ref`) vers le compte connecté (`user_id`)
 * et synchronise le profil dès que possible.
 */
export async function mergeDeviceToUser(
  userId: string,
  authProvider?: AuthProviderKind,
): Promise<SyncFlushResult> {
  const existing = loadStudentProfile();
  if (existing) {
    saveStudentProfile({
      ...existing,
      userId,
      authProvider: authProvider ?? existing.authProvider,
      synced: false,
      updatedAt: new Date().toISOString(),
    });
  }
  setQueueDirty(true);
  return flushStudentSync({ force: true });
}

export function initStudentSyncLifecycle(): () => void {
  if (lifecycleInitialized || typeof window === 'undefined') return () => {};
  lifecycleInitialized = true;

  const onOnline = () => {
    if (hasPendingActivitySync() || (loadStudentProfile() && !loadStudentProfile()?.synced)) {
      void flushStudentSync();
    }
  };
  const onSrsUpdated = () => {
    queueActivitySync();
  };

  window.addEventListener('online', onOnline);
  window.addEventListener(EVENT_SRS_UPDATED, onSrsUpdated);

  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener(EVENT_SRS_UPDATED, onSrsUpdated);
    lifecycleInitialized = false;
  };
}

/** Réservé aux tests unitaires Vitest. */
export function _setStudentSyncClientForTest(client: StudentSyncSupabaseClient | null): void {
  testClientOverride = client;
}

/** Réservé aux tests unitaires Vitest. */
export function _resetStudentSyncForTest(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  flushInFlight = false;
  lifecycleInitialized = false;
  cachedProgressSummary = null;
  testClientOverride = null;
  clientCache = null;
}
