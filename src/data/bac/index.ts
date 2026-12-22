// مصدر الحقيقة الكامل لمواضيع البكالوريا (المنشورة + الأرشيف 2013–2022 للاختبارات والتوسّع V2).
// لواجهة V1 الخفيفة دون الأرشيف، استورد مباشرة من `./publies`.
import {
  ANNEES_STRUCTUREES,
  SUJETS_OFFICIELS,
  type SujetOfficiel,
} from '../sujetsOfficiels';
import {
  ANNEES_PUBLIEES,
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  arrondirQuartPoint,
  calculerBilanEpisodesSujet,
  calculerNoteEpisode,
  calculerResumeEpisodesGlobal as calculerResumeEpisodesPourListe,
  cleEpisodeBac,
} from './publies';
import type { ScoreEpisodeBac } from './types';

export * from './types';
export {
  ANNEES_PUBLIEES,
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  arrondirQuartPoint,
  calculerBilanEpisodesSujet,
  calculerNoteEpisode,
  cleEpisodeBac,
};

/** أرشيف البكالوريات القديمة (2013–2022) مفصول عن القائمة الرئيسية المنشورة */
export const SUJETS_ARCHIVES: readonly SujetOfficiel[] = SUJETS_OFFICIELS.filter(
  (s) => s.annee < 2023,
);

/** كامل المواضيع المهيكلة المتاحة في التطبيق */
export const SUJETS_TOUS: readonly SujetOfficiel[] = SUJETS_OFFICIELS;

export const NOMBRE_SUJETS_ARCHIVES = SUJETS_ARCHIVES.length;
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

export function calculerResumeEpisodesGlobal(scores: Record<string, ScoreEpisodeBac>) {
  return calculerResumeEpisodesPourListe(scores, SUJETS_TOUS);
}
