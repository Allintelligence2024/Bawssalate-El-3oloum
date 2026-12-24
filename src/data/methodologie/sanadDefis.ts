// src/data/methodologie/sanadDefis.ts
// مجمّع خفيف يعيد تصدير كلّ سندات الوحدات (u1 → u11) مع دالة استرجاع حسب الوحدة.

import type { DefiSanad } from '../../components/methodologie/sanadEngine';
import { SANAD_U1 } from './sanad/u1';
import { SANAD_U2 } from './sanad/u2';
import { SANAD_U3 } from './sanad/u3';
import { SANAD_U4 } from './sanad/u4';
import { SANAD_U5 } from './sanad/u5';
import { SANAD_U6 } from './sanad/u6';
import { SANAD_U7 } from './sanad/u7';
import { SANAD_U8 } from './sanad/u8';
import { SANAD_U9 } from './sanad/u9';
import { SANAD_U10 } from './sanad/u10';
import { SANAD_U11 } from './sanad/u11';

export const SANAD_PAR_UNITE: Readonly<Record<string, readonly DefiSanad[]>> = {
  u1: SANAD_U1,
  u2: SANAD_U2,
  u3: SANAD_U3,
  u4: SANAD_U4,
  u5: SANAD_U5,
  u6: SANAD_U6,
  u7: SANAD_U7,
  u8: SANAD_U8,
  u9: SANAD_U9,
  u10: SANAD_U10,
  u11: SANAD_U11,
};

export const DEFIS_SANAD: readonly DefiSanad[] = [
  ...SANAD_U1,
  ...SANAD_U2,
  ...SANAD_U3,
  ...SANAD_U4,
  ...SANAD_U5,
  ...SANAD_U6,
  ...SANAD_U7,
  ...SANAD_U8,
  ...SANAD_U9,
  ...SANAD_U10,
  ...SANAD_U11,
];

export const DEFI_SANAD_PAR_UNITE: Readonly<Record<string, DefiSanad>> = Object.fromEntries(
  Object.entries(SANAD_PAR_UNITE)
    .filter(([, list]) => list.length > 0)
    .map(([unitId, list]) => [unitId, list[0]]),
);

export function sanadsDeUnite(unitId: string): readonly DefiSanad[] {
  return SANAD_PAR_UNITE[unitId] ?? [];
}
