// محرّك حقوق الوصول — النسخة المجانية (عطلة الشتاء) مقابل Pass Bac (500 دج · دفعة واحدة حتى جوان).
// ملف خفيف وصافي بلا تبعيات ثقيلة للحفاظ على ميزانية الحزمة الأوّلية (coquille <= 2.25 Mio).

import { UNITES, type ItemChemin } from '../data/programme';
import type { Etat } from '../types';
import { aujourdhui } from './dates';

export const CLE_PASS_BAC = 'boussole_pass_bac_v1';
export const CLE_QUOTA_SESSION_3MIN = 'boussole_quota_session3min_v1';
export const CLE_QUOTA_XRAY = 'boussole_quota_xray_v1';
export const EVENEMENT_PASS_BAC = 'boussole:pass-bac-change';
export const EVENEMENT_OUVRIR_PASS_BAC = 'boussole:ouvrir-pass-bac';

export const PRIX_PASS_BAC_DA = 500;
export const SAISON_PASS_BAC = '2026-2027';
export const DATE_EXPIRATION_PASS_BAC = '2027-06-30';
export const LIMITE_XRAY_GRATUIT_JOUR = 3;
export const LIMITE_SESSION_3MIN_GRATUIT_JOUR = 1;
export const LIMITE_READINESS_GRATUIT = 1;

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

export interface PassBacEtat {
  actif: boolean;
  saison: string;
  expireLe: string;
  activeLe?: string;
  codeMasque?: string;
  codeSauvegarde?: string;
}

interface QuotaJour {
  date: string;
  count: number;
}

// ── ثوابت التقطيع المجاني مقابل Pass Bac (500 دج) ────────────────────────────

/** الوحدات المفتوحة بالكامل مجانًا (استدراك الفصل الأول: عطلة الشتاء) */
export const UNITES_GRATUITES_COMPLETES: ReadonlySet<string> = new Set(['u1', 'u2']);

/** أول درس من كل وحدة في الوحدات 3 إلى 11 مفتوح مجانًا كمعاينة فعلية */
export const PREMIERES_LECONS_GRATUITES: ReadonlySet<string> = new Set(
  UNITES.flatMap((u) => {
    if (UNITES_GRATUITES_COMPLETES.has(u.id)) {
      return [...(u.prerequis ?? []), ...u.lessonIds];
    }
    const premierCours = u.lessonIds[0];
    const premierPrerequis = u.prerequis?.[0];
    return [premierPrerequis, premierCours].filter((id): id is string => Boolean(id));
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

/** موضوعا البكالوريا الرسميان المفتوحان بالكامل مجانًا */
export const SUJETS_BAC_GRATUITS: ReadonlySet<string> = new Set(['2026-1', '2026-2']);

/** وحدات النصوص العلمية المجانية (النصّان العلميان للوحدة 1) */
export const UNITES_TEXTES_SCIENTIFIQUES_GRATUITES: ReadonlySet<string> = new Set(['u1']);

/** وحدات فخاخ البكالوريا المجانية (فخاخ الوحدة 1 فقط؛ الباقي حتى 88 فخًّا ضمن Pass Bac) */
export const UNITES_FAKH_GRATUITES: ReadonlySet<string> = new Set(['u1']);

// ── قواعد التقييم الصافية (Pure Entitlement Predicates) ──────────────────────

export function estPassBacValide(etat: PassBacEtat | null | undefined, dateIso = aujourdhui()): boolean {
  if (!etat?.actif) return false;
  if (!etat.expireLe) return false;
  const expireLe = bornerExpireLe(etat.expireLe);
  return dateIso <= expireLe;
}

/** 1. الوحدات (Programme): u1 و u2 كاملتان + الدرس الأول من كل وحدة u3..u11 */
export function estLeconGratuite(lessonId: string): boolean {
  return PREMIERES_LECONS_GRATUITES.has(lessonId);
}

export function estJalonGratuit(uniteId: string): boolean {
  return UNITES_GRATUITES_COMPLETES.has(uniteId);
}

export function peutOuvrirItemProgramme(item: ItemChemin, passActif: boolean): boolean {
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

/** 3. مواضيع البكالوريا: موضوعان رسميان (2026-1 و 2026-2) مجانًا؛ الباقي + المحاكاة 4سا30 + Ultimes بـ Pass Bac */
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

// ── التحقق من كود التفعيل (تنسيق آمن BSL26-XXXX-XXXX مع رقم تحقّق حتمي) ──────

const ALPHABET_CODE = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function normaliserCodePassBac(brut: string): string {
  const propre = brut
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 13);
  if (propre.length <= 5) return propre;
  if (propre.length <= 9) return `${propre.slice(0, 5)}-${propre.slice(5)}`;
  return `${propre.slice(0, 5)}-${propre.slice(5, 9)}-${propre.slice(9, 13)}`;
}

export function calculerChecksumCode(corps6: string): string {
  let acc1 = 17;
  let acc2 = 31;
  const src = `BSL26${corps6}`;
  for (let i = 0; i < src.length; i++) {
    const c = src.charCodeAt(i);
    acc1 = (acc1 * 33 + c + i * 7) % 1024;
    acc2 = (acc2 * 19 + c * (i + 3)) % 1024;
  }
  const c1 = ALPHABET_CODE[acc1 % ALPHABET_CODE.length];
  const c2 = ALPHABET_CODE[acc2 % ALPHABET_CODE.length];
  return `${c1}${c2}`;
}

export function validerCodePassBac(brut: string): {
  valide: boolean;
  normalise: string;
  erreur?: string;
} {
  const normalise = normaliserCodePassBac(brut.trim());
  const match = /^BSL26-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})$/.exec(
    normalise,
  );
  if (!match) {
    return {
      valide: false,
      normalise,
      erreur: 'صيغة الكود غير صحيحة. يجب أن يكون بالشكل: BSL26-XXXX-XXXX',
    };
  }
  const bloc1 = match[1];
  const bloc2 = match[2];
  const corps6 = `${bloc1}${bloc2.slice(0, 2)}`;
  const checksumRecu = bloc2.slice(2, 4);
  const checksumAttendu = calculerChecksumCode(corps6);
  if (checksumRecu !== checksumAttendu) {
    return {
      valide: false,
      normalise,
      erreur: 'كود التفعيل غير مطابق — تأكّد من الحروف والأرقام في رسالة التفعيل.',
    };
  }
  return { valide: true, normalise };
}

export function masquerCodePassBac(codeNormalise: string): string {
  if (codeNormalise.length < 10) return 'BSL26-••••-••••';
  return `${codeNormalise.slice(0, 6)}••••-${codeNormalise.slice(-4)}`;
}

// ── التخزين المحلّي والعدّادات اليومية ────────────────────────────────────────

function emettreChangementPassBac(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENEMENT_PASS_BAC));
  }
}

function bornerExpireLe(expireLe: string): string {
  // Ne jamais faire confiance à une date d'expiration au-delà de la saison officielle.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expireLe)) return DATE_EXPIRATION_PASS_BAC;
  return expireLe > DATE_EXPIRATION_PASS_BAC ? DATE_EXPIRATION_PASS_BAC : expireLe;
}

export function chargerPassBac(dateIso = aujourdhui()): PassBacEtat {
  const defaut: PassBacEtat = {
    actif: false,
    saison: SAISON_PASS_BAC,
    expireLe: DATE_EXPIRATION_PASS_BAC,
  };
  try {
    if (typeof localStorage === 'undefined') return defaut;
    const brut = localStorage.getItem(CLE_PASS_BAC);
    if (!brut) return defaut;
    const parsed = JSON.parse(brut) as Partial<PassBacEtat>;
    if (!parsed || typeof parsed !== 'object') return defaut;
    const expireLe = bornerExpireLe(typeof parsed.expireLe === 'string' ? parsed.expireLe : DATE_EXPIRATION_PASS_BAC);
    const actif = Boolean(parsed.actif) && dateIso <= expireLe;
    return {
      actif,
      saison: typeof parsed.saison === 'string' ? parsed.saison : SAISON_PASS_BAC,
      expireLe,
      activeLe: typeof parsed.activeLe === 'string' ? parsed.activeLe : undefined,
      codeMasque: typeof parsed.codeMasque === 'string' ? parsed.codeMasque : undefined,
      codeSauvegarde: typeof parsed.codeSauvegarde === 'string' ? parsed.codeSauvegarde : undefined,
    };
  } catch {
    return defaut;
  }
}

export function estPassBacActif(dateIso = aujourdhui()): boolean {
  return estPassBacValide(chargerPassBac(dateIso), dateIso);
}

export function activerPassBacParCode(
  codeBrut: string,
  dateIso = aujourdhui(),
): { ok: true; etat: PassBacEtat } | { ok: false; erreur: string } {
  const verif = validerCodePassBac(codeBrut);
  if (!verif.valide) {
    return { ok: false, erreur: verif.erreur ?? 'كود غير صالح' };
  }
  const etat: PassBacEtat = {
    actif: true,
    saison: SAISON_PASS_BAC,
    expireLe: DATE_EXPIRATION_PASS_BAC,
    activeLe: dateIso,
    codeMasque: masquerCodePassBac(verif.normalise),
    codeSauvegarde: verif.normalise,
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CLE_PASS_BAC, JSON.stringify(etat));
    }
  } catch {
    return { ok: false, erreur: 'تعذّر حفظ التفعيل على المتصفّح — تحقّق من مساحة التخزين.' };
  }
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

export function demanderPassBac(raison: RaisonPassBac = 'general'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<RaisonPassBac>(EVENEMENT_OUVRIR_PASS_BAC, { detail: raison }));
  }
}

export function abonnerDemandePassBac(cb: (raison: RaisonPassBac) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<RaisonPassBac>;
    cb(custom.detail ?? 'general');
  };
  window.addEventListener(EVENEMENT_OUVRIR_PASS_BAC, handler);
  return () => window.removeEventListener(EVENEMENT_OUVRIR_PASS_BAC, handler);
}
