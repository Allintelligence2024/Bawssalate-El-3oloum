// src/data/glossaireMoustakchif.ts
// المعجم السقراطي السريع لـ «المستكشف» — فصحى كاملة 100%، بلا تكرار لبيانات الدروس:
// يجمع:
//   1) عقود الأفعال العلمية العشرة الرسمية في البكالوريا (يُطلب / يُمنع)
//   2) المصطلحات الخارجة عن المنهاج المقرّر (موسومة بوضوح: «غير ممتحن فيه»)
//   3) بحث ديناميكي مباشر في `GLOSSAIRE` (140+ مصطلح عربي ↔ فرنسي) و`LESSON_GOLD_SUMMARIES`
//   4) سؤال سقراطي واحد قبل كشف الجواب + حكم عادل في سطر واحد (`verdictEssai`) + زر «اشرح لي».

import { GLOSSAIRE } from './glossaire';
import { LESSON_GOLD_SUMMARIES, type LessonGoldSummary } from './lessonGoldSummaries';
import { VERBES_ADAIYA_26 } from './methodologie/kitfiMethodo';
import { titreLecon, uniteDeLecon } from './programme';
import {
  detecterStuffing,
  normalizeAr,
  sansAl,
  scoreCorrespondance,
  tokenAffirme,
  tokenizeAr,
} from '../utils/arabeNormalisation';

export type TypeEntreeGlossaire = 'verbe' | 'hors_programme' | 'terme_programme';

export interface EntreeGlossaireMoustakchif {
  id: string;
  type: TypeEntreeGlossaire;
  termeAr: string;
  termeFr?: string;
  /** سؤال سقراطي قصير يُطرح قبل كشف الشرح */
  questionSocratiqueAr: string;
  /** الكلمات المفتاحية التي تُثبت محاولة صحيحة أو قريبة */
  motsClesAttendus: string[];
  /** الشرح النهائي بالفصحى */
  definitionAr: string;
  /** خاص بعقود الأفعال العلمية */
  exigeAr?: string;
  interditAr?: string;
  /** وسم «غير ممتحن فيه» عند الاقتضاء */
  horsProgrammeNoteAr?: string;
  /** الدرس المرتبط داخل التطبيق لفتحه مباشرة */
  lessonId?: string;
  lessonTitreAr?: string;
  uniteTitreAr?: string;
}

export interface ContratVerbeBac {
  id: string;
  verbeAr: string;
  alias: string[];
  questionSocratiqueAr: string;
  exigeAr: string;
  interditAr: string;
  motsClesAttendus: string[];
}

/** عقود الأفعال العلمية العشرة الرسمية في بكالوريا علوم الطبيعة والحياة */
export const CONTRATS_VERBES: ContratVerbeBac[] = [
  {
    id: 'v_analyser',
    verbeAr: 'حلّل',
    alias: ['حلل', 'التحليل', 'تحليل', 'analyser', 'analyse'],
    questionSocratiqueAr: 'قبل أن أكشف العقد: هل يطلب الفعل «حلّل» ذكر السبب العلمي، أم قراءة معطيات الوثيقة وربطها؟',
    exigeAr: 'تعريف الوثيقة، تفكيك التغيّرات بدقّة بالأرقام والوحدات، ثم الخروج بعلاقة واستنتاج موجز.',
    interditAr: 'يُمنع القفز إلى التفسير بآليات الدرس أو كتابة «لأنّ» أو «يدلّ على» داخل التحليل.',
    motsClesAttendus: ['وثيقه', 'معطيات', 'ارقام', 'قراءه', 'تغير', 'وصف', 'علاقه', 'استنتاج'],
  },
  {
    id: 'v_interpreter',
    verbeAr: 'فسّر',
    alias: ['فسر', 'التفسير', 'تفسير', 'interpreter', 'expliquer'],
    questionSocratiqueAr: 'سؤال سريع: ما الذي يميّز «فسّر» عن «صِف» أو «حلّل» في ورقة الإجابة؟',
    exigeAr: 'الإجابة عن «لماذا وكيف حدثت النتيجة؟» بربط الملاحظة بالسبب والآلية العلمية الدقيقة من مكتسباتك.',
    interditAr: 'يُمنع الاكتفاء بوصف المنحنى دون ذكر السبب أو الآلية البيولوجية المفسِّرة.',
    motsClesAttendus: ['سبب', 'اليه', 'لماذا', 'مكتسبات', 'نتيجه', 'ربط'],
  },
  {
    id: 'v_deduire',
    verbeAr: 'استنتج',
    alias: ['استنتاج', 'الاستنتاج', 'ماذا تستنتج', 'deduire', 'conclure'],
    questionSocratiqueAr: 'في جملة واحدة: كيف تكون صياغة «الاستنتاج» المقبولة لدى المصحّح؟',
    exigeAr: 'صياغة قاعدة علمية موجزة ومباشرة تُستخلَص منطقيًّا من نتائج الوثيقة أو التحليل السابق.',
    interditAr: 'يُمنع إعادة سرد تفاصيل التجربة أو كتابة فقرة طويلة بلا فكرة حاسمة.',
    motsClesAttendus: ['قاعده', 'موجز', 'مختصر', 'خلاصه', 'نتيجه', 'فكره', 'مباشره'],
  },
  {
    id: 'v_comparer',
    verbeAr: 'قارن',
    alias: ['المقارنة', 'مقارنة', 'قارن بين', 'comparer'],
    questionSocratiqueAr: 'عندما يُطلب منك «قارن»، هل تكتفي بذكر الاختلافات فقط أم هناك عنصر ثانٍ واجب؟',
    exigeAr: 'استخراج أوجه التشابه وأوجه الاختلاف معًا بدقّة، مدعّمة بقيم الوثيقة، ثم الخروج باستنتاج عند اللزوم.',
    interditAr: 'يُمنع وصف كل حالة على حدة دون ربط مباشر بأدوات المقارنة (بينما، في حين، أكثر من…).',
    motsClesAttendus: ['تشابه', 'اختلاف', 'مقارنه', 'فرق', 'بينما'],
  },
  {
    id: 'v_decrire',
    verbeAr: 'صِف',
    alias: ['صف', 'الوصف', 'وصف', 'decrire'],
    questionSocratiqueAr: 'في فعل «صِف»، ما هو الحدّ الذي يجب أن تتوقّف عنده ولا تتجاوزه؟',
    exigeAr: 'ترجمة ما تراه العين في الوثيقة (ارتفاع، ثبات، انخفاض، شكل، موقع) بقيم عددية ووحدات دقيقة.',
    interditAr: 'يُمنع إدخال التفسير أو السبب العلمي داخل الوصف.',
    motsClesAttendus: ['ملاحظه', 'تغير', 'ارقام', 'ارتفاع', 'انخفاض', 'ثبات', 'بلا سبب'],
  },
  {
    id: 'v_expliquer',
    verbeAr: 'اشرح / وضّح',
    alias: ['اشرح', 'وضح', 'وضّح', 'الشرح', 'التوضيح', 'بيّن', 'بين'],
    questionSocratiqueAr: 'ما الشرط الأساسي لبناء إجابة كاملة عند الفعل «اشرح» أو «وضّح»؟',
    exigeAr: 'بناء تسلسل سببي مترابط يدمج معطيات الوثائق مع معارف الدرس خطوة بعد خطوة حتى الوصول إلى النتيجة.',
    interditAr: 'يُمنع سرد نقاط منفصلة دون روابط سببية واضحة («مما يؤدي إلى»، «فينتج عن ذلك»).',
    motsClesAttendus: ['تسلسل', 'سببي', 'خطوات', 'ربط', 'اليه', 'وثائق'],
  },
  {
    id: 'v_proposer_hypothese',
    verbeAr: 'اقترح فرضية',
    alias: ['فرضية', 'فرضيات', 'اقترح فرضيات', 'hypothese'],
    questionSocratiqueAr: 'ما الصفة التي تجعل «الفرضية» العلمية مقبولة وقابلة للتنقيط في البكالوريا؟',
    exigeAr: 'صياغة تفسير مؤقّت ومنطقي قابل للاختبار التجريبي، متوافق مع معطيات السند وبجملة علمية تصريحية سببية واضحة.',
    interditAr: 'يُمنع تقديم فرضية مستحيلة علميًّا، أو استعمال صيغ التردّد غير العلمية، أو استباق معطيات الجزء الثاني.',
    motsClesAttendus: ['تفسير', 'موقت', 'اختبار', 'منطقي', 'سببي', 'تصريحية'],
  },
  {
    id: 'v_verifier_hypothese',
    verbeAr: 'صادق على الفرضية',
    alias: ['صادق', 'تحقق من الفرضية', 'المصادقة', 'valider hypothese'],
    questionSocratiqueAr: 'هل تكفي عبارة «إذن الفرضية صحيحة» للمصادقة على فرضية؟ وما الذي ينقصها؟',
    exigeAr: 'مقابلة الفرضية المقترحة بالدليل التجريبي الجديد من الوثائق، ثم التصريح الصريح بصحّتها أو نفيها مع التعليل.',
    interditAr: 'يُمنع إعلان صحّة الفرضية أو خطئها دون ربطها الصريح بدليل الوثيقة.',
    motsClesAttendus: ['دليل', 'وثيقه', 'تثبت', 'تنفي', 'مقابله', 'تعليل', 'صحه'],
  },
  {
    id: 'v_justifier',
    verbeAr: 'علّل / برّر',
    alias: ['علل', 'برر', 'التعليل', 'التبرير', 'justifier'],
    questionSocratiqueAr: 'عندما يُطلب منك «علّل»، ما نوع الحجّة التي ينتظرها المصحّح؟',
    exigeAr: 'تقديم الحجّة العلمية أو الدليل التجريبي المحدّد الذي يُثبت صحّة العبارة أو الاختيار المطروح.',
    interditAr: 'يُمنع إعادة صياغة السؤال نفسه بصيغة أخرى على أنّه تعليل.',
    motsClesAttendus: ['حجه', 'دليل', 'اثبات', 'سبب', 'برهان'],
  },
  {
    id: 'v_schematiser',
    verbeAr: 'نمذج / أنجز رسمًا تخطيطيًّا وظيفيًّا',
    alias: ['رسم تخطيطي', 'نمذج', 'مخطط', 'رسم وظيفي', 'schema'],
    questionSocratiqueAr: 'ما العناصر الثلاثة التي لا يجوز نسيانها في أي رسم تخطيطي وظيفي في البكالوريا؟',
    exigeAr: 'رسم واضح ومقروء يتضمّن: عنوانًا دقيقًا، بيانات كاملة، وأسهمًا تبيّن اتجاه الآلية الوظيفية مع مفتاح عند الحاجة.',
    interditAr: 'يُمنع ترك الرسم بلا عنوان أو بلا أسهم وظيفية أو رسم أشكال فنية معقّدة تستهلك الوقت.',
    motsClesAttendus: ['عنوان', 'بيانات', 'اسهم', 'مفتاح', 'وظيفي'],
  },
];

/** مصطلحات يكثر سؤال التلاميذ عنها لكنها غير مقرّرة في امتحان البكالوريا الجزائري (3AS SVT) */
export interface EntreeHorsProgramme {
  id: string;
  termeAr: string;
  termeFr: string;
  alias: string[];
  questionSocratiqueAr: string;
  definitionAr: string;
  horsProgrammeNoteAr: string;
  motsClesAttendus: string[];
}

export const NON_EXIGIBLES: EntreeHorsProgramme[] = [
  {
    id: 'hp_complement',
    termeAr: 'جملة المتمّم',
    termeFr: 'Système du complément',
    alias: ['المتمم', 'متمم', 'complement', 'البروتينات المتممة'],
    questionSocratiqueAr: 'توقّف لحظة: هل تفاصيل شلال بروتينات المتمّم (C1..C9) مطلوبة للحفظ في البكالوريا الجزائرية؟',
    definitionAr:
      'جملة المتمّم مجموعة بروتينات مصلية تساهم في تحلّل الخلايا المستهدفة بعد تثبّت الأجسام المضادة، لكن تفاصيل مساراتها غير مطلوبة في المنهاج؛ يكفي التركيز على تشكّل المعقّد المناعي والبلعمة والانحلال بالبرفورين.',
    horsProgrammeNoteAr: 'غير ممتحن فيه — تفاصيل شلال المتمّم خارج المقرّر الرسمي للبكالوريا الجزائرية.',
    motsClesAttendus: ['خارج', 'غير', 'مقرر', 'بلعمه', 'معقد', 'مناعي'],
  },
  {
    id: 'hp_epissage_alternatif',
    termeAr: 'التضفير البديل المتقدّم',
    termeFr: 'Épissage alternatif avancé',
    alias: ['التضفير البديل', 'السبلايسوسوم', 'spliceosome', 'epissage alternatif'],
    questionSocratiqueAr: 'في وحدة تركيب البروتين: ما القدر المطلوب فقط حول الإنترونات والإكسونات في البكالوريا؟',
    definitionAr:
      'يُكتفى في المقرّر بفكرة نضج الـ ARNm الأولي بحذف القطع غير الدالة (الإنترونات) وربط القطع الدالة (الإكسونات)؛ أما آليات السبلايسوسوم المعقّدة والتضفير البديل التفصيلي فغير مطلوبة.',
    horsProgrammeNoteAr: 'غير ممتحن فيه — آليات التضفير الجزيئي المتقدّم خارج المقرّر الرسمي.',
    motsClesAttendus: ['انترونات', 'اكسونات', 'نضج', 'حذف', 'غير مقرر'],
  },
  {
    id: 'hp_cycle_krebs_detail',
    termeAr: 'تفاصيل إنزيمات حلقة كريبس',
    termeFr: 'Enzymes détaillées du cycle de Krebs',
    alias: ['اسماء انزيمات كريبس', 'سكسينات', 'فومارات', 'أوكسالوأسيتات', 'oxaloacetate'],
    questionSocratiqueAr: 'هل يطلب مصحّح البكالوريا حفظ أسماء المركّبات الوسطية الثمانية في حلقة كريبس؟',
    definitionAr:
      'المطلوب في التنفّس الخلوي هو فهم المراحل الكبرى (التحلّل السكري، حلقة كريبس، الفسفرة التأكسدية)، مقارّها، والمردود الطاقوي والنواتج الأساسية (CO₂، نواقل مرجَعة، ATP) دون حفظ أسماء الإنزيمات والمركّبات الوسطية التفصيلية.',
    horsProgrammeNoteAr: 'غير ممتحن فيه — حفظ المركّبات الوسطية الدقيقة لحلقة كريبس خارج المقرّر.',
    motsClesAttendus: ['مراحل', 'مقر', 'atp', 'نواقل', 'غير مطلوب'],
  },
  {
    id: 'hp_operon_lac',
    termeAr: 'الأوبيرون لاكتوز (Opéron Lac)',
    termeFr: 'Opéron lactose',
    alias: ['اوبيرون', 'operon', 'operon lac', 'لاكتوز اوبيرون'],
    questionSocratiqueAr: 'هل تنظيم التعبير المورثي لدى البكتيريا عبر الأوبيرون جزء من منهاج 3 ثانوي علوم تجريبية؟',
    definitionAr:
      'الأوبيرون لاكتوز نموذج لتنظيم التعبير المورثي في بدائيات النوى، وهو غير مدرج في برنامج السنة الثالثة ثانوي علوم تجريبية بالجزائر.',
    horsProgrammeNoteAr: 'غير ممتحن فيه — الأوبيرون البكتيري خارج منهاج البكالوريا الجزائرية.',
    motsClesAttendus: ['خارج', 'غير', 'مقرر', 'بكتيريا'],
  },
];

/** 14 مرادفًا واختصارًا شائعًا يكتبها التلاميذ في البحث السريع */
const ALIAS_COURANTS: Record<string, string> = {
  arnm: 'الاستنساخ',
  arnt: 'الترجمة',
  adn: 'المورثة',
  dna: 'المورثة',
  rna: 'الاستنساخ',
  cmh: 'المعقد CMH',
  hla: 'المعقد CMH',
  lt4: 'اللمفاويات LT4',
  lt8: 'اللمفاويات LT8',
  ltc: 'اللمفاويات LTc',
  lb: 'اللمفاويات LB',
  ppse: 'كمون بعد مشبكي تنبيهي',
  ppsi: 'كمون بعد مشبكي تثبيطي',
  atp: 'الكرية المذنبة',
};

function trouverLeconPourTerme(termeAr: string): LessonGoldSummary | null {
  const norm = sansAl(termeAr);
  if (!norm) return null;
  let meilleur: { lecon: LessonGoldSummary; score: number } | null = null;

  for (const lecon of Object.values(LESSON_GOLD_SUMMARIES)) {
    let score = 0;
    for (const v of lecon.vocabulary) {
      const vn = sansAl(v);
      if (vn === norm) {
        score = Math.max(score, 1);
      } else if (vn.includes(norm) || norm.includes(vn)) {
        score = Math.max(score, 0.85);
      }
    }
    if (score < 0.8) {
      const textScore = scoreCorrespondance(
        termeAr,
        `${titreLecon(lecon.lessonId)} ${lecon.missionAr} ${lecon.mechanismAr.join(' ')}`,
      );
      score = Math.max(score, textScore * 0.75);
    }
    if (score >= 0.45 && (!meilleur || score > meilleur.score)) {
      meilleur = { lecon, score };
    }
  }
  return meilleur?.lecon ?? null;
}

/** البحث في المعجم السقراطي: أفعال البكالوريا → غير الممتحن فيه → Glossaire AR/FR → الملخّصات الذهبية */
export function chercherMotGlossaire(requeteBrute: string): EntreeGlossaireMoustakchif | null {
  const brut = requeteBrute.trim();
  if (!brut) return null;
  const norm = normalizeAr(brut);
  const redirige = ALIAS_COURANTS[norm] ?? brut;
  const normEff = normalizeAr(redirige);

  // 1) عقود الأفعال العلمية المرجعية + باقي الأفعال الأدائية الـ 26 الموحّدة
  for (const v of CONTRATS_VERBES) {
    const cibles = [v.verbeAr, ...v.alias].map(normalizeAr);
    if (cibles.some((c) => c === normEff || normEff.includes(c) || c.includes(normEff))) {
      return {
        id: v.id,
        type: 'verbe',
        termeAr: v.verbeAr,
        questionSocratiqueAr: v.questionSocratiqueAr,
        motsClesAttendus: v.motsClesAttendus,
        definitionAr: `يُطلب منك: ${v.exigeAr}`,
        exigeAr: v.exigeAr,
        interditAr: v.interditAr,
      };
    }
  }

  for (const v26 of VERBES_ADAIYA_26) {
    const formes = [
      v26.verbe,
      ...v26.verbe.split('/').map((s) => s.trim()),
    ].map(normalizeAr).filter((s) => s.length >= 2);
    if (
      formes.some(
        (f) => f === normEff || (normEff.length >= 2 && (f.includes(normEff) || normEff.includes(f))),
      )
    ) {
      return {
        id: `v26_${v26.id}`,
        type: 'verbe',
        termeAr: v26.verbe,
        questionSocratiqueAr: `قبل كشف العقد: ما المطلوب بدقّة عند ورود الفعل «${v26.verbe}» في تعليمة البكالوريا؟`,
        motsClesAttendus: tokenizeAr(v26.roleExact, true).slice(0, 8),
        definitionAr: `يُطلب منك: ${v26.roleExact}`,
        exigeAr: v26.roleExact,
        interditAr: `تجنّب الصياغة المرفوضة: ${v26.formuleInterdite}`,
      };
    }
  }

  // 2) المصطلحات غير الممتحن فيها
  for (const hp of NON_EXIGIBLES) {
    const cibles = [hp.termeAr, hp.termeFr, ...hp.alias].map(normalizeAr);
    if (cibles.some((c) => c === normEff || normEff.includes(c) || (normEff.length >= 3 && c.includes(normEff)))) {
      return {
        id: hp.id,
        type: 'hors_programme',
        termeAr: hp.termeAr,
        termeFr: hp.termeFr,
        questionSocratiqueAr: hp.questionSocratiqueAr,
        motsClesAttendus: hp.motsClesAttendus,
        definitionAr: hp.definitionAr,
        horsProgrammeNoteAr: hp.horsProgrammeNoteAr,
      };
    }
  }

  // 3) المسرد الثنائي الموجود أصلًا في التطبيق (`src/data/glossaire.ts`) + ربطه بالملخّص الذهبي
  let meilleurTerme: { ar: string; fr: string; score: number } | null = null;
  for (const t of GLOSSAIRE) {
    const cibles = [t.ar, t.fr, ...(t.alias ?? [])];
    let s = 0;
    for (const c of cibles) {
      const cn = normalizeAr(c);
      if (cn === normEff || sansAl(cn) === sansAl(normEff)) {
        s = 1;
        break;
      }
      if (normEff.length >= 3 && (cn.includes(normEff) || normEff.includes(cn))) {
        s = Math.max(s, 0.82);
      } else {
        s = Math.max(s, scoreCorrespondance(redirige, c));
      }
    }
    if (s >= 0.5 && (!meilleurTerme || s > meilleurTerme.score)) {
      meilleurTerme = { ar: t.ar, fr: t.fr, score: s };
    }
  }

  if (meilleurTerme) {
    const lecon = trouverLeconPourTerme(meilleurTerme.ar);
    const unite = lecon ? uniteDeLecon(lecon.lessonId) : undefined;
    const definitionAr = lecon
      ? `${lecon.mechanismAr.slice(0, 2).join('، ')}. ${lecon.evidenceAr ? `الدليل الوثائقي: ${lecon.evidenceAr}` : ''}`.trim()
      : `مصطلح مقرّر في البرنامج (بالفرنسية: ${meilleurTerme.fr}). راجعه ضمن سياق الدرس في «مساري».`;

    const motsCles = lecon
      ? [...lecon.vocabulary.flatMap((w) => tokenizeAr(w, true)), ...tokenizeAr(lecon.mechanismAr[0] ?? '', true)].slice(0, 10)
      : tokenizeAr(meilleurTerme.ar, true);

    return {
      id: `gl_${normalizeAr(meilleurTerme.ar)}`,
      type: 'terme_programme',
      termeAr: meilleurTerme.ar,
      termeFr: meilleurTerme.fr,
      questionSocratiqueAr: lecon
        ? `قبل أن أعرض الشرح: ما الفكرة الأساسية التي تتذكّرها عن «${meilleurTerme.ar}» في درس «${titreLecon(lecon.lessonId)}»؟`
        : `قبل أن أعرض الشرح: في أي آلية أو وحدة يظهر مصطلح «${meilleurTerme.ar}»؟`,
      motsClesAttendus: motsCles,
      definitionAr,
      lessonId: lecon?.lessonId,
      lessonTitreAr: lecon ? titreLecon(lecon.lessonId) : undefined,
      uniteTitreAr: unite ? unite.titre : undefined,
    };
  }

  // 4) البحث المباشر في الملخّصات الذهبية للدروس
  const leconDirecte = trouverLeconPourTerme(redirige);
  if (leconDirecte) {
    const unite = uniteDeLecon(leconDirecte.lessonId);
    const titre = titreLecon(leconDirecte.lessonId);
    return {
      id: `lec_${leconDirecte.lessonId}`,
      type: 'terme_programme',
      termeAr: titre,
      questionSocratiqueAr: leconDirecte.recallQuestionAr || `قبل الشرح: ماذا تتذكّر عن «${titre}»؟`,
      motsClesAttendus: [
        ...leconDirecte.vocabulary.flatMap((w) => tokenizeAr(w, true)),
        ...tokenizeAr(leconDirecte.mechanismAr[0] ?? '', true),
      ].slice(0, 10),
      definitionAr: `${leconDirecte.mechanismAr.slice(0, 3).join(' — ')}.`,
      lessonId: leconDirecte.lessonId,
      lessonTitreAr: titre,
      uniteTitreAr: unite?.titre,
    };
  }

  return null;
}

export type TypeVerdict = 'juste' | 'proche' | 'a_revoir' | 'ne_sait_pas' | 'stuffing';

export interface VerdictEssai {
  type: TypeVerdict;
  messageAr: string;
}

/** تقييم محاولة التلميذ في سطر واحد صادق وعادل (مع كشف النفي وحشو الكلمات) */
export function verdictEssai(entree: EntreeGlossaireMoustakchif, essaiBrut: string): VerdictEssai {
  const essai = essaiBrut.trim();
  const norm = normalizeAr(essai);

  if (
    !essai ||
    norm === 'لا اعرف' ||
    norm === 'لا ادري' ||
    norm === 'ماعرفتش' ||
    norm === 'نسيت' ||
    norm === 'اشرح لي'
  ) {
    return {
      type: 'ne_sait_pas',
      messageAr: 'لا بأس إطلاقًا؛ قول «لا أعرف» بداية صادقة للتثبيت. إليك الشرح المختصر بوضوح:',
    };
  }

  if (detecterStuffing(essai)) {
    return {
      type: 'stuffing',
      messageAr: 'تجنّب سرد كلمات متتالية دون ربط؛ الفكرة العلمية الواحدة الواضحة أدقّ. راجع الصياغة أدناه:',
    };
  }

  let hits = 0;
  for (const mot of entree.motsClesAttendus) {
    if (tokenAffirme(essai, mot)) {
      hits += 1;
    }
  }

  if (hits >= 2 || (entree.motsClesAttendus.length <= 2 && hits >= 1)) {
    return {
      type: 'juste',
      messageAr: 'أحسنت! لامستَ جوهر الفكرة بدقّة. إليك الصياغة الكاملة لتثبيتها:',
    };
  }

  if (hits === 1) {
    return {
      type: 'proche',
      messageAr: 'اقتربتَ من المعنى الصحيح! لنُكمل الحلقة الناقصة بالصياغة الدقيقة أدناه:',
    };
  }

  return {
    type: 'a_revoir',
    messageAr: 'محاولة تُحسب لك لأنها توقظ الذاكرة — قارن فكرتك بالشرح المرجعي أدناه:',
  };
}

/** اقتراحات جاهزة للعرض الفوري في المعجم السقراطي السريع */
export const SUGGESTIONS_GLOSSAIRE: string[] = [
  'حلّل',
  'فسّر',
  'استنتج',
  'الاستنساخ',
  'الإنزيم',
  'المشبك',
  'التعرّف المزدوج',
];
