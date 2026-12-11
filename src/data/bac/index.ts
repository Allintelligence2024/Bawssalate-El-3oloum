// مصدر الحقيقة الوحيد لمواضيع البكالوريا الرسمية في بوصلة العلوم:
// - SUJETS_PUBLIES: المواضيع الرسمية الـ 8 المنشورة والمدقّقة (2023–2026، الأحدث أولًا).
// - SUJETS_ARCHIVES: أرشيف الدورات السابقة (2013–2022) معزول بوضوح.
// - دوالّ حساب نقط الحلقات (ت1 /5 · ت2 /7 · ت3 /8) والتجميع على /20.

import {
  ANNEES_STRUCTUREES,
  SUJETS_OFFICIELS,
  SUJETS_RECENTS_2023_2026,
  type SujetOfficiel,
} from '../sujetsOfficiels';
import type { BilanEpisodesSujet, ScoreEpisodeBac } from './types';

export * from './types';

/** المواضيع الرسمية المنشورة للواجهة الرئيسية (دورة 2023–2026، 8 مواضيع كاملة، الأحدث أولًا) */
export const SUJETS_PUBLIES: readonly SujetOfficiel[] = SUJETS_RECENTS_2023_2026;

/** أرشيف البكالوريات القديمة (2013–2022) مفصول عن القائمة الرئيسية المنشورة */
export const SUJETS_ARCHIVES: readonly SujetOfficiel[] = SUJETS_OFFICIELS.filter(
  (s) => s.annee < 2023,
);

/** كامل المواضيع المهيكلة المتاحة في التطبيق */
export const SUJETS_TOUS: readonly SujetOfficiel[] = SUJETS_OFFICIELS;

export const NOMBRE_SUJETS_PUBLIES = SUJETS_PUBLIES.length;
export const NOMBRE_SUJETS_ARCHIVES = SUJETS_ARCHIVES.length;
export const ANNEES_PUBLIEES = [...new Set(SUJETS_PUBLIES.map((s) => s.annee))].sort(
  (a, b) => b - a,
);
export const ANNEES_TOUTES = ANNEES_STRUCTUREES;

export function getSujetParId(id: string): SujetOfficiel | undefined {
  return SUJETS_TOUS.find((s) => s.id === id);
}

export function getSujetsParAnnee(annee: number): SujetOfficiel[] {
  return SUJETS_TOUS.filter((s) => s.annee === annee);
}

export function getSujetsParUnite(uniteId: string): SujetOfficiel[] {
  return SUJETS_PUBLIES.filter((s) =>
    s.exercices.some((ex) => ex.unites.includes(uniteId)),
  );
}

/** يقرّب أي نقطة إلى أقرب ربع نقطة (0.25 ن) كما في سلّم الديوان الوطني للامتحانات. */
export function arrondirQuartPoint(valeur: number): number {
  return Math.round(valeur * 4) / 4;
}

/** يحسب نقطة حلقة تمرين (ت1 /5 أو ت2 /7 أو ت3 /8) بدقّة 0.25 ن من مؤشّرات التصحيح المؤشّرة. */
export function calculerNoteEpisode(
  coches: number,
  totalIndicateurs: number,
  bareme: number,
): number {
  if (totalIndicateurs <= 0 || coches <= 0 || bareme <= 0) return 0;
  const ratio = Math.min(1, Math.max(0, coches / totalIndicateurs));
  return Math.min(bareme, Math.max(0, arrondirQuartPoint(ratio * bareme)));
}

export function cleEpisodeBac(sujetId: string, exercice: 1 | 2 | 3): string {
  return `${sujetId}:e${exercice}`;
}

/** يحسب التجميع الحيّ لحلقات موضوع واحد (ت1 + ت2 + ت3) على /20. */
export function calculerBilanEpisodesSujet(
  sujet: Pick<SujetOfficiel, 'id' | 'exercices'>,
  scores: Record<string, ScoreEpisodeBac>,
): BilanEpisodesSujet {
  const ex1 = scores[cleEpisodeBac(sujet.id, 1)] ?? null;
  const ex2 = scores[cleEpisodeBac(sujet.id, 2)] ?? null;
  const ex3 = scores[cleEpisodeBac(sujet.id, 3)] ?? null;
  const actifs = [ex1, ex2, ex3].filter((e): e is ScoreEpisodeBac => e !== null && e.coches > 0);
  const totalBareme = sujet.exercices.reduce((acc, ex) => acc + ex.bareme, 0) || 20;
  const totalNote = Math.min(
    totalBareme,
    arrondirQuartPoint(actifs.reduce((acc, e) => acc + e.note, 0)),
  );
  return {
    sujetId: sujet.id,
    ex1: ex1 && ex1.coches > 0 ? ex1 : null,
    ex2: ex2 && ex2.coches > 0 ? ex2 : null,
    ex3: ex3 && ex3.coches > 0 ? ex3 : null,
    episodesFaits: actifs.length,
    totalNote,
    totalBareme,
  };
}

/** ملخّص شامل للحلقات المنجزة عبر جميع المواضيع المنشورة لعرضه في «مستواي» و«الباك والمنهجية». */
export function calculerResumeEpisodesGlobal(
  scores: Record<string, ScoreEpisodeBac>,
): {
  episodesFaits: number;
  sujetsEntames: number;
  sujetsComplets: number;
  meilleureNote20: number | null;
} {
  let episodesFaits = 0;
  let sujetsEntames = 0;
  let sujetsComplets = 0;
  let meilleureNote20: number | null = null;

  for (const sujet of SUJETS_TOUS) {
    const bilan = calculerBilanEpisodesSujet(sujet, scores);
    if (bilan.episodesFaits > 0) {
      episodesFaits += bilan.episodesFaits;
      sujetsEntames += 1;
      if (bilan.episodesFaits === 3) sujetsComplets += 1;
      if (meilleureNote20 === null || bilan.totalNote > meilleureNote20) {
        meilleureNote20 = bilan.totalNote;
      }
    }
  }

  return { episodesFaits, sujetsEntames, sujetsComplets, meilleureNote20 };
}
