// src/data/methodologie/syntheseDefis.ts
// تحدّيات Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (100 تحدٍّ: u1 10 + u2 10 + u3 10 + u4 12 + u5 12 + u6 10 + u7 9 + u8 6 + u9 8 + u10 6 + u11 7).
// كلّ تحدٍّ مطابق حرفيًا للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../components/methodologie/syntheseEngine';
import { SYNTHESE_U1_DEFIS } from './synthese/u1';
import { SYNTHESE_U2_DEFIS } from './synthese/u2';
import { SYNTHESE_U3_DEFIS } from './synthese/u3';
import { SYNTHESE_U4_DEFIS } from './synthese/u4';
import { SYNTHESE_U5_DEFIS } from './synthese/u5';
import { SYNTHESE_U6_DEFIS } from './synthese/u6';
import { SYNTHESE_U7_DEFIS } from './synthese/u7';
import { SYNTHESE_U8_DEFIS } from './synthese/u8';
import { SYNTHESE_U9_DEFIS } from './synthese/u9';
import { SYNTHESE_U10_DEFIS } from './synthese/u10';
import { SYNTHESE_U11_DEFIS } from './synthese/u11';

export const DEFIS_SYNTHESE: readonly DefiSynthese[] = [
  ...SYNTHESE_U1_DEFIS,
  ...SYNTHESE_U2_DEFIS,
  ...SYNTHESE_U3_DEFIS,
  ...SYNTHESE_U4_DEFIS,
  ...SYNTHESE_U5_DEFIS,
  ...SYNTHESE_U6_DEFIS,
  ...SYNTHESE_U7_DEFIS,
  ...SYNTHESE_U8_DEFIS,
  ...SYNTHESE_U9_DEFIS,
  ...SYNTHESE_U10_DEFIS,
  ...SYNTHESE_U11_DEFIS,
];

/** استرجاع تحدّي «المخطّط ⇄ النصّ» لوحدة محدّدة ('u1'..'u11'). */
export function getSyntheseByUnit(unitId: string): DefiSynthese | undefined {
  return DEFIS_SYNTHESE.find((d) => d.unitId === unitId);
}
