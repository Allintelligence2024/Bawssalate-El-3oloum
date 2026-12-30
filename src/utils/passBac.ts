// محرّك حقوق الوصول — النسخة المجانية (عطلة الشتاء) مقابل Pass Bac (500 دج · دفعة واحدة حتى 1 جويلية).
// تحقّق تشفيري فعلي 100% دون إنترنت مرتبط بـ «رمز الدعم» مع ساعة مضادّة للتراجع وحماية من الإغراق.

import { UNITES, type ItemChemin } from '../data/programme';
import type { Etat } from '../types';
import { aujourdhui } from './dates';
import {
  PASS_BAC_BASE_YEAR,
  formaterSaisieCodePassBac,
  getExpiryTimestampMs,
  normaliserCodePassBac16,
  normaliserCodeSupport,
  verifierCodePassBac,
  type PassBacTier,
  type VerificationFailureReason,
} from './passBacCrypto';
import { UNITES_MATH_SET, type FiliereBac } from './filiere';
import { getSupportCode } from './telemetry';

export {
  PASS_BAC_BASE_YEAR,
  PASS_BAC_CODE_LENGTH,
  PASS_BAC_MAX_SERIAL,
  PASS_BAC_MIN_SERIAL,
  formaterCodePassBac,
  formaterSaisieCodePassBac,
  getExpiryTimestampMs,
  normaliserCodePassBac16,
  normaliserCodeSupport,
  verifierCodePassBac,
  type PassBacTier,
} from './passBacCrypto';

export const CLE_PASS_BAC = 'boussole_pass_bac_v1';
export const CLE_PASS_BAC_CLOCK = 'boussole_pass_bac_clock_v1';
export const CLE_PASS_BAC_RATELIMIT = 'boussole_pass_bac_ratelimit_v1';
export const CLE_QUOTA_SESSION_3MIN = 'boussole_quota_session3min_v1';
export const CLE_QUOTA_XRAY = 'boussole_quota_xray_v1';
export const EVENEMENT_PASS_BAC = 'boussole:pass-bac-change';
export const EVENEMENT_OUVRIR_PASS_BAC = 'boussole:ouvrir-pass-bac';

export const PRIX_PASS_BAC_DA = 500;
export const SAISON_PASS_BAC = '2026-2027';
export const DATE_EXPIRATION_PASS_BAC = '2027-07-01';
export const LIBELLE_EXPIRATION_PASS_BAC_AR = '1 جويلية 2027';
export const LIMITE_XRAY_GRATUIT_JOUR = 3;
export const LIMITE_SESSION_3MIN_GRATUIT_JOUR = 1;
export const LIMITE_READINESS_GRATUIT = 1;

export const MAX_ESSAIS_PASS_BAC = 5;
export const PAUSE_ANTISPAM_MS = 30_000;

export type PassBacStatut = 'free' | 'active' | 'expired';

export type RaisonPassBac =
  | 'general'
  | 'programme'
  | 'methodologie'
  | 'xray'
  | 'sujets_bac'
  | 'simulation'
  | 'ultimes'
  | 'readiness'
  | 'textes_scientifiques'
  | 'syntheses_libres'
  | 'session_3min'
  | 'pieges_88'
  | 'mode_survie'
  | 'audios_hors_ligne';

export interface PassBacLicencePersistee {
  code: string;
  tier?: PassBacTier;
  serial: number;
  expiryYear: number;
  expiresAtMs: number;
  supportCode: string;
  activatedAt: number;
}

export interface PassBacEtat {
  actif: boolean;
  statut: PassBacStatut;
  tier?: PassBacTier;
  saison: string;
  expireLe: string;
  serial?: number;
  expiryYear?: number;
  expiresAtMs?: number;
  supportCode?: string;
  activatedAt?: number;
  activeLe?: string;
  codeMasque?: string;
  codeSauvegarde?: string;
}

export interface PassBacRateLimitEtat {
  failures: number;
  lockedUntilMs: number;
  remainingSec: number;
}

interface QuotaJour {
  date: string;
  count: number;
}

// ── ثوابت التقطيع المجاني مقابل Pass Bac (500 دج) ────────────────────────────

/** الوحدات المفتوحة بالكامل مجانًا (الفصل الأول: و1–و3) */
export const UNITES_GRATUITES_COMPLETES: ReadonlySet<string> = new Set(['u1', 'u2', 'u3']);

/** هل الوحدة مفتوحة بالكامل مجانًا؟ (و1–و3 مجانية؛ الوحدات 4–11 تتطلّب Pass Bac) */
export function estUniteGratuite(uniteId?: string): boolean {
  if (!uniteId) return false;
  return UNITES_GRATUITES_COMPLETES.has(uniteId);
}

/** الدروس المفتوحة مجانًا (و1–و3 كاملة — الوحدات 4–11 مقفلة بالكامل حتى تفعيل Pass Bac) */
export const PREMIERES_LECONS_GRATUITES: ReadonlySet<string> = new Set(
  UNITES.flatMap((u) => {
    if (UNITES_GRATUITES_COMPLETES.has(u.id)) {
      return [...(u.prerequis ?? []), ...u.lessonIds];
    }
    return [];
  }),
);

/** الورشات المجانية في «منهجية البوصلة»: التشخيص 3 د + كراس الجيب (26 فعلًا) + ورشة اكتشاف واحدة (المسطّر الذكي) */
export const VUES_METHODO_GRATUITES: ReadonlySet<string> = new Set([
  'hub',
  'accueil',
  'boussole',
  'diagnostic',
  'dictionnaire',
  'carnet',
  'surligneur',
  'corrige90s',
  'analyse60s',
]);

/** موضوع باك رسمي واحد مفتوح بالكامل مجانًا كمعاينة (دورة 2026 — موضوع 1، يغطي المجال 1 و1–و3) */
export const SUJETS_BAC_GRATUITS: ReadonlySet<string> = new Set(['2026-1']);

/** وحدات النصوص العلمية المجانية (النصّان العلميان للوحدة 1) */
export const UNITES_TEXTES_SCIENTIFIQUES_GRATUITES: ReadonlySet<string> = new Set(['u1']);

/** وحدات فخاخ البكالوريا المجانية (فخاخ الوحدة 1 فقط؛ الباقي حتى 88 فخًّا ضمن Pass Bac) */
export const UNITES_FAKH_GRATUITES: ReadonlySet<string> = new Set(['u1']);

// ── قواعد التقييم الصافية (Pure Entitlement Predicates) ──────────────────────

export function estPassBacValide(
  etat: Pick<PassBacEtat, 'actif' | 'expireLe' | 'saison'> | null | undefined,
  dateIso = aujourdhui(),
): boolean {
  if (!etat?.actif) return false;
  if (!etat.expireLe) return false;
  // الصلاحية تنتهي تلقائيًا في 1 جويلية 00:00 (dateIso < expireLe أو <= للنسخ السابقة 06-30)
  return dateIso <= etat.expireLe && dateIso < DATE_EXPIRATION_PASS_BAC;
}

/** 1. الوحدات (Programme): و1–و3 كاملات مجانًا؛ و4–و11 تتطلّب Pass Bac */
export function estLeconGratuite(lessonId: string): boolean {
  return PREMIERES_LECONS_GRATUITES.has(lessonId);
}

export function estJalonGratuit(uniteId: string): boolean {
  return UNITES_GRATUITES_COMPLETES.has(uniteId);
}

/** قواعد الوصول المركزية المضادة للتبديل (Anti-Switch) */

/** هل يملك التلميذ Pass Bac صالحًا للشعبة الحالية؟ */
export function aPassPourFiliere(
  passEtat: Pick<PassBacEtat, 'actif' | 'tier'> | null | undefined,
  filiere: FiliereBac,
): boolean {
  if (!passEtat?.actif) return false;
  const tier: PassBacTier = passEtat.tier === 'math' ? 'math' : 'sciences';
  if (tier === 'sciences') return true;
  return filiere === 'math';
}

/** هل الوحدة مفتوحة فعليًا وفقًا لمستوى Pass Bac الموقّع تشفيريًا؟ */
export function estUniteDebloquee(
  unitId: string,
  passEtat: Pick<PassBacEtat, 'actif' | 'tier'> | null | undefined,
): boolean {
  if (UNITES_GRATUITES_COMPLETES.has(unitId)) return true;
  if (!passEtat?.actif) return false;
  const tier: PassBacTier = passEtat.tier === 'math' ? 'math' : 'sciences';
  if (tier === 'sciences') return true;
  // كود رياضيات (300 دج) يفتح وحدة المناعة (u4) فقط — و5 ← و11 مقفلة دائمًا
  return unitId === 'u4';
}

/** هل تمرين البكالوريا مفتوح وفقًا لمستوى Pass Bac الموقّع تشفيريًا؟ */
export function estExerciceBacDebloque(
  sujetId: string,
  exoUnitIds: readonly string[],
  passEtat: Pick<PassBacEtat, 'actif' | 'tier'> | null | undefined,
): boolean {
  if (SUJETS_GRATUITS_CHECK(sujetId)) return true;
  if (!passEtat?.actif) return false;
  const tier: PassBacTier = passEtat.tier === 'math' ? 'math' : 'sciences';
  if (tier === 'sciences') return true;
  if (!exoUnitIds || exoUnitIds.length === 0) return false;
  return exoUnitIds.every((uid) => UNITES_MATH_SET.has(uid));
}

function SUJETS_GRATUITS_CHECK(sujetId: string): boolean {
  return SUJETS_BAC_GRATUITS.has(sujetId);
}

/** هل مسموح بالوصول إلى أداة/صوت/فرض غدًا لهذه الوحدة؟ */
export function estUniteAutoriseeParTier(
  unitId: string,
  passEtat: Pick<PassBacEtat, 'actif' | 'tier'> | null | undefined,
): boolean {
  if (!passEtat?.actif) return UNITES_GRATUITES_COMPLETES.has(unitId);
  const tier: PassBacTier = passEtat.tier === 'math' ? 'math' : 'sciences';
  if (tier === 'sciences') return true;
  return UNITES_MATH_SET.has(unitId);
}

export function peutOuvrirItemProgramme(
  item: ItemChemin,
  passActif: boolean,
  passEtat?: Pick<PassBacEtat, 'actif' | 'tier'> | null,
): boolean {
  if (passEtat) {
    const unitId = item.type === 'jalon' ? item.uniteId : UNITES.find((u) => u.lessonIds.includes(item.id) || (u.prerequis ?? []).includes(item.id))?.id;
    if (unitId) return estUniteDebloquee(unitId, passEtat);
  }
  if (passActif) return true;
  if (item.type === 'jalon') return estJalonGratuit(item.uniteId);
  return estLeconGratuite(item.id);
}

/** 2. منهجية البوصلة: التشخيص + كراس الجيب (26 فعلًا) + ورشة اكتشاف واحدة (surligneur) */
export function estVueMethodoGratuite(vue: string): boolean {
  return VUES_METHODO_GRATUITES.has(vue);
}

export function peutOuvrirVueMethodo(vue: string, passActif: boolean): boolean {
  return passActif || estVueMethodoGratuite(vue);
}

export function peutUtiliserXRay(usagesAujourdhui: number, passActif: boolean): boolean {
  return passActif || usagesAujourdhui < LIMITE_XRAY_GRATUIT_JOUR;
}

/** 3. مواضيع البكالوريا: موضوع رسمي واحد (2026-1) مجانًا كاملًا كمعاينة؛ باقي المواضيع الرسمية + التدريبية + المحاكاة 4سا30 + Ultimes بـ Pass Bac */
export function estSujetBacGratuit(sujetId: string): boolean {
  return SUJETS_BAC_GRATUITS.has(sujetId);
}

export function peutOuvrirSujetBac(sujetId: string, passActif: boolean): boolean {
  return passActif || estSujetBacGratuit(sujetId);
}

export function peutLancerSimulation4h30(passActif: boolean): boolean {
  return passActif;
}

export function peutOuvrirExercicesUltimes(passActif: boolean): boolean {
  return passActif;
}

/** 4. الاختبارات والتحرير: اختبار جاهزية واحد /20 + نصّان علميان (الوحدة 1)؛ التركيب الحرّ بـ Pass Bac */
export function peutFaireTestReadiness(etat: Pick<Etat, 'examensReadiness'>, passActif: boolean): boolean {
  if (passActif) return true;
  return (etat.examensReadiness?.length ?? 0) < LIMITE_READINESS_GRATUIT;
}

export function estTexteScientifiqueGratuit(uniteId: string): boolean {
  return UNITES_TEXTES_SCIENTIFIQUES_GRATUITES.has(uniteId);
}

export function peutOuvrirTexteScientifique(uniteId: string, passActif: boolean): boolean {
  return passActif || estTexteScientifiqueGratuit(uniteId);
}

export function peutOuvrirSynthesesLibres(passActif: boolean): boolean {
  return passActif;
}

/** 5. العادة والطوارئ: جلسة 3 د واحدة/اليوم + فخاخ الوحدة 1؛ الباقي (88 فخًّا + فرض غدًا + الصوتيات الكاملة) بـ Pass Bac */
export function peutLancerSession3Min(sessionsAujourdhui: number, passActif: boolean): boolean {
  return passActif || sessionsAujourdhui < LIMITE_SESSION_3MIN_GRATUIT_JOUR;
}

export function estPiegeFakhGratuit(uniteId: string): boolean {
  return UNITES_FAKH_GRATUITES.has(uniteId);
}

export function peutOuvrirPiegesUnite(uniteId: string, passActif: boolean): boolean {
  return passActif || estPiegeFakhGratuit(uniteId);
}

export function peutOuvrirModeSurvie(passActif: boolean): boolean {
  return passActif;
}

export function peutTelechargerAudiosHorsLigne(passActif: boolean): boolean {
  return passActif;
}

export function estAudioUniteGratuit(uniteId?: string): boolean {
  if (!uniteId) return true;
  return UNITES_GRATUITES_COMPLETES.has(uniteId);
}

// ── تنسيق وإخفاء رمز التفعيل (16 حرفًا XXXX-XXXX-XXXX-XXXX) ──────────────────

export function normaliserCodePassBac(brut: string): string {
  return formaterSaisieCodePassBac(brut);
}

export function masquerCodePassBac(codeFormate: string): string {
  const clean = normaliserCodePassBac16(codeFormate);
  if (!clean) return '••••-••••-••••-••••';
  return `${clean.slice(0, 4)}-••••-••••-${clean.slice(12, 16)}`;
}

export function messageErreurVerification(
  reason: VerificationFailureReason,
  expiryYear?: number,
): string {
  switch (reason) {
    case 'format':
      return 'رمز التفعيل يتكوّن من 16 حرفًا ورقمًا (مثل XXXX-XXXX-XXXX-XXXX).';
    case 'expired': {
      const annee = expiryYear ?? PASS_BAC_BASE_YEAR;
      return `انتهت صلاحية رمز دورة ${annee} في 1 جويلية ${annee}.`;
    }
    case 'unconfigured':
      return 'تعذّر التحقّق من الرمز في هذه النسخة التجريبية.';
    case 'unsupported_mode':
    case 'invalid':
    default:
      return 'الرمز غير صحيح أو لا يطابق رمز الدعم الخاص بهذا الهاتف.';
  }
}

// ── ساعة مضادّة لتراجع الوقت (maxSeenAt) ─────────────────────────────────────

export function lireMaxSeenAt(): number {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem(CLE_PASS_BAC_CLOCK);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function mettreAJourMaxSeenAt(nowMs = Date.now()): number {
  const prev = lireMaxSeenAt();
  const safeNow = Number.isFinite(nowMs) && nowMs > 0 ? Math.floor(nowMs) : prev;
  const maxSeen = Math.max(prev, safeNow);
  try {
    if (typeof localStorage !== 'undefined' && maxSeen > prev) {
      localStorage.setItem(CLE_PASS_BAC_CLOCK, String(maxSeen));
    }
  } catch {
    // تجاهل
  }
  return maxSeen;
}

// ── حماية محلية من التخمين المتكرّر (5 إخفاقات ← انتظار 30 ثانية) ────────────

export function lireEtatRateLimit(nowMs = Date.now()): PassBacRateLimitEtat {
  const defaut: PassBacRateLimitEtat = { failures: 0, lockedUntilMs: 0, remainingSec: 0 };
  try {
    if (typeof localStorage === 'undefined') return defaut;
    const raw = localStorage.getItem(CLE_PASS_BAC_RATELIMIT);
    if (!raw) return defaut;
    const parsed = JSON.parse(raw) as Partial<{ failures: number; lockedUntilMs: number }>;
    const failures = typeof parsed?.failures === 'number' && parsed.failures >= 0 ? Math.floor(parsed.failures) : 0;
    const lockedUntilMs =
      typeof parsed?.lockedUntilMs === 'number' && parsed.lockedUntilMs > 0 ? Math.floor(parsed.lockedUntilMs) : 0;
    const remainingMs = Math.max(0, lockedUntilMs - nowMs);
    return {
      failures,
      lockedUntilMs,
      remainingSec: remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0,
    };
  } catch {
    return defaut;
  }
}

export function enregistrerEchecRateLimit(nowMs = Date.now()): PassBacRateLimitEtat {
  const prev = lireEtatRateLimit(nowMs);
  const failures = prev.failures + 1;
  const lockedUntilMs = failures >= MAX_ESSAIS_PASS_BAC ? nowMs + PAUSE_ANTISPAM_MS : prev.lockedUntilMs;
  const nextFailures = failures >= MAX_ESSAIS_PASS_BAC ? 0 : failures;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        CLE_PASS_BAC_RATELIMIT,
        JSON.stringify({ failures: nextFailures, lockedUntilMs }),
      );
    }
  } catch {
    // تجاهل
  }
  const remainingMs = Math.max(0, lockedUntilMs - nowMs);
  return {
    failures: nextFailures,
    lockedUntilMs,
    remainingSec: remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0,
  };
}

export function reinitialiserRateLimit(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CLE_PASS_BAC_RATELIMIT);
    }
  } catch {
    // تجاهل
  }
}

// ── التخزين المحلّي والتحقّق الفعلي عند كل قراءة ───────────────────────────────

function emettreChangementPassBac(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENEMENT_PASS_BAC));
  }
}

function etatGratuit(): PassBacEtat {
  return {
    actif: false,
    statut: 'free',
    saison: SAISON_PASS_BAC,
    expireLe: DATE_EXPIRATION_PASS_BAC,
  };
}

function dateIsoDepuisTimestamp(ms: number): string {
  try {
    return new Date(ms).toISOString().slice(0, 10);
  } catch {
    return aujourdhui();
  }
}

export interface ChargerPassBacOptions {
  nowMs?: number;
  supportCodeOverride?: string;
  secretOverride?: string | null;
}

export function chargerPassBac(options?: ChargerPassBacOptions): PassBacEtat {
  const nowMs = options?.nowMs ?? Date.now();
  const maxSeenAt = mettreAJourMaxSeenAt(nowMs);
  try {
    if (typeof localStorage === 'undefined') return etatGratuit();
    const brut = localStorage.getItem(CLE_PASS_BAC);
    if (!brut) return etatGratuit();
    const parsed = JSON.parse(brut) as Partial<PassBacLicencePersistee & { codeSauvegarde?: string }>;
    if (!parsed || typeof parsed !== 'object') return etatGratuit();
    const code = typeof parsed.code === 'string'
      ? parsed.code
      : typeof parsed.codeSauvegarde === 'string'
        ? parsed.codeSauvegarde
        : '';
    if (!code) return etatGratuit();

    const supportCode = options?.supportCodeOverride ?? getSupportCode();
    const verif = verifierCodePassBac({
      code,
      supportCode,
      nowMs,
      highWaterMarkMs: maxSeenAt,
      secretOverride: options?.secretOverride,
    });

    if (verif.ok) {
      return {
        actif: true,
        statut: 'active',
        tier: verif.tier,
        saison: `${verif.expiryYear - 1}-${verif.expiryYear}`,
        expireLe: `${verif.expiryYear}-07-01`,
        serial: verif.serial,
        expiryYear: verif.expiryYear,
        expiresAtMs: verif.expiresAtMs,
        supportCode: normaliserCodeSupport(supportCode),
        activatedAt: typeof parsed.activatedAt === 'number' ? parsed.activatedAt : undefined,
        activeLe: typeof parsed.activatedAt === 'number' ? dateIsoDepuisTimestamp(parsed.activatedAt) : undefined,
        codeMasque: masquerCodePassBac(verif.formattedCode),
        codeSauvegarde: verif.formattedCode,
      };
    }

    if (verif.reason === 'expired') {
      const annee = verif.expiryYear ?? PASS_BAC_BASE_YEAR;
      return {
        actif: false,
        statut: 'expired',
        saison: `${annee - 1}-${annee}`,
        expireLe: `${annee}-07-01`,
        expiryYear: annee,
        expiresAtMs: verif.expiresAtMs ?? getExpiryTimestampMs(annee),
      };
    }

    return etatGratuit();
  } catch {
    return etatGratuit();
  }
}

export function estPassBacActif(options?: ChargerPassBacOptions): boolean {
  return chargerPassBac(options).actif;
}

export function getPassBacStatut(options?: ChargerPassBacOptions): PassBacStatut {
  return chargerPassBac(options).statut;
}

export type ActiverPassBacResult =
  | { ok: true; etat: PassBacEtat }
  | {
      ok: false;
      reason: VerificationFailureReason | 'rate_limited' | 'storage';
      erreur: string;
      expiryYear?: number;
      remainingSec?: number;
    };

export function activerPassBacParCode(
  codeBrut: string,
  options?: ChargerPassBacOptions,
): ActiverPassBacResult {
  const nowMs = options?.nowMs ?? Date.now();
  const maxSeenAt = mettreAJourMaxSeenAt(nowMs);

  const rl = lireEtatRateLimit(nowMs);
  if (rl.remainingSec > 0) {
    return {
      ok: false,
      reason: 'rate_limited',
      remainingSec: rl.remainingSec,
      erreur: `محاولات كثيرة — انتظر ${rl.remainingSec} ثا`,
    };
  }

  const supportCode = options?.supportCodeOverride ?? getSupportCode();
  const verif = verifierCodePassBac({
    code: codeBrut,
    supportCode,
    nowMs,
    highWaterMarkMs: maxSeenAt,
    secretOverride: options?.secretOverride,
  });

  if (!verif.ok) {
    const nextRl = enregistrerEchecRateLimit(nowMs);
    if (nextRl.remainingSec > 0) {
      return {
        ok: false,
        reason: 'rate_limited',
        remainingSec: nextRl.remainingSec,
        erreur: `محاولات كثيرة — انتظر ${nextRl.remainingSec} ثا`,
      };
    }
    return {
      ok: false,
      reason: verif.reason,
      expiryYear: verif.expiryYear,
      erreur: messageErreurVerification(verif.reason, verif.expiryYear),
    };
  }

  // منع خفض الاشتراك: لا نرجع أبدًا من باقة العلوم (500 دج) إلى باقة الرياضيات (300 دج).
  const actuel = chargerPassBac(options);
  if (actuel.actif && (actuel.tier ?? 'sciences') === 'sciences' && verif.tier === 'math') {
    reinitialiserRateLimit();
    return { ok: true, etat: actuel };
  }

  const licence: PassBacLicencePersistee = {
    code: verif.formattedCode,
    tier: verif.tier,
    serial: verif.serial,
    expiryYear: verif.expiryYear,
    expiresAtMs: verif.expiresAtMs,
    supportCode: normaliserCodeSupport(supportCode),
    activatedAt: nowMs,
  };

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CLE_PASS_BAC, JSON.stringify(licence));
    }
  } catch {
    return {
      ok: false,
      reason: 'storage',
      erreur: 'تعذّر حفظ التفعيل على المتصفّح — تحقّق من مساحة التخزين.',
    };
  }

  reinitialiserRateLimit();

  const etat: PassBacEtat = {
    actif: true,
    statut: 'active',
    tier: verif.tier,
    saison: `${verif.expiryYear - 1}-${verif.expiryYear}`,
    expireLe: `${verif.expiryYear}-07-01`,
    serial: verif.serial,
    expiryYear: verif.expiryYear,
    expiresAtMs: verif.expiresAtMs,
    supportCode: licence.supportCode,
    activatedAt: nowMs,
    activeLe: dateIsoDepuisTimestamp(nowMs),
    codeMasque: masquerCodePassBac(verif.formattedCode),
    codeSauvegarde: verif.formattedCode,
  };
  emettreChangementPassBac();
  return { ok: true, etat };
}

export function desactiverPassBac(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CLE_PASS_BAC);
    }
  } catch {
    // تجاهل
  }
  emettreChangementPassBac();
}

function lireQuotaJour(cle: string, dateIso = aujourdhui()): number {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const brut = localStorage.getItem(cle);
    if (!brut) return 0;
    const parsed = JSON.parse(brut) as Partial<QuotaJour>;
    if (parsed?.date !== dateIso) return 0;
    return typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0;
  } catch {
    return 0;
  }
}

function incrementerQuotaJour(cle: string, dateIso = aujourdhui()): number {
  const suivant = lireQuotaJour(cle, dateIso) + 1;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(cle, JSON.stringify({ date: dateIso, count: suivant }));
    }
  } catch {
    // تجاهل
  }
  return suivant;
}

export function usagesSession3MinAujourdhui(dateIso = aujourdhui()): number {
  return lireQuotaJour(CLE_QUOTA_SESSION_3MIN, dateIso);
}

export function enregistrerSession3MinAujourdhui(dateIso = aujourdhui()): number {
  return incrementerQuotaJour(CLE_QUOTA_SESSION_3MIN, dateIso);
}

export function usagesXRayAujourdhui(dateIso = aujourdhui()): number {
  return lireQuotaJour(CLE_QUOTA_XRAY, dateIso);
}

export function enregistrerUsageXRayAujourdhui(dateIso = aujourdhui()): number {
  return incrementerQuotaJour(CLE_QUOTA_XRAY, dateIso);
}

export interface ContextePassBac {
  raison: RaisonPassBac;
  uniteId?: string;
  uniteTitre?: string;
}

export type DemandePassBac = RaisonPassBac | ContextePassBac;

export function normaliserDemandePassBac(demande?: DemandePassBac | null): ContextePassBac {
  if (!demande) return { raison: 'general' };
  if (typeof demande === 'string') return { raison: demande };
  return {
    raison: demande.raison ?? 'general',
    uniteId: demande.uniteId,
    uniteTitre: demande.uniteTitre,
  };
}

export function abonnerPassBac(cb: (etat: PassBacEtat) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb(chargerPassBac());
  window.addEventListener(EVENEMENT_PASS_BAC, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(EVENEMENT_PASS_BAC, handler);
    window.removeEventListener('storage', handler);
  };
}

export function demanderPassBac(demande: DemandePassBac = 'general'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<ContextePassBac>(EVENEMENT_OUVRIR_PASS_BAC, {
        detail: normaliserDemandePassBac(demande),
      }),
    );
  }
}

export function abonnerDemandePassBac(cb: (contexte: ContextePassBac) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<DemandePassBac | ContextePassBac>;
    cb(normaliserDemandePassBac(custom.detail ?? 'general'));
  };
  window.addEventListener(EVENEMENT_OUVRIR_PASS_BAC, handler);
  return () => window.removeEventListener(EVENEMENT_OUVRIR_PASS_BAC, handler);
}
