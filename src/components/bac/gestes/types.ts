// عقود محرّك البوصلة الخفيف (3 حركات تفاعلية فقط: فرز · ترتيب · إكمال) — موضوع 2026-1.
import type { CompetenceONEC } from '../../../utils/errorLog';

export interface ErreurGestePayload {
  cleSuffixe: string;
  competence: CompetenceONEC;
  titre: string;
  detail: string;
  piege?: string;
}

export interface GesteTrierItem {
  id: string;
  texte: string;
  colonne: 'a' | 'b';
  whyAr: string;
}

export interface GesteTrierConfig {
  kind: 'trier';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  colA: string;
  colB: string;
  items: GesteTrierItem[];
  competence: CompetenceONEC;
}

export interface GesteOrdonnerItem {
  id: string;
  texte: string;
  whyAr: string;
}

export interface GesteOrdonnerConfig {
  kind: 'ordonner';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  mode?: 'plan' | 'chaine';
  /** العناصر بالترتيب العلمي الصحيح (1 → N) وتُعرض مبعثرة حتميًّا */
  items: GesteOrdonnerItem[];
  /** شظايا فخّ قصيرة لا تُختار (تعرض whyAr فورًا عند اللمس) */
  distractors?: GesteOrdonnerItem[];
  competence: CompetenceONEC;
}

export interface GesteCompleterTrou {
  id: string;
  /** تسمية المعلم المرقّم على الوثيقة أو رقم الخانة (مثل: المعلم 1) */
  etiquette?: string;
  avant?: string;
  apres?: string;
  bonne: string;
  options: string[];
  /** تبرير علمي من سطر واحد لكلّ مشتّت عند الخطأ */
  whyAr: Record<string, string>;
  poids025?: boolean;
}

export interface GesteCompleterBanque {
  segments: string[];
  bonnes: string[];
  distracteurs: string[];
  whyAr: Record<string, string>;
}

export interface GesteCompleterConfig {
  kind: 'completer';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  mode: 'texte' | 'legende' | 'phrase';
  trous: GesteCompleterTrou[];
  /** وضع البنك المشترك متعدّد الفراغات في جملة واحدة قصيرة */
  banque?: GesteCompleterBanque;
  competence: CompetenceONEC;
}

export type GesteConfig = GesteTrierConfig | GesteOrdonnerConfig | GesteCompleterConfig;

export function melangerListe<T>(items: readonly T[], seed: string): T[] {
  const arr = [...items];
  let h = 11;
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) % 997;
  for (let i = arr.length - 1; i > 0; i--) {
    h = (h * 31 + 17) % 997;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface QuestionPilote2026 {
  id: string;
  partieIndex: number;
  consigneIndex: number;
  label: string;
  points: number;
  /** بطاقة توقّف ذهني قبل كشف السلّم للأسئلة الثقيلة (>= 2 ن) */
  pauseMentale: boolean;
  gestes: GesteConfig[];
}

export interface ExercicePilote2026 {
  numero: 1 | 2 | 3;
  uniteId: string;
  questions: QuestionPilote2026[];
}
