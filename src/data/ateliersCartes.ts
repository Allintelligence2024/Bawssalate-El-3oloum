// بيانات ورشات الخرائط الذهنية التفاعلية — 30 ورشة كاملة تغطّي جميع المجالات والوحدات الـ 11
// (آليات علمية أساسية + حالات تطبيقية متقدّمة).
// كل ورشة تتبع نفس البنية الموحّدة في 3 مراحل سريعة (~3 دقائق):
// 1) ابنِ الخريطة (نقرة واحدة + سؤال موجّه + تلميح المستكشف دون إعادة خلط عقابية)
// 2) اربط السبب بالنتيجة (3 روابط سريعة)
// 3) تثبيت سريع (سؤالان نشطان) ← فتح البطاقة البصرية الكاملة + ملخّص صوتي بصوت المستكشف.

import { ATELIERS_D1A } from './ateliersCartesD1A';
import { ATELIERS_D1B } from './ateliersCartesD1B';
import { ATELIERS_D2D3 } from './ateliersCartesD2D3';
import type { AtelierCarteSpec } from './ateliersCartesTypes';

export type {
  AtelierCarteSpec,
  CategorieAtelier,
  DomaineAtelierId,
  LienCauseEffet,
  NoeudCarte,
  QuestionVerifCarte,
  ThemeSvgAtelier,
} from './ateliersCartesTypes';

export type AtelierCarteId = string;

export const LISTE_ATELIERS_CARTES: AtelierCarteSpec[] = [
  ...ATELIERS_D1A,
  ...ATELIERS_D1B,
  ...ATELIERS_D2D3,
];

export const ATELIERS_CARTES: Record<string, AtelierCarteSpec> = Object.fromEntries(
  LISTE_ATELIERS_CARTES.map((spec) => [spec.id, spec]),
);

export function atelierCarteParId(id: string): AtelierCarteSpec | undefined {
  return ATELIERS_CARTES[id];
}
