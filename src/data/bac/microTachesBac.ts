// محرّك الميكرو-مهام الثلاث وسلّم التنقيط الرسمي الدقيق (0.25 ن) لكلّ تمرين بكالوريا.
// دوالّ نقية 100% قابلة للاختبار الأحادي (node:test) وتعمل دون إنترنت.

import { corrigePublieDe as corrigeDe } from '../corriges/publies';
import type { ExerciceOfficiel, SujetOfficiel, VerbeConsigne } from '../sujetsOfficiels';
import {
  arrondirQuart,
  genererCriteresBareme,
  type CritereBareme,
} from '../../utils/baremeBac';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';

export interface EpisodeBacMeta {
  numero: 1 | 2 | 3;
  nom: string;
  court: string;
  bareme: 5 | 7 | 8;
  dureeMin: 12 | 18 | 25;
}

export const EPISODES_BAC_META: Record<1 | 2 | 3, EpisodeBacMeta> = {
  1: { numero: 1, nom: 'التمرين الأول', court: 'ت1', bareme: 5, dureeMin: 12 },
  2: { numero: 2, nom: 'التمرين الثاني', court: 'ت2', bareme: 7, dureeMin: 18 },
  3: { numero: 3, nom: 'التمرين الثالث', court: 'ت3', bareme: 8, dureeMin: 25 },
};

export interface MicroTache1Decodage {
  id: string;
  question: string;
  consigneCible: string;
  verbeBadge: string;
  tacheBadge: 'إجابة مباشرة' | 'تحليل وربط';
  /** تلميح غير مباشر من جملة واحدة قصيرة: «💡 من أين أبدأ؟» */
  indiceDepart: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  feedbackOk: string;
  feedbackErreur: string;
}

export interface QuestionGrille025 {
  cle: string;
  partieIndex: number;
  consigneIndex: number;
  texteConsigne: string;
  verbe: VerbeConsigne;
  pointsMax: number;
  criteres: CritereBareme[];
}

export interface SectionGrille025 {
  partieIndex: number;
  titrePartie?: string;
  questions: QuestionGrille025[];
}

export interface Grille025Exercice {
  sujetId: string;
  exerciceNumero: 1 | 2 | 3;
  bareme: number;
  sections: SectionGrille025[];
  totalCriteres: number;
  totalPointsGrille: number;
}

export interface ScoreGrille025 {
  noteObtenue: number;
  bareme: number;
  coches: number;
  totalCriteres: number;
  parQuestion: Record<
    string,
    {
      obtenu: number;
      max: number;
      coches: number;
      total: number;
    }
  >;
}

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 997;
  }
  return h;
}

function melangerTroisOptions(
  bonne: string,
  piege1: string,
  piege2: string,
  seed: string,
): { options: [string, string, string]; bonneIndex: 0 | 1 | 2 } {
  const shift = hashSeed(seed) % 3;
  if (shift === 0) {
    return { options: [bonne, piege1, piege2], bonneIndex: 0 };
  }
  if (shift === 1) {
    return { options: [piege1, bonne, piege2], bonneIndex: 1 };
  }
  return { options: [piege1, piege2, bonne], bonneIndex: 2 };
}

/**
 * يبني الخطوة 1 «افهم المطلوب» لتمرين محدّد:
 * سؤال واحد واضح يكشف بدقّة ماذا يطلب السؤال دون مصطلحات ثقيلة + تلميح من جملة واحدة.
 */
export function construireMicroTache1Decodage(
  sujetId: string,
  exercice: ExerciceOfficiel,
): MicroTache1Decodage {
  const premierePartie = exercice.parties[0];
  const consigne =
    premierePartie?.consignes.find((c) => c.texte.trim().length > 0) ?? {
      verbe: exercice.numero === 1 ? ('عرّف' as VerbeConsigne) : ('استغلّ' as VerbeConsigne),
      texte: exercice.theme,
    };

  const guide = preparerBoussoleConsigne(consigne.verbe, consigne.texte);
  const texteComplet = `${consigne.verbe} ${consigne.texte}`;
  const estTexteScientifique = /نص[ًَّا]*\s*علمي/.test(texteComplet);
  const estSimple = guide.typeTache === 'simple' && !estTexteScientifique;
  const tacheBadge: 'إجابة مباشرة' | 'تحليل وربط' = estSimple
    ? 'إجابة مباشرة'
    : 'تحليل وربط';

  let bonne: string;
  let piege1: string;
  let piege2: string;
  let feedbackOk: string;
  let feedbackErreur: string;
  let indiceDepart: string;

  if (exercice.numero === 1) {
    if (estTexteScientifique) {
      bonne = 'نصّ علمي منظّم: مقدّمة بمشكل + عرض + خاتمة.';
      piege1 = 'رؤوس أقلام مبعثرة بلا مقدّمة ولا مشكل علمي.';
      piege2 = 'تحليل منحنيات واقتراح فرضية تجريبية.';
      feedbackOk = 'ممتاز! هيكلة النصّ العلمي تضمن 0.50 ن قبل العرض.';
      feedbackErreur = 'المطلوب نصّ علمي مهيكَل (مقدّمة بإشكال + عرض + خاتمة).';
      indiceDepart = 'انظر لأول كلمة في السؤال: إذا طلب «نصًّا علميًا» فابدأ دائمًا بمقدّمة ومشكل.';
    } else if (estSimple) {
      bonne = 'إجابة مباشرة ومضبوطة بالمصطلح أو الرمز العلمي.';
      piege1 = 'كتابة نصّ طويل بمقدّمة ومشكل علمي وخاتمة.';
      piege2 = 'اقتراح فرضية تجريبية والمصادقة عليها بالوثائق.';
      feedbackOk = 'دقيق! هذا السؤال يطلب المصطلح أو التسمية مباشرةً.';
      feedbackErreur = 'هذا سؤال مباشر: لا تكتب نصًّا طويلًا، أجب بالكلمة الدقيقة فقط.';
      indiceDepart = `ركّز على الفعل «${guide.verbePrincipal}» في بداية السؤال: جوابه قصير ومباشر من الوثيقة أو الدرس.`;
    } else {
      bonne = 'ربط مكتسبات الدرس الدقيقة بمعطى الوثيقة.';
      piege1 = 'نسخ نصّ السند كما هو دون مصطلحات علمية.';
      piege2 = 'سرد كلّ الدرس دون فرز ما يطلبه السؤال.';
      feedbackOk = 'أحسنت! الربط بين الوثيقة والدرس هو مفتاح العلامة الكاملة.';
      feedbackErreur = 'لا تنسخ السند ولا تحشُ الدرس؛ اربط فكرة الدرس بمعطى الوثيقة.';
      indiceDepart = 'حدّد الظاهرة الظاهرة في الوثيقة أوّلًا، ثمّ اربطها بالآلية الموافقة من الدرس.';
    }
  } else if (exercice.numero === 2) {
    bonne = 'تحليل كلّ شكل بأرقامه + استنتاج، ثمّ الربط.';
    piege1 = 'التفسير المباشر من الدرس دون قراءة أرقام الوثيقة.';
    piege2 = 'وصف سطحي للمنحنى دون استنتاج ولا ربط.';
    feedbackOk = 'في الصميم! الترتيب الذهبي: تحليل ← استنتاج ← ربط.';
    feedbackErreur = 'ابدأ دائمًا بقراءة أرقام كلّ شكل واستنتاجه قبل التفسير أو الربط.';
    indiceDepart = 'افتح الوثيقة وقارن بين حالتي البداية والنهاية بالأرقام قبل أن تشرح السبب.';
  } else {
    bonne = 'فرضية وجيهة من الجزء 1 ← مصادقة بالأدلّة ← تركيب.';
    piege1 = 'فرضية عامّة من الدرس دون دليل من الوثيقة 1.';
    piege2 = 'وصف الوثيقة الأولى فقط دون مصادقة على الفرضية.';
    feedbackOk = 'ممتاز! التسلسل الصحيح: فرضية ← مصادقة بأدلّة الوثائق ← تركيب.';
    feedbackErreur = 'التمرين الثالث يطلب فرضية مبرّرة بالوثيقة 1 ثمّ المصادقة عليها بأدلّة الجزء 2.';
    indiceDepart = 'ابحث في الجزء 1 عن الخلل أو الظاهرة الغامضة؛ منها تصوغ الفرضية الوجيهة.';
  }

  const { options, bonneIndex } = melangerTroisOptions(
    bonne,
    piege1,
    piege2,
    `${sujetId}:e${exercice.numero}:mt1`,
  );

  return {
    id: `${sujetId}:e${exercice.numero}:mt1`,
    question: 'ماذا يطلب السؤال بدقّة؟',
    consigneCible: consigne.texte,
    verbeBadge: guide.verbePrincipal,
    tacheBadge,
    indiceDepart,
    options,
    bonneIndex,
    feedbackOk,
    feedbackErreur,
  };
}

/**
 * يبني شبكة التصحيح الرسمي 0.25 ن لتمرين كامل بحيث:
 *  - لكلّ تعليمة بنود بمضاعفات 0.25 ن يساوي مجموعها بدقّة سلّم التعليمة الرسمي.
 *  - يساوي مجموع بنود التمرين بدقّة سلّم التمرين (5 ن أو 7 ن أو 8 ن، أو السلّم المعدَّل في التصحيح).
 */
export function construireGrille025Exercice(
  sujet: SujetOfficiel,
  exercice: ExerciceOfficiel,
): Grille025Exercice {
  const corrige = corrigeDe(sujet.id);
  const exCorr = corrige?.exercices.find((x) => x.numero === exercice.numero);
  const baremeCible = arrondirQuart(exCorr?.baremeCorrige ?? exercice.bareme);

  interface RawQuestion {
    cle: string;
    partieIndex: number;
    consigneIndex: number;
    texteConsigne: string;
    verbe: VerbeConsigne;
    attendu: string[];
    pointsBruts: number | undefined;
  }

  const brutes: RawQuestion[] = [];

  exercice.parties.forEach((partie, pi) => {
    const pCorr = exCorr?.parties[pi];
    partie.consignes.forEach((c, ci) => {
      const rep = pCorr?.reponses.find((r) => r.consigne === ci) ?? pCorr?.reponses[ci];
      const cle = `${sujet.id}-e${exercice.numero}-p${pi}-c${ci}`;
      const attendu =
        rep && rep.attendu.length > 0
          ? rep.attendu
          : [`إجابة نموذجية دقيقة ومعلَّلة للتعليمة: ${c.texte}`];
      brutes.push({
        cle,
        partieIndex: pi,
        consigneIndex: ci,
        texteConsigne: c.texte,
        verbe: c.verbe,
        attendu,
        pointsBruts: rep?.points,
      });
    });
  });

  // إذا كانت بعض الأسئلة في الأرشيف القديم بلا تنقيط صريح، نوزّع الرصيد المتبقّي بدقّة 0.25 ن
  const quartsCible = Math.max(0, Math.round(baremeCible * 4));
  let quartsFixes = 0;
  const sansPoints: RawQuestion[] = [];
  for (const q of brutes) {
    if (typeof q.pointsBruts === 'number') {
      quartsFixes += Math.max(0, Math.round(q.pointsBruts * 4));
    } else {
      sansPoints.push(q);
    }
  }

  const quartsParCle: Record<string, number> = {};
  for (const q of brutes) {
    if (typeof q.pointsBruts === 'number') {
      quartsParCle[q.cle] = Math.max(0, Math.round(q.pointsBruts * 4));
    }
  }

  if (sansPoints.length > 0) {
    const restant = Math.max(sansPoints.length, quartsCible - quartsFixes);
    const base = Math.floor(restant / sansPoints.length);
    let surplus = restant - base * sansPoints.length;
    for (const q of sansPoints) {
      const bonus = surplus > 0 ? 1 : 0;
      if (surplus > 0) surplus -= 1;
      quartsParCle[q.cle] = Math.max(1, base + bonus);
    }
  }

  const sectionsMap = new Map<number, SectionGrille025>();
  let totalCriteres = 0;
  let totalPointsGrille = 0;

  for (const q of brutes) {
    const pointsMax = (quartsParCle[q.cle] ?? 0) / 4;
    const criteres = genererCriteresBareme(q.cle, q.attendu, pointsMax);
    totalCriteres += criteres.length;
    totalPointsGrille = arrondirQuart(
      totalPointsGrille + criteres.reduce((s, c) => s + c.points, 0),
    );

    const existing = sectionsMap.get(q.partieIndex);
    const questionObj: QuestionGrille025 = {
      cle: q.cle,
      partieIndex: q.partieIndex,
      consigneIndex: q.consigneIndex,
      texteConsigne: q.texteConsigne,
      verbe: q.verbe,
      pointsMax,
      criteres,
    };

    if (existing) {
      existing.questions.push(questionObj);
    } else {
      sectionsMap.set(q.partieIndex, {
        partieIndex: q.partieIndex,
        titrePartie: exercice.parties[q.partieIndex]?.titre,
        questions: [questionObj],
      });
    }
  }

  return {
    sujetId: sujet.id,
    exerciceNumero: exercice.numero,
    bareme: totalPointsGrille > 0 ? totalPointsGrille : baremeCible,
    sections: [...sectionsMap.values()].sort((a, b) => a.partieIndex - b.partieIndex),
    totalCriteres,
    totalPointsGrille,
  };
}

/**
 * يحسب النقطة الحقيقية للتمرين بمضاعفات 0.25 ن انطلاقًا من البنود المؤشّر عليها،
 * مع دعم الرجعية للمفاتيح القديمة (-pt-k) إن وُجدت في تخزين التلميذ.
 */
export function calculerScoreGrille025(
  grille: Grille025Exercice,
  pointsCoches: Record<string, boolean>,
): ScoreGrille025 {
  const parQuestion: ScoreGrille025['parQuestion'] = {};
  let noteObtenue = 0;
  let coches = 0;

  for (const sec of grille.sections) {
    for (const q of sec.questions) {
      let qObtenu = 0;
      let qCoches = 0;
      for (let i = 0; i < q.criteres.length; i++) {
        const crit = q.criteres[i];
        const legacyCle = `${q.cle}-pt-${i}`;
        if (pointsCoches[crit.id] || pointsCoches[legacyCle]) {
          qObtenu = arrondirQuart(qObtenu + crit.points);
          qCoches += 1;
        }
      }
      qObtenu = Math.min(q.pointsMax, qObtenu);
      parQuestion[q.cle] = {
        obtenu: qObtenu,
        max: q.pointsMax,
        coches: qCoches,
        total: q.criteres.length,
      };
      noteObtenue = arrondirQuart(noteObtenue + qObtenu);
      coches += qCoches;
    }
  }

  return {
    noteObtenue: Math.min(grille.bareme, noteObtenue),
    bareme: grille.bareme,
    coches,
    totalCriteres: grille.totalCriteres,
    parQuestion,
  };
}
