// دوالّ تصفية وثائق البكالوريا حسب التمرين أو الجزء النشط دون استيراد الأرشيف الكامل.
import type { Figure } from '../data/figuresSujetsPublies';

export function figuresPourExercice(figures: Figure[], numeroExercice: number): Figure[] {
  const motif = `-e${numeroExercice}-`;
  return figures.filter((f) => f.cle.includes(motif));
}

export function figuresPourPartie(
  figures: Figure[],
  numeroExercice: number,
  indexPartie: number,
): Figure[] {
  const exFigs = figuresPourExercice(figures, numeroExercice);
  if (exFigs.length === 0) return [];
  const aDesTagsPartie = exFigs.some((f) => typeof f.partie === 'number');
  if (!aDesTagsPartie) return exFigs;
  const filtrees = exFigs.filter((f) => f.partie === undefined || f.partie === indexPartie);
  return filtrees.length > 0 ? filtrees : exFigs;
}
