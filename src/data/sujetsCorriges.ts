// المرحلة 2 من P1.1 — عناصر الإجابة (منقولة بتصرّف واختصار من التصحيح الرسمي للديوان الوطني للامتحانات والمسابقات،
// الصفحات 11–20 من ملفّ 2023 في plans/sources/sujets/SE/) + وصف نصّي للوثائق (بلا إعادة نشر الرسوم).
// الحقوق: التصحيح الرسمي ملك للديوان الوطني؛ هنا إعادة صياغة مختصرة لأغراض التدريب (REGISTRE-ARBITRAGES A-004 → A-009).
// الدرجات المجزّأة لا تُنقل حرفيًّا؛ نكتفي بمجموع كلّ سؤال عندما يكون مقروءًا.

/** هل تُعرض عناصر الإجابة في التطبيق؟ (درع A-009: يمكن إطفاؤه دون حذف البيانات) */
export const CORRIGES_ACTIVES = true;

import { CORRIGES_2026 } from './corriges/c2026';
import { CORRIGES_2025 } from './corriges/c2025';
import { CORRIGES_2024 } from './corriges/c2024';
import { CORRIGES_2023 } from './corriges/c2023';
import { CORRIGES_2022 } from './corriges/c2022';
import { CORRIGES_2021 } from './corriges/c2021';
import { CORRIGES_2020 } from './corriges/c2020';
import { CORRIGES_2019 } from './corriges/c2019';
import { CORRIGES_2018 } from './corriges/c2018';
import { CORRIGES_2017 } from './corriges/c2017';
import { CORRIGES_2017X } from './corriges/c2017x';
import { CORRIGES_2016 } from './corriges/c2016';
import { CORRIGES_2015 } from './corriges/c2015';
import { CORRIGES_2014 } from './corriges/c2014';
import { CORRIGES_2013 } from './corriges/c2013';

export interface ElementsReponse {
  /** رقم التعليمة داخل الجزء (0-based) — يطابق ترتيب consignes في sujetsOfficiels */
  consigne: number;
  /** مجموع نقاط هذا السؤال كما في التصحيح الرسمي (إن قُرئ بوضوح) */
  points?: number;
  /** عناصر الإجابة المنتظرة، مختصرة */
  attendu: string[];
}

export interface PartieCorrigee {
  /** وصف نصّي لوثائق الجزء (بلا رسم) ليتمكّن التلميذ من فهم الإجابة */
  documents?: string[];
  reponses: ElementsReponse[];
}

export interface ExerciceCorrige {
  numero: 1 | 2 | 3;
  /** سلّم معدَّل في التصحيح الرسمي (مثلًا 2017 الموضوع الثاني: 9/6 بدل 7/8 بعد إلغاء أسئلة) */
  baremeCorrige?: number;
  parties: PartieCorrigee[];
}

export interface CorrigeSujet {
  sujetId: string;
  source: string;
  exercices: ExerciceCorrige[];
}

/** كلّ الإجابات النموذجية المتاحة، مرتّبة من الأحدث إلى الأقدم */
export const SUJETS_CORRIGES: CorrigeSujet[] = [
  ...CORRIGES_2026, ...CORRIGES_2025, ...CORRIGES_2024, ...CORRIGES_2023,
  ...CORRIGES_2022, ...CORRIGES_2021, ...CORRIGES_2020, ...CORRIGES_2019, ...CORRIGES_2018,
  ...CORRIGES_2017, ...CORRIGES_2017X, ...CORRIGES_2016, ...CORRIGES_2015, ...CORRIGES_2014, ...CORRIGES_2013,
];

export function corrigeDe(sujetId: string): CorrigeSujet | undefined {
  return CORRIGES_ACTIVES ? SUJETS_CORRIGES.find((c) => c.sujetId === sujetId) : undefined;
}
