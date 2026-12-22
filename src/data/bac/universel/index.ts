// السجلّ الموحّد لمحرّك الباك المضادّ للغشّ — جميع المواضيع الـ 8 المنشورة (2023–2026).
import type {
  QuestionBacUniversel,
  SujetBacUniversel,
} from '../../../components/bac/ateliers/types';
import { U_2023_1 } from './u2023s1';
import { U_2023_2 } from './u2023s2';
import { U_2024_1 } from './u2024s1';
import { U_2024_2 } from './u2024s2';
import { U_2025_1 } from './u2025s1';
import { U_2025_2 } from './u2025s2';
import { U_2026_1 } from './u2026s1';
import { U_2026_2 } from './u2026s2';

export const BAC_UNIVERSEL_8: Record<string, SujetBacUniversel> = {
  '2026-1': U_2026_1,
  '2026-2': U_2026_2,
  '2025-1': U_2025_1,
  '2025-2': U_2025_2,
  '2024-1': U_2024_1,
  '2024-2': U_2024_2,
  '2023-1': U_2023_1,
  '2023-2': U_2023_2,
};

export function obtenirQuestionUniverselle(
  sujetId: string,
  exoNum: 1 | 2 | 3,
  cle: string,
): QuestionBacUniversel | undefined {
  return BAC_UNIVERSEL_8[sujetId]?.[exoNum]?.questions.find((q) => q.cle === cle);
}
