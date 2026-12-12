// عناصر الإجابة للمواضيع المنشورة في V1 فقط (2023–2026، 8 مواضيع كاملة — معزولة عن أرشيف 2013–2022).
import { CORRIGES_2026 } from './c2026';
import { CORRIGES_2025 } from './c2025';
import { CORRIGES_2024 } from './c2024';
import { CORRIGES_2023 } from './c2023';
import type { CorrigeSujet } from '../sujetsCorriges';

export const CORRIGES_PUBLIES: CorrigeSujet[] = [
  ...CORRIGES_2026,
  ...CORRIGES_2025,
  ...CORRIGES_2024,
  ...CORRIGES_2023,
];

export function corrigePublieDe(sujetId: string): CorrigeSujet | undefined {
  return CORRIGES_PUBLIES.find((c) => c.sujetId === sujetId);
}
