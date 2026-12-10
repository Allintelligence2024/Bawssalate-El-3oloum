// المنطق النقي لـ «سبرينت الورقة السريع (2 د · 5 فخاخ)»
// يسحب 5 أسئلة سريعة متوازنة من خطوات ورقة البكالوريا الأربع لحفظ أرباع النقاط (+0.25ن لكل سؤال).

import {
  QUIZ_SCHEMAS_3,
  TYPES_SCHEMAS_3,
} from './kitfiMethodo';
import {
  DEFIS_TRADUCTEUR_BAC,
  type EtapeParcoursMethodo,
} from './kitfiPro';
import {
  CAS_USINE_CONCLUSION,
  DEFIS_VERBES_CAMELEONS,
  PHRASES_ANALYSE_RELATION_EXPLICATION,
  type TypeClauseAnalyse,
} from './kitfiVague1';

export type OutilCibleSprint =
  | 'taches'
  | 'conclusions'
  | 'schemas3'
  | 'traducteur';

export interface OptionSprint {
  id: string;
  label: string;
  estCorrect: boolean;
}

export interface QuestionSprintMethodo {
  id: string;
  etape: EtapeParcoursMethodo;
  badgeEtape: string;
  outilCible: OutilCibleSprint;
  contexte: string;
  enonce: string;
  options: OptionSprint[];
  reglePapier: string;
  points: number;
}

export interface BilanSprintMethodo {
  score: number;
  total: number;
  pointsSauves: number;
  pointsMax: number;
  etapeFaible: EtapeParcoursMethodo | null;
  outilRecommande: OutilCibleSprint;
  titreOutilRecommande: string;
  messageVerdict: string;
}

export interface StatsSprintStockees {
  sprintsTermines: number;
  meilleurScore: number;
  totalPointsSauves: number;
}

export const CLE_STOCKAGE_SPRINT = 'boussole_sprint_methodo_v1';

const LABELS_CLAUSES: Record<TypeClauseAnalyse, string> = {
  deconstruction: 'تفكيك معطيات (وصف رقمي/وصفي محايد)',
  relation: 'علاقة بيانية داخل التحليل (كلّما… طردية/عكسية بلا «لأنّ»)',
  explication: 'تفسير (لأنّ / راجع إلى / هذا يدلّ على)',
};

const LABELS_SCHEMAS: Record<'fonctionnel' | 'interpretatif' | 'bilan', string> = {
  fonctionnel: 'رسم تخطيطي وظيفي (تسلسل مراحل مرقّمة 1 ← 2 ← 3)',
  interpretatif: 'رسم تخطيطي تفسيري (بنية جزيئية وروابط)',
  bilan: 'مخطّط تحصيلي (إطارات نصّية وأسهم منطقية)',
};

function entierDeterministe(seed: number, modulo: number): number {
  if (modulo <= 1) return 0;
  const h = Math.abs(Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b));
  return h % modulo;
}

/**
 * يبني جولة سبرينت سريعة من 5 أسئلة متوازنة تغطّي الخطوات الأربع لورقة البكالوريا:
 * 1) الخطوة 1: فعل حِربائي في التعليمة
 * 2) الخطوة 2: فاصل العلاقة ≠ التفسير (ص 46)
 * 3) الخطوة 2: مصنع الاستنتاج الصحيح (ص 47)
 * 4) الخطوة 3: اختيار الرسم/المخطط المناسب
 * 5) الخطوة 4: ترجمة صياغة تلميذ إلى المصطلح الوزاري
 */
export function genererQuestionsSprint(seed = Date.now()): QuestionSprintMethodo[] {
  const s = Math.floor(Math.abs(seed));

  // س1: الخطوة 1 — فعل حِربائي
  const cam = DEFIS_VERBES_CAMELEONS[entierDeterministe(s + 11, DEFIS_VERBES_CAMELEONS.length)];
  const q1: QuestionSprintMethodo = {
    id: `sp-e1-${cam.id}`,
    etape: 'etape1',
    badgeEtape: 'الخطوة 1 · فكّ التعليمة',
    outilCible: 'taches',
    contexte: `${cam.contexteExercice} · الفعل «${cam.verbe}»`,
    enonce: `«${cam.consigne}» — كيف تتعامل معها على الورقة؟`,
    options: cam.options.map((o) => ({
      id: o.id,
      label: o.label,
      estCorrect: o.estCorrect,
    })),
    reglePapier: cam.reglePapier,
    points: 0.25,
  };

  // س2: الخطوة 2 — فاصل التفكيك / العلاقة / التفسير
  const clause =
    PHRASES_ANALYSE_RELATION_EXPLICATION[
      entierDeterministe(s + 29, PHRASES_ANALYSE_RELATION_EXPLICATION.length)
    ];
  const q2: QuestionSprintMethodo = {
    id: `sp-e2-cl-${clause.id}`,
    etape: 'etape2',
    badgeEtape: 'الخطوة 2 · علاقة ≠ تفسير',
    outilCible: 'conclusions',
    contexte: clause.uniteLabel,
    enonce: `صنّف هذه الجملة كما يقرأها المصحّح: «${clause.phrase}»`,
    options: (['deconstruction', 'relation', 'explication'] as TypeClauseAnalyse[]).map((t) => ({
      id: t,
      label: LABELS_CLAUSES[t],
      estCorrect: t === clause.typeExact,
    })),
    reglePapier: `${clause.alertePiege} ${clause.correctionPapier}`,
    points: 0.25,
  };

  // س3: الخطوة 2 — مصنع الاستنتاج
  const conc = CAS_USINE_CONCLUSION[entierDeterministe(s + 47, CAS_USINE_CONCLUSION.length)];
  const q3: QuestionSprintMethodo = {
    id: `sp-e2-co-${conc.id}`,
    etape: 'etape2',
    badgeEtape: 'الخطوة 2 · الاستنتاج 20/20',
    outilCible: 'conclusions',
    contexte: `${conc.uniteLabel} · الهدف: ${conc.objectifContexte}`,
    enonce: `بعد التفكيك (${conc.deconstructionDonnee}) — ما هو الاستنتاج الصحيح؟`,
    options: conc.options.map((o) => ({
      id: o.id,
      label: o.texte,
      estCorrect: o.estCorrect,
    })),
    reglePapier: conc.reglePapier,
    points: 0.25,
  };

  // س4: الخطوة 3 — الرسوم الثلاثة والمخطط التحصيلي
  const sch = QUIZ_SCHEMAS_3[entierDeterministe(s + 73, QUIZ_SCHEMAS_3.length)];
  const q4: QuestionSprintMethodo = {
    id: `sp-e3-${sch.id}`,
    etape: 'etape3',
    badgeEtape: 'الخطوة 3 · الرسوم والمخطط',
    outilCible: 'schemas3',
    contexte: 'التمثيل التخطيطي في التمرين 1 و3',
    enonce: `ما التمثيل المطلوب لهذه التعليمة: ${sch.consigne}؟`,
    options: TYPES_SCHEMAS_3.map((t) => ({
      id: t.id,
      label: LABELS_SCHEMAS[t.id],
      estCorrect: t.id === sch.bonneReponse,
    })),
    reglePapier: sch.justification,
    points: 0.25,
  };

  // س5: الخطوة 4 — مترجم المصطلح الوزاري
  const tr = DEFIS_TRADUCTEUR_BAC[entierDeterministe(s + 97, DEFIS_TRADUCTEUR_BAC.length)];
  const q5: QuestionSprintMethodo = {
    id: `sp-e4-${tr.id}`,
    etape: 'etape4',
    badgeEtape: 'الخطوة 4 · المصطلح الوزاري',
    outilCible: 'traducteur',
    contexte: `${tr.uniteLabel} · عبارة تلميذ تُفقد العلامة: ${tr.phraseEleve}`,
    enonce: 'اختر الصياغة الوزارية المضمونة بدل هذه العبارة:',
    options: tr.options.map((o) => ({
      id: o.id,
      label: o.texte,
      estCorrect: o.estCorrect,
    })),
    reglePapier: tr.reglePapier,
    points: 0.25,
  };

  return [q1, q2, q3, q4, q5];
}

const TITRES_OUTILS_SPRINT: Record<OutilCibleSprint, string> = {
  taches: 'مغلقة أم مفتوحة؟ + أفعال تتغيّر حسب السياق',
  conclusions: 'مصنع الاستنتاج والعلاقة ≠ التفسير',
  schemas3: 'الرسوم الثلاثة + باني المخطط المزدوج',
  traducteur: 'مترجم المصطلح الوزاري',
};

export function calculerBilanSprint(
  questions: QuestionSprintMethodo[],
  reponses: Record<string, string>,
): BilanSprintMethodo {
  let score = 0;
  let pointsSauves = 0;
  let pointsMax = 0;
  let premiereRatee: QuestionSprintMethodo | null = null;

  for (const q of questions) {
    pointsMax += q.points;
    const choix = reponses[q.id];
    const bonne = q.options.find((o) => o.estCorrect);
    if (bonne && choix === bonne.id) {
      score += 1;
      pointsSauves += q.points;
    } else if (!premiereRatee) {
      premiereRatee = q;
    }
  }

  const arrondi = (v: number) => Math.round(v * 100) / 100;
  const total = questions.length;
  const outilRecommande: OutilCibleSprint = premiereRatee ? premiereRatee.outilCible : 'conclusions';

  let messageVerdict = 'ممتاز! ردود فعلك المنهجية جاهزة لقاعة البكالوريا.';
  if (score === total) {
    messageVerdict = 'علامة كاملة 5/5! أنقذتَ كلّ أرباع النقاط بلا أيّ فخّ.';
  } else if (score >= 3) {
    messageVerdict = 'أداء قوي! راجع الفخّ الذي ضاع منك في دقيقة لتقفل الـ 20/20.';
  } else {
    messageVerdict = 'تنبيه مفيد جدًا قبل الباك: اضبط الورشة الموصى بها أسفله لتربح +1.25ن سريعًا.';
  }

  return {
    score,
    total,
    pointsSauves: arrondi(pointsSauves),
    pointsMax: arrondi(pointsMax),
    etapeFaible: premiereRatee ? premiereRatee.etape : null,
    outilRecommande,
    titreOutilRecommande: TITRES_OUTILS_SPRINT[outilRecommande],
    messageVerdict,
  };
}

export function statsSprintInitiales(): StatsSprintStockees {
  return { sprintsTermines: 0, meilleurScore: 0, totalPointsSauves: 0 };
}

export function chargerStatsSprint(): StatsSprintStockees {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return statsSprintInitiales();
    const raw = window.localStorage.getItem(CLE_STOCKAGE_SPRINT);
    if (!raw) return statsSprintInitiales();
    const p = JSON.parse(raw) as Partial<StatsSprintStockees>;
    return {
      sprintsTermines: typeof p.sprintsTermines === 'number' ? p.sprintsTermines : 0,
      meilleurScore: typeof p.meilleurScore === 'number' ? p.meilleurScore : 0,
      totalPointsSauves: typeof p.totalPointsSauves === 'number' ? p.totalPointsSauves : 0,
    };
  } catch {
    return statsSprintInitiales();
  }
}

export function sauvegarderStatsSprint(s: StatsSprintStockees): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CLE_STOCKAGE_SPRINT, JSON.stringify(s));
  } catch {
    // تجاهل
  }
}
