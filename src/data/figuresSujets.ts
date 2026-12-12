// سجلّ وثائق البكالوريا الكامل (المنشورة 2023–2026 + الأرشيف 2013–2022 للاختبارات).
// لواجهة V1 الخفيفة دون الأرشيف، استورد مباشرة من `./figuresSujetsPublies`.
import { FIGURES_SUJETS_PUBLIES, type Figure } from './figuresSujetsPublies';
import { FIGURES_SUJETS_2019_2023 } from './figuresSujetsRecents';
import { FIGURES_SUJETS_ARCHIVES } from './figuresSujetsArchives';

export type { Figure, SerieFigure, TypeFigure } from './figuresSujetsPublies';

export const FIGURES_SUJETS: Record<string, Figure[]> = {
  ...FIGURES_SUJETS_PUBLIES,
  ...FIGURES_SUJETS_2019_2023,
  ...FIGURES_SUJETS_ARCHIVES,
};

export function figuresDe(sujetId: string): Figure[] {
  return FIGURES_SUJETS[sujetId] ?? [];
}

export function aDesFigures(sujetId: string): boolean {
  return (FIGURES_SUJETS[sujetId]?.length ?? 0) > 0;
}

export const SUJETS_AVEC_FIGURES: string[] = Object.keys(FIGURES_SUJETS);
