// src/utils/examenDemain.ts
// محرّك وضع «عندي فرض / اختبار غدوة (45 دقيقة إنقاذ)»:
// يختار التلميذ وحدة أو وحدتين فقط ← يبني جلسة إنقاذ مركّزة من 3 مراحل تطبيقية + ورقة نجاة:
//   1) صيد الفخاخ القاتلة (5 أسئلة استرجاع وفخاخ من الوحدتين المختارتين)
//   2) قراءة وثائق مرسومة واستدلال (3 حالات بوثائق SVG حقيقية من الوحدتين)
//   3) تحرير هيكل النص العلمي السريع (بالتقييم المحلّي الفوري)
// يتجاوز سقف «مهمّة واحدة يوميًّا» باختيار التلميذ الواعي في أسبوع الفروض والاختبارات.

import { UNITE_PAR_ID, UNITES } from '../data/programme';
import { sujetTexteParUnite, type SujetTexteScientifique } from '../data/textesScientifiques';
import {
  composerExamenReadiness,
  type QuestionReadinessQcm,
} from './readinessEngine';
import {
  composerYoutubeCheck,
  type QuestionYoutubeCheck,
} from './youtubeCompanion';

export interface PlanExamenDemain {
  uniteIds: string[];
  titreAr: string;
  dureeEstimeeMin: number;
  questionsPieges: QuestionYoutubeCheck[]; // 5 أسئلة
  questionsDocuments: QuestionReadinessQcm[]; // 3 حالات بوثائق مرسومة
  sujetTexte: SujetTexteScientifique;
  piegesARelireMatin: string[];
}

export function composerPlanExamenDemain(
  uniteIdsBruts: string[],
  seed = 1,
): PlanExamenDemain {
  const valides = Array.from(new Set(uniteIdsBruts))
    .filter((id) => Boolean(UNITE_PAR_ID[id]))
    .slice(0, 2);
  const uniteIds = valides.length > 0 ? valides : ['u3'];
  const unites = uniteIds.map((id) => UNITE_PAR_ID[id] ?? UNITES[0]);

  const titreAr =
    unites.length === 1
      ? `الوحدة ${unites[0].numero} · ${unites[0].titre}`
      : `الوحدتان ${unites[0].numero} و${unites[1].numero} · ${unites[0].titre} + ${unites[1].titre}`;

  // 1) 5 أسئلة فخاخ واسترجاع من الوحدة أو الوحدتين
  const questionsPieges: QuestionYoutubeCheck[] = [];
  if (unites.length === 1) {
    const yt = composerYoutubeCheck(unites[0].id, { seed });
    questionsPieges.push(...yt.questions.slice(0, 5));
  } else {
    const yt1 = composerYoutubeCheck(unites[0].id, { seed });
    const yt2 = composerYoutubeCheck(unites[1].id, { seed: seed + 17 });
    questionsPieges.push(
      yt1.questions[0],
      yt1.questions[3], // فخ الوحدة 1
      yt2.questions[0],
      yt2.questions[3], // فخ الوحدة 2
      yt1.questions[4], // فعل أدائي
    );
  }

  // 2) 3 حالات استدلال بوثائق مرسومة من الوحدات المختارة
  const docsPool: QuestionReadinessQcm[] = [];
  for (const u of unites) {
    const ex = composerExamenReadiness('unite', u.id, { seed: seed + u.numero * 3 });
    docsPool.push(...ex.questionsRaisonnement);
  }
  const avecSvg = docsPool.filter((q) => Boolean(q.schemaId || q.figureCle));
  const sansSvg = docsPool.filter((q) => !q.schemaId && !q.figureCle);
  const questionsDocuments: QuestionReadinessQcm[] = [];
  for (const q of [...avecSvg, ...sansSvg]) {
    if (questionsDocuments.length >= 3) break;
    if (!questionsDocuments.some((x) => x.id === q.id)) {
      questionsDocuments.push(q);
    }
  }

  // 3) موضوع النص العلمي للوحدة الأولى المختارة
  const sujetTexte = sujetTexteParUnite(unites[0].id, seed);

  // 4) قائمة الفخاخ السريعة للمراجعة صباح الامتحان
  const piegesARelireMatin = unites
    .flatMap((u) => u.piegesAr.slice(0, 2))
    .slice(0, 4);

  return {
    uniteIds,
    titreAr,
    dureeEstimeeMin: 45,
    questionsPieges,
    questionsDocuments,
    sujetTexte,
    piegesARelireMatin,
  };
}
