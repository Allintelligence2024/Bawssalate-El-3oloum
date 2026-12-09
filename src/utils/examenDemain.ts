// src/utils/examenDemain.ts
// محرّك وضع الإنقاذ «عندي فرض / اختبار قريبًا (خطة 25 دقيقة جراحية)»:
// يختار التلميذ وحدة أو وحدتين + الأفق الزمني (الليلة / يومان / أسبوع) ←
// يبني خطّة إنقاذ من 4 خطوات موقّتة ومثبّتة في التخزين المحلّي + ورقة نجاة:
//   1) الملخّص الصوتي للوحدة (3 د · صوت المستكشف يعمل في الخلفية)
//   2) 5 فخاخ قاتلة للوحدة (6 د)
//   3) وثائق ومنحنيات مرسومة للاستدلال (8 د)
//   4) هيكل النص العلمي السريع + ورقة نجاة الصباح (8 د)

import { audioPourUnite, type PisteAudioMourchid } from '../data/audioMourchid';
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

export const CLE_SURVIE_EXAMEN = 'boussole_survie_examen_v1';

export type HorizonSurvie = 'ce_soir' | 'deux_jours' | 'semaine';

export type EtapeSurvieId = 'audio' | 'pieges' | 'documents' | 'texte';

export interface InfoHorizonSurvie {
  id: HorizonSurvie;
  labelAr: string;
  sousLabelAr: string;
  dureeMin: number;
}

export const HORIZONS_SURVIE: InfoHorizonSurvie[] = [
  { id: 'ce_soir', labelAr: 'الليلة', sousLabelAr: '25 د إنقاذ سريع', dureeMin: 25 },
  { id: 'deux_jours', labelAr: 'خلال يومين', sousLabelAr: 'مراجعة مركّزة', dureeMin: 35 },
  { id: 'semaine', labelAr: 'هذا الأسبوع', sousLabelAr: 'تحضير كامل', dureeMin: 45 },
];

export interface PlanExamenDemain {
  uniteIds: string[];
  horizon: HorizonSurvie;
  titreAr: string;
  dureeEstimeeMin: number;
  audioUnite: PisteAudioMourchid | null;
  resumeClefs: string[];
  questionsPieges: QuestionYoutubeCheck[]; // 5 أسئلة
  questionsDocuments: QuestionReadinessQcm[]; // 3 حالات بوثائق مرسومة
  sujetTexte: SujetTexteScientifique;
  piegesARelireMatin: string[];
}

export interface ProgressionSurvie {
  cle: string;
  uniteIds: string[];
  horizon: HorizonSurvie;
  seed: number;
  etapeCourante: EtapeSurvieId | 'bilan';
  etapesFaites: Partial<Record<EtapeSurvieId, boolean>>;
  repPieges: Record<string, number>;
  repDocs: Record<string, number>;
  texte: string;
  noteTexteSur5?: number;
  misAJourLe: string;
}

export function cleSessionSurvie(uniteIds: string[]): string {
  return Array.from(new Set(uniteIds)).sort().join('+');
}

export function lireProgressionSurvie(uniteIds: string[]): ProgressionSurvie | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CLE_SURVIE_EXAMEN);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    const cle = cleSessionSurvie(uniteIds);
    if (parsed && typeof parsed === 'object' && 'etapeCourante' in parsed) {
      const unique = parsed as ProgressionSurvie;
      return unique.cle === cle ? unique : null;
    }
    if (parsed && typeof parsed === 'object' && cle in parsed) {
      return (parsed as Record<string, ProgressionSurvie>)[cle] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

export function sauverProgressionSurvie(prog: ProgressionSurvie): void {
  if (typeof localStorage === 'undefined') return;
  try {
    let carte: Record<string, ProgressionSurvie> = {};
    const raw = localStorage.getItem(CLE_SURVIE_EXAMEN);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !('etapeCourante' in parsed)) {
        carte = parsed as Record<string, ProgressionSurvie>;
      }
    }
    carte[prog.cle] = prog;
    localStorage.setItem(CLE_SURVIE_EXAMEN, JSON.stringify(carte));
  } catch {
    // تجاهل أخطاء الحصّة في الوضع الخاص
  }
}

export function estimerPointsProteges(params: {
  audioFait: boolean;
  okPieges: number;
  okDocs: number;
  noteTexteSur5: number;
}): number {
  const ptsAudio = params.audioFait ? 1.0 : 0;
  const ptsPieges = params.okPieges * 0.5;
  const ptsDocs = params.okDocs * 1.25;
  const ptsTexte = params.noteTexteSur5 * 0.8;
  return Math.round((ptsAudio + ptsPieges + ptsDocs + ptsTexte) * 4) / 4;
}

export function composerPlanExamenDemain(
  uniteIdsBruts: string[],
  seed = 1,
  horizon: HorizonSurvie = 'ce_soir',
): PlanExamenDemain {
  const valides = Array.from(new Set(uniteIdsBruts))
    .filter((id) => Boolean(UNITE_PAR_ID[id]))
    .slice(0, 2);
  const uniteIds = valides.length > 0 ? valides : ['u3'];
  const unites = uniteIds.map((id) => UNITE_PAR_ID[id] ?? UNITES[0]);
  const infoHorizon = HORIZONS_SURVIE.find((h) => h.id === horizon) ?? HORIZONS_SURVIE[0];

  const titreAr =
    unites.length === 1
      ? `الوحدة ${unites[0].numero} · ${unites[0].titre}`
      : `الوحدتان ${unites[0].numero} و${unites[1].numero} · ${unites[0].titre} + ${unites[1].titre}`;

  const audioUnite = audioPourUnite(unites[0].id) ?? null;

  // نقاط ملخّص سريع مقروءة بجانب الصوت (لتثبيت الفهم حتى بلا سمّاعات)
  const resumeClefs = unites
    .flatMap((u) => [
      `جوهر ${u.titre}: ${u.questionAr || u.competence}`,
      ...u.piegesAr.slice(0, 1).map((p) => `فخّ متكرّر: ${p}`),
    ])
    .filter(Boolean)
    .slice(0, 4);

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
    horizon,
    titreAr,
    dureeEstimeeMin: infoHorizon.dureeMin,
    audioUnite,
    resumeClefs,
    questionsPieges,
    questionsDocuments,
    sujetTexte,
    piegesARelireMatin,
  };
}
