import { chargerErrorLog, type ErrorLogEntry } from './errorLog';
import type { CarteBanque } from './flashcardsBank';
import type { CompetenceONEC } from './errorLog';
import { UNITE_PAR_ID } from '../data/programme';

export const SRS_ERROR_PREFIX = 'err-srs:';
export const SRS_MAX_DAILY = 15;
export const SRS_MAX_INTERVAL_DAYS = 45;
export const SRS_MIN_EF = 1.3;
export const SRS_DEFAULT_EF = 2.5;
export const SRS_GOOD_QUALITY = 4;
export const SRS_PASS_QUALITY = 3;

export interface SrsCardState {
  boite: 1 | 2 | 3;
  prochaine: string;
  vues: number;
  ef?: number;
  interval?: number;
  reps?: number;
  lastReviewAt?: string;
  lastGoodAt?: string;
  goodStreak?: number;
}

export function idCarteErreur(errorId: string): string {
  return `${SRS_ERROR_PREFIX}${errorId}`;
}

export function estCarteErreur(cardId: string): boolean {
  return cardId.startsWith(SRS_ERROR_PREFIX);
}

export function errorIdDepuisCarte(cardId: string): string | null {
  return estCarteErreur(cardId) ? cardId.slice(SRS_ERROR_PREFIX.length) : null;
}

function libelleCompetence(c: CompetenceONEC): string {
  switch (c) {
    case 'consigne': return 'فهم التعليمة';
    case 'documents': return 'استغلال الوثائق';
    case 'demarche': return 'المسعى العلمي';
    case 'texte': return 'النص العلمي';
    default: return 'منهجية';
  }
}

function badgeSource(sourceType: ErrorLogEntry['sourceType']): string {
  if (sourceType === 'bac') return 'باك';
  if (sourceType === 'methodo') return 'منهجية';
  return 'وحدة';
}

function typeCarteDepuisErreur(e: ErrorLogEntry): 'rappel' | 'preuve' | 'piege' {
  if (e.competence === 'documents' || e.competence === 'demarche') return 'preuve';
  if (e.competence === 'texte') return 'piege';
  return 'rappel';
}

function tronquer(s: string, max = 120): string {
  const t = (s || '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

export function carteDepuisErreur(e: ErrorLogEntry): CarteBanque {
  const unite = UNITE_PAR_ID[e.uniteId];
  const uniteLabel = unite ? `الوحدة ${unite.numero} · ${unite.titre}` : e.uniteId;
  const promptBase = e.questionReessai?.trim() || e.titre?.trim() || e.detail?.trim() || 'خطأ مسجّل';
  const recto = `${tronquer(promptBase, 140)}`;
  const lignes: string[] = [];
  const correction = e.detail?.trim() || e.titre?.trim();
  if (correction) lignes.push(`التصحيح: ${correction}`);
  if (e.piege?.trim()) lignes.push(`الفخ: ${e.piege.trim()}`);
  lignes.push(`المصدر: ${badgeSource(e.sourceType)} · ${libelleCompetence(e.competence)} · ${uniteLabel}`);
  return {
    id: idCarteErreur(e.id),
    lessonId: unite?.lessonIds?.[0] ?? 'd1-u1-l1-expression-genique',
    uniteId: e.uniteId,
    type: typeCarteDepuisErreur(e),
    recto,
    verso: lignes.length > 0 ? lignes : ['راجع الخطأ وأعد المحاولة.'],
  };
}

export function cartesErreursOuvertes(errors: ErrorLogEntry[]): CarteBanque[] {
  const vus = new Set<string>();
  const out: CarteBanque[] = [];
  for (const e of errors) {
    if (!e || e.mastered) continue;
    const id = idCarteErreur(e.id);
    if (vus.has(id)) continue;
    vus.add(id);
    out.push(carteDepuisErreur(e));
  }
  return out;
}

export function chargerCartesErreursOuvertes(): CarteBanque[] {
  return cartesErreursOuvertes(chargerErrorLog());
}

export function fusionnerCartesAvecErreurs(bank: CarteBanque[], erreurs: CarteBanque[]): CarteBanque[] {
  const map = new Map<string, CarteBanque>();
  for (const c of erreurs) map.set(c.id, c); // priorité للأخطاء
  for (const c of bank) if (!map.has(c.id)) map.set(c.id, c);
  return [...map.values()];
}
