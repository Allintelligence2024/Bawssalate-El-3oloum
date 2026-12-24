// src/utils/unitMastery.ts
// حساب مؤشّرات الإتقان الأربعة الحقيقية لكل وحدة (الدروس · الذاكرة · المنهجية · الباك)
// + خريطة موثّقة ومحقّقة: وحدة → تمارين باك حقيقية (2023–2026) ودرس → تحدّي منهجي مرتبط.

import { UNITE_PAR_ID, UNITES } from '../data/programme';
import { BANQUE_UNITES, lireProgressionBanque } from '../data/methodologie/banqueUnitesMethodo';
import { infographiesMindmapParUnite } from '../data/mindmapInfographies';
import type { Etat } from '../types';
import { chargerRotation } from './methodoRotation';
import { getBacAutoNote } from './bacPaperBridge';
import { itemFait } from './moteur';
import { compterMaitrisees, lireProgressionCartes } from './visualCardsProgress';

export type IndicatorTone = 'emerald' | 'amber' | 'neutral' | 'na';

export interface MasteryIndicator {
  key: 'lessons' | 'memory' | 'methodo' | 'bac';
  labelAr: string;
  tone: IndicatorTone;
  detailAr: string;
}

export interface UnitMasterySummary {
  unitId: string;
  lessons: MasteryIndicator;
  memory: MasteryIndicator;
  methodo: MasteryIndicator;
  bac: MasteryIndicator;
  lessonsDone: number;
  lessonsTotal: number;
  visualMastered: number;
  methodoDone: number;
  methodoTotal: number;
  hasBacMapping: boolean;
}

export interface RealBacExerciseRef {
  sujetId: string;
  exoNum: 1 | 2 | 3;
  titreAr: string;
}

/** خريطة موثّقة من SUJETS_PUBLIES (2023–2026) — صفر روابط وهمية. */
export const REAL_BAC_EXOS_BY_UNIT: Readonly<Record<string, readonly RealBacExerciseRef[]>> = {
  u1: [
    { sujetId: '2025-1', exoNum: 1, titreAr: 'باك 2025 م1 ت1 · أنواع ARN وبروتينات RIP' },
    { sujetId: '2024-2', exoNum: 1, titreAr: 'باك 2024 م2 ت1 · الترجمة والمضادّات الحيوية' },
    { sujetId: '2023-1', exoNum: 2, titreAr: 'باك 2023 م1 ت2 · دواء ML901 وتنشيط التيروزين' },
  ],
  u2: [
    { sujetId: '2026-1', exoNum: 1, titreAr: 'باك 2026 م1 ت1 · الألبومين وبنية البروتين' },
  ],
  u3: [
    { sujetId: '2026-1', exoNum: 2, titreAr: 'باك 2026 م1 ت2 · إنزيم SIRT1 والريسفيراترول' },
    { sujetId: '2025-2', exoNum: 2, titreAr: 'باك 2025 م2 ت2 · إنزيم SOD ودواء الإيدارافون' },
    { sujetId: '2024-2', exoNum: 2, titreAr: 'باك 2024 م2 ت2 · إنزيم Rubisco ومثبّطه الليلي' },
  ],
  u4: [
    { sujetId: '2026-2', exoNum: 3, titreAr: 'باك 2026 م2 ت3 · الزهايمر والأجسام المضادة' },
    { sujetId: '2025-2', exoNum: 3, titreAr: 'باك 2025 م2 ت3 · نقل الدم وإنزيم NAGA' },
    { sujetId: '2024-1', exoNum: 1, titreAr: 'باك 2024 م1 ت1 · فيروس VIH ودواء Zalcitabine' },
  ],
  u5: [
    { sujetId: '2026-2', exoNum: 2, titreAr: 'باك 2026 م2 ت2 · قناة ASIC1a وسمّ PcTx1' },
    { sujetId: '2025-1', exoNum: 3, titreAr: 'باك 2025 م1 ت3 · الأدينوزين والنوم' },
    { sujetId: '2024-1', exoNum: 2, titreAr: 'باك 2024 م1 ت2 · الصرع وقنوات Na⁺' },
  ],
  u6: [
    { sujetId: '2026-1', exoNum: 3, titreAr: 'باك 2026 م1 ت3 · مبيد الأترازين والنظام PSII' },
    { sujetId: '2026-2', exoNum: 1, titreAr: 'باك 2026 م2 ت1 · غشاء التيلاكويد وتركيب ATP' },
  ],
  u7: [
    { sujetId: '2025-2', exoNum: 1, titreAr: 'باك 2025 م2 ت1 · التحلّل السكري ومثبّطه 2-DG' },
  ],
  u8: [
    { sujetId: '2025-2', exoNum: 1, titreAr: 'باك 2025 م2 ت1 · التحلّل السكري ومثبّطه 2-DG' },
  ],
  u9: [],
  u10: [],
  u11: [],
};

/** جسر سياقي موثّق: درس → تحدّي منهجي من بنك الـ 111 تحدّيًا. */
export const LESSON_TO_METHODO_DEFI: Readonly<Record<string, string>> = {
  'd1-u1-l1-expression-genique': 'u1-uridine-radioactive',
  'd1-u1-l2-transcription': 'u1-uridine-radioactive',
  'd1-u1-l3-code-genetique': 'u1-stop-mutation',
  'd1-u1-l4-traduction': 'u1-stop-mutation',
  'd1-u2-l1-acides-amines': 'u2-electrophorese-ph',
  'd1-u2-l2-liaison-peptidique': 'u2-electrophorese-ph',
  'd1-u3-l1-catalyse-enzyme': 'u3-temperature-vi',
  'd1-u3-l2-cinetique-enzyme': 'u3-temperature-vi',
};

export function getRealBacExosForUnit(unitId: string): readonly RealBacExerciseRef[] {
  return REAL_BAC_EXOS_BY_UNIT[unitId] ?? [];
}

export function getMethodoDefiIdForLesson(lessonId: string): string | null {
  const mapped = LESSON_TO_METHODO_DEFI[lessonId];
  if (mapped) {
    const exists = BANQUE_UNITES.some((u) => u.defis.some((d) => d.id === mapped));
    if (exists) return mapped;
  }
  return null;
}

export function computeUnitMastery(unitId: string, etat: Etat): UnitMasterySummary {
  const unite = UNITE_PAR_ID[unitId] ?? UNITES[0];
  const lessonIds = unite?.lessonIds ?? [];
  const lessonsTotal = lessonIds.length;
  const lessonsDone = lessonIds.filter((lid) => itemFait(etat, { type: 'lecon', id: lid })).length;

  const lessonsTone: IndicatorTone =
    lessonsTotal > 0 && lessonsDone >= lessonsTotal
      ? 'emerald'
      : lessonsDone > 0
        ? 'amber'
        : 'neutral';

  // الذاكرة: >= 5 بطاقات بصرية/فلاش كارد مضبوطة أو أي تدريب drills في الوحدة
  const visualProg = lireProgressionCartes();
  const unitCards = infographiesMindmapParUnite(unitId);
  const visualMastered = compterMaitrisees(visualProg, unitCards);

  const unitNum = unite?.numero ?? 0;
  const drillsDoneInUnit = Object.keys(etat.drills ?? {}).some((k) => {
    const m = k.match(/^u(\d+)/);
    return m ? Number(m[1]) === unitNum : false;
  });

  const flashcardsDoneInUnit = unitCards.length > 0 && visualMastered >= 5;
  const memoryTone: IndicatorTone =
    drillsDoneInUnit || flashcardsDoneInUnit
      ? 'emerald'
      : visualMastered > 0
        ? 'amber'
        : 'neutral';

  // المنهجية: >= 3 من تحدّيات البنك في هذه الوحدة = أخضر · 1–2 = أصفر
  const banqueProg = lireProgressionBanque();
  const rot = chargerRotation();
  const rotMastered = new Set<string>(
    Object.values(rot).flatMap((entry) => entry.masteredIds ?? []),
  );
  const banqueUnit = BANQUE_UNITES.find((u) => u.id === unitId);
  const unitDefis = banqueUnit?.defis ?? [];
  const methodoTotal = unitDefis.length;
  const methodoDone = unitDefis.filter(
    (d) => banqueProg[d.id] === true || rotMastered.has(d.id),
  ).length;
  const methodoTone: IndicatorTone =
    methodoDone >= 3 ? 'emerald' : methodoDone >= 1 ? 'amber' : 'neutral';

  // الباك: أخضر إذا حُلّ تمرين واحد على الأقل من تمارين الباك الموثّقة للوحدة، أو «غير متاح»
  const bacRefs = getRealBacExosForUnit(unitId);
  const hasBacMapping = bacRefs.length > 0;
  const bacDone = bacRefs.some(
    (ref) =>
      Boolean(etat.bacExercices?.[`${ref.sujetId}:${ref.exoNum}`]) ||
      getBacAutoNote(ref.sujetId, ref.exoNum) !== null,
  );
  const bacTone: IndicatorTone = !hasBacMapping ? 'na' : bacDone ? 'emerald' : 'neutral';

  return {
    unitId,
    lessons: {
      key: 'lessons',
      labelAr: 'الدروس',
      tone: lessonsTone,
      detailAr: `${lessonsDone}/${lessonsTotal}`,
    },
    memory: {
      key: 'memory',
      labelAr: 'الذاكرة',
      tone: memoryTone,
      detailAr: visualMastered > 0 ? `${visualMastered} بطاقة` : '0',
    },
    methodo: {
      key: 'methodo',
      labelAr: 'المنهجية',
      tone: methodoTone,
      detailAr: `${methodoDone}/${methodoTotal}`,
    },
    bac: {
      key: 'bac',
      labelAr: 'الباك',
      tone: bacTone,
      detailAr: !hasBacMapping ? 'غير متاح' : bacDone ? 'تمّ' : `${bacRefs.length} تمرين`,
    },
    lessonsDone,
    lessonsTotal,
    visualMastered,
    methodoDone,
    methodoTotal,
    hasBacMapping,
  };
}
