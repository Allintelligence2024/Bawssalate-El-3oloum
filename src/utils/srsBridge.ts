import type { Etat } from '../types';
import { ajouterJours, aujourdhui, differenceJours } from './dates';
import { estUniteDansFiliere, type FiliereBac } from './filiere';
import { mettreAJourSrsFlashcard, type Qualite, SRS_FLASHCARD_EF_INIT, SRS_FLASHCARD_EF_MIN } from './srs';
import { cartesErreursOuvertes, errorIdDepuisCarte, estCarteErreur, fusionnerCartesAvecErreurs, SRS_MAX_DAILY } from './errorToSrs';
import { toutesLesCartesBanque, type CarteBanque } from './flashcardsBank';
import { marquerReussiteErreurPure, type ErrorLogEntry } from './errorLog';

export interface EtatCarteSrs {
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

export interface ContexteSessionSrs {
  etat: Etat;
  errorLog: ErrorLogEntry[];
  uniteActuelle?: string;
  filiere?: FiliereBac;
  jour?: string;
  limite?: number;
}

function etatCarte(etat: Etat, id: string): EtatCarteSrs | undefined {
  return etat.flashcards?.[id] as EtatCarteSrs | undefined;
}

function estDue(e: EtatCarteSrs | undefined, jour: string): boolean {
  if (!e?.prochaine) return true;
  return differenceJours(jour, e.prochaine) <= 0;
}

function ratioRetard(e: EtatCarteSrs | undefined, jour: string): number {
  if (!e?.prochaine) return 999;
  const joursOverdue = Math.max(0, differenceJours(jour, e.prochaine) * -1);
  const interval = Math.max(1, Number(e.interval ?? (e.boite === 3 ? 7 : e.boite === 2 ? 3 : 1)));
  return joursOverdue / interval;
}

function prioriteCarte(c: CarteBanque, ctx: Required<Pick<ContexteSessionSrs, 'etat' | 'jour'>> & { uniteActuelle?: string }): number {
  const st = etatCarte(ctx.etat, c.id);
  const fromError = estCarteErreur(c.id);
  const due = estDue(st, ctx.jour);
  if (fromError && due) return 4000 + ratioRetard(st, ctx.jour);
  if (due) return 2000 + ratioRetard(st, ctx.jour);
  if (fromError) return 1000 + ratioRetard(st, ctx.jour);
  if (ctx.uniteActuelle && c.uniteId === ctx.uniteActuelle) return 500;
  return 0;
}

export function construireSessionSrs(ctx: ContexteSessionSrs): { session: CarteBanque[]; dues: number; erreursDues: number } {
  const jour = ctx.jour ?? aujourdhui();
  const limite = Math.max(1, Math.min(ctx.limite ?? SRS_MAX_DAILY, SRS_MAX_DAILY));
  const erreurs = cartesErreursOuvertes(ctx.errorLog);
  const toutesBrutes = fusionnerCartesAvecErreurs(toutesLesCartesBanque(), erreurs);
  const toutes = ctx.filiere
    ? toutesBrutes.filter((c) => estUniteDansFiliere(c.uniteId, ctx.filiere!))
    : toutesBrutes;
  const uniques = new Map<string, CarteBanque>();
  for (const c of toutes) if (!uniques.has(c.id)) uniques.set(c.id, c);
  const ord = [...uniques.values()].sort((a, b) => {
    const pa = prioriteCarte(a, { etat: ctx.etat, jour, uniteActuelle: ctx.uniteActuelle });
    const pb = prioriteCarte(b, { etat: ctx.etat, jour, uniteActuelle: ctx.uniteActuelle });
    if (pb !== pa) return pb - pa;
    const aa = estCarteErreur(a.id) ? 1 : 0;
    const bb = estCarteErreur(b.id) ? 1 : 0;
    if (bb !== aa) return bb - aa;
    return a.id.localeCompare(b.id);
  });
  const session = ord.slice(0, limite);
  const dues = session.filter((c) => estDue(etatCarte(ctx.etat, c.id), jour)).length;
  const erreursDues = session.filter((c) => estCarteErreur(c.id) && estDue(etatCarte(ctx.etat, c.id), jour)).length;
  return { session, dues, erreursDues };
}

export function appliquerRevueSrs(
  prev: EtatCarteSrs | undefined,
  qualite: Qualite,
  jour = aujourdhui(),
): EtatCarteSrs {
  const base: EtatCarteSrs = {
    boite: prev?.boite ?? 1,
    prochaine: prev?.prochaine ?? jour,
    vues: prev?.vues ?? 0,
    ef: Math.max(SRS_FLASHCARD_EF_MIN, prev?.ef ?? SRS_FLASHCARD_EF_INIT),
    interval: Math.max(0, prev?.interval ?? 0),
    reps: Math.max(0, prev?.reps ?? 0),
    lastReviewAt: prev?.lastReviewAt,
    lastGoodAt: prev?.lastGoodAt,
    goodStreak: Math.max(0, prev?.goodStreak ?? 0),
  };

  const sm2 = mettreAJourSrsFlashcard({
    repetitions: base.reps ?? 0,
    intervalle: base.interval ?? 0,
    facilite: base.ef ?? SRS_FLASHCARD_EF_INIT,
    prochaineRevision: base.prochaine,
  }, qualite, jour);

  const good = qualite >= 4;
  const lastGoodAtMs = base.lastGoodAt ? Date.parse(base.lastGoodAt) : NaN;
  const nowMs = Date.parse(`${jour}T00:00:00Z`);
  const spaced = Number.isFinite(lastGoodAtMs) && Number.isFinite(nowMs) ? (nowMs - lastGoodAtMs) >= 24 * 60 * 60 * 1000 : false;
  const goodStreak = good ? ((spaced || base.goodStreak === 0) ? (base.goodStreak ?? 0) + 1 : Math.max(1, base.goodStreak ?? 1)) : 0;
  // If reviewed same day as previous good recall, keep streak but don't double-count it as "spaced"; second spaced good happens when >=24h apart.
  const goodStreakSpaced = good
    ? (base.lastGoodAt === jour ? (base.goodStreak ?? 1) : (spaced ? (base.goodStreak ?? 0) + 1 : 1))
    : 0;

  return {
    boite: (sm2.repetitions <= 0 ? 1 : sm2.repetitions === 1 ? 1 : sm2.repetitions === 2 ? 2 : 3) as 1 | 2 | 3,
    prochaine: sm2.prochaineRevision ?? ajouterJours(jour, 1),
    vues: (base.vues ?? 0) + 1,
    ef: sm2.facilite,
    interval: sm2.intervalle,
    reps: sm2.repetitions,
    lastReviewAt: jour,
    lastGoodAt: good ? jour : base.lastGoodAt,
    goodStreak: goodStreakSpaced,
  };
}

export function doitCloreErreurApresRevue(next: EtatCarteSrs, qualite: Qualite): boolean {
  return qualite >= 4 && (next.goodStreak ?? 0) >= 2;
}

export function appliquerClotureErreurSrs(
  log: ErrorLogEntry[],
  cardId: string,
  nextState: EtatCarteSrs,
  qualite: Qualite,
  nowMs = Date.now(),
): ErrorLogEntry[] {
  const errorId = errorIdDepuisCarte(cardId);
  if (!errorId) return log;
  if (!doitCloreErreurApresRevue(nextState, qualite)) return log;
  return marquerReussiteErreurPure(log, errorId, { immediat: true, nowMs });
}
