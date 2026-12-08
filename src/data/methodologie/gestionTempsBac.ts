// الفكرة D (المرحلة 3): المنطق النقي لـ «بوصلة وقت قاعة الامتحان وقرار الورقة»
// مستوحى مباشرة من نصائح الأستاذ شاوش (توزيع 4سا30 / 3سا30 · قاعدة 5-7-8 · التعامل مع التأخّر)
// والأستاذة سارة (إدارة التوتّر، اختيار الموضوع خلال أول 30د، والـ 10 دقائق الذهبية لإنقاذ +1.25ن).

import type { FiliereBac } from './kitfiVague1';
import type { CategorieIdeeBac } from './moustakchifMethodo';

export interface TrancheTempsBac {
  id: string;
  label: string;
  minutesBase: number;
  minutesAjustees: number;
  objectif: string;
  estUrgence?: boolean;
}

export interface PlanTempsBacCalcule {
  filiere: FiliereBac;
  dureeTotaleMin: number;
  retardMin: number;
  tranches: TrancheTempsBac[];
  conseilMoustakchif: string;
  niveauAlerte: 'calme' | 'vigilance' | 'sauvetage';
}

export interface OptionDecisionTemps {
  id: string;
  texte: string;
  estCorrect: boolean;
  feedback: string;
}

export interface ScenarioTempsBac {
  id: string;
  momentHorloge: string;
  sourceProf: string;
  titre: string;
  situation: string;
  question: string;
  options: OptionDecisionTemps[];
  regleOr: string;
  ideeVault: {
    id: string;
    categorie: CategorieIdeeBac;
    source: string;
    titre: string;
    regle: string;
  };
}

export const CLE_SCENARIOS_TEMPS = 'boussole_scenarios_temps_bac_v1';

/** حساب توزيع وقت قاعة الامتحان (4سا 30د علوم تجريبية / 3سا 30د رياضيات) مع خطة إنقاذ عند التأخّر */
export function calculerRepartitionTempsBac(
  filiere: FiliereBac,
  retardMinutes = 0,
): PlanTempsBacCalcule {
  const retard = Math.max(0, Math.min(45, Math.round(retardMinutes)));
  const dureeTotaleMin = filiere === 'se' ? 270 : 210;

  if (filiere === 'se') {
    // التوزيع الموحّد للعلوم التجريبية (270د = 4سا 30د: 20 اختيار + 45 ت1 + 75 ت2 + 105 ت3 + 25 مراجعة)
    const base = [
      { id: 'choix', label: 'اختيار الموضوع (الموضوع 1 أو 2)', minutesBase: 20, objectif: 'قراءة شاملة للوثائق الـ 3 قبل قرار واحد نهائي دون ندم.' },
      { id: 'ex1', label: 'التمرين 1 (5ن · استرجاع منظم)', minutesBase: 45, objectif: 'تسمية دقيقة للبيانات + نص علمي مركز (الطبيعي ثم الخلل).' },
      { id: 'ex2', label: 'التمرين 2 (7ن · استدلال علمي)', minutesBase: 75, objectif: 'استغلال الوثائق بالأرقام (شرط←نتيجة←استنتاج) + الربط.' },
      { id: 'ex3', label: 'التمرين 3 (8ن · مسعى علمي)', minutesBase: 105, objectif: 'فرضيات الجزء I + مصادقة تدريجية الجزء II + مخطّط/تركيب الجزء III.' },
      { id: 'rev', label: 'المراجعة الذهبية (إنقاذ +1.25ن)', minutesBase: 25, objectif: 'فحص الوحدات، العناوين، تأكيد/نفي الفرضيات، وتنظيم الورقة.' },
    ];

    // عند التأخّر: نقلّص بذكاء من هامش التمرين 2 و3 والاختيار دون المساس بالـ 10د الأخيرة للمراجعة
    const coupeChoix = Math.min(5, Math.floor(retard * 0.15));
    const coupeRev = Math.min(5, Math.floor(retard * 0.15));
    const reste = retard - coupeChoix - coupeRev;
    const coupeEx2 = Math.floor(reste * 0.45);
    const coupeEx3 = reste - coupeEx2;

    const tranches: TrancheTempsBac[] = base.map((t) => {
      let ajust = t.minutesBase;
      if (t.id === 'choix') ajust = t.minutesBase - coupeChoix;
      if (t.id === 'ex2') ajust = Math.max(55, t.minutesBase - coupeEx2);
      if (t.id === 'ex3') ajust = Math.max(85, t.minutesBase - coupeEx3);
      if (t.id === 'rev') ajust = Math.max(10, t.minutesBase - coupeRev);
      return {
        ...t,
        minutesAjustees: ajust,
        estUrgence: retard >= 20 && (t.id === 'ex2' || t.id === 'ex3'),
      };
    });

    const niveauAlerte = retard === 0 ? 'calme' : retard <= 20 ? 'vigilance' : 'sauvetage';
    const conseilMoustakchif =
      retard === 0
        ? 'إيقاعك مثالي (4سا 30د): التزم بسقف 45د للتمرين 1 حتى يصل التمرين 3 (8ن) مرتاحًا.'
        : retard <= 20
          ? `تأخّر ${retard}د قابل للتعويض بسهولة: اختصر الشرح الإنشائي في المسوّدة وحافظ على 10د الأخيرة للمراجعة.`
          : `خطة إنقاذ (${retard}د تأخّر): اكتب كلمات مفتاحية مركّزة بالأرقام في التمرين 2 و3 ولا تترك أيّ سؤال فارغًا — والمراجعة 10د خطّ أحمر!`;

    return { filiere, dureeTotaleMin, retardMin: retard, tranches, conseilMoustakchif, niveauAlerte };
  }

  // توزيع شعبة الرياضيات (210د = 3سا 30د · تمرينان 8ن + 12ن)
  const baseMath = [
    { id: 'choix', label: 'اختيار الموضوع (الموضوع 1 أو 2)', minutesBase: 20, objectif: 'تصفّح التمرينَين بدقة واختيار الموضوع الأوضح وثائقًا.' },
    { id: 'ex1', label: 'التمرين 1 (8ن · استرجاع ونص علمي)', minutesBase: 70, objectif: 'بيانات دقيقة + نص علمي مهيكل (مقدمة، عرض متسلسل، خاتمة).' },
    { id: 'ex2', label: 'التمرين 2 (12ن · مسعى علمي كامل)', minutesBase: 105, objectif: 'استغلال كلّ شكل بأرقامه + مصادقة واضحة + تركيب شامل.' },
    { id: 'rev', label: 'المراجعة الذهبية (إنقاذ +1.00ن)', minutesBase: 15, objectif: 'مراجعة الوحدات، الكلمات المفتاحية، والربط بالمشكل.' },
  ];

  const coupeChoix = Math.min(5, Math.floor(retard * 0.2));
  const coupeRev = Math.min(5, Math.floor(retard * 0.2));
  const reste = retard - coupeChoix - coupeRev;
  const coupeEx1 = Math.floor(reste * 0.4);
  const coupeEx2 = reste - coupeEx1;

  const tranches: TrancheTempsBac[] = baseMath.map((t) => {
    let ajust = t.minutesBase;
    if (t.id === 'choix') ajust = t.minutesBase - coupeChoix;
    if (t.id === 'ex1') ajust = Math.max(50, t.minutesBase - coupeEx1);
    if (t.id === 'ex2') ajust = Math.max(80, t.minutesBase - coupeEx2);
    if (t.id === 'rev') ajust = Math.max(10, t.minutesBase - coupeRev);
    return {
      ...t,
      minutesAjustees: ajust,
      estUrgence: retard >= 20 && t.id === 'ex2',
    };
  });

  const niveauAlerte = retard === 0 ? 'calme' : retard <= 20 ? 'vigilance' : 'sauvetage';
  const conseilMoustakchif =
    retard === 0
      ? 'إيقاع شعبة الرياضيات (3سا 30د): أعطِ التمرين 2 (12ن) حقّه الكامل ولا تستنزف الوقت في التمرين 1.'
      : `خطة تعويض ${retard}د: ركّز على الكلمات المفتاحية في التمرين 2 (12ن) واحفظ دائمًا 10د أخيرة للمراجعة.`;

  return { filiere, dureeTotaleMin, retardMin: retard, tranches, conseilMoustakchif, niveauAlerte };
}

export const SCENARIOS_TEMPS_BAC: ScenarioTempsBac[] = [
  {
    id: 'temps-choix-30min',
    momentHorloge: '00:15 · ربع الساعة الأولى',
    sourceProf: 'أ. شاوش',
    titre: 'قرار اختيار الموضوع (1 أم 2)',
    situation:
      'قرأت التمرين 1 في الموضوع الأول فوجدته سهلًا جدًا، بينما لم تقرأ بعد التمرين 3 (8ن) في الموضوعين.',
    question: 'ما القرار الأذكى قبل البدء في التحرير؟',
    options: [
      {
        id: 'opt-bad-1',
        texte: 'اختيار الموضوع الأول فورًا لربح الوقت والبدء بالكتابة.',
        estCorrect: false,
        feedback: 'فخّ كلاسيكي! التمرين 1 يساوي 5ن فقط؛ إذا كان التمرين 3 (8ن) معقّدًا فستخسر نقطة أكبر أو تغيّر الموضوع بعد ساعة.',
      },
      {
        id: 'opt-ok-1',
        texte: 'قراءة التمرين 3 (8ن) والتمرين 2 (7ن) في الموضوعين أولًا، لأنّهما يمثّلان 15 نقطة من 20.',
        estCorrect: true,
        feedback: 'قرار أ. شاوش الذهبي: الاختيار يُحسم بناءً على وضوح وثائق التمرين 3 (8ن) و2 (7ن)، وبعدها لا تلتفت للموضوع الآخر.',
      },
    ],
    regleOr: 'اختر الموضوع بناءً على التمرين 3 (8ن) و2 (7ن) أولًا — فهما 75% من العلامة.',
    ideeVault: {
      id: 'idee-temps-choix',
      categorie: 'demarche578',
      source: 'إدارة الوقت · أ. شاوش',
      titre: 'قاعدة اختيار الموضوع في أول 25 دقيقة',
      regle: 'لا تختَر الموضوع بسبب سهولة التمرين الأول (5ن) فقط؛ افحص التمرين 3 (8ن) و2 (7ن) في الموضوعَين ثم احسم نهائيًا.',
    },
  },
  {
    id: 'temps-blocage-doc',
    momentHorloge: '01:55 · وسط التمرين 2 (7ن)',
    sourceProf: 'أ. سارة',
    titre: 'التوقّف المفاجئ أمام وثيقة صعبة',
    situation:
      'استغرقت 20 دقيقة أمام شكل الهجرة الكهربائية في الجزء II ولم تصل للآلية بعد، والساعة تجري نحو التمرين 3 (8ن).',
    question: 'كيف تتصرف دون أن تنهار بقية ورقتك؟',
    options: [
      {
        id: 'opt-ok-2',
        texte: 'اكتب التحليل الوصفي بالأرقام (تضمن 0.50–0.75ن فورًا)، اترك 6 أسطر فارغة، وانتقل للتمرين 3 لتعود لاحقًا بذهن صافٍ.',
        estCorrect: true,
        feedback: 'ذكي جدًا! تضمن نقاط الملاحظة والتحليل، تحمي التمرين 3 (8ن)، وغالبًا تنفتح الفكرة بمجرد قراءة بقية السياق.',
      },
      {
        id: 'opt-bad-2',
        texte: 'البقاء 35 دقيقة إضافية على نفس الوثيقة حتى تجد الحلّ الكامل قبل الانتقال.',
        estCorrect: false,
        feedback: 'خطير جدًا! قد تضحي بـ 5 نقاط مضمونة في التمرين 3 من أجل 0.75 نقطة متعسّرة.',
      },
    ],
    regleOr: 'عند الانسداد لأكثر من 10 دقائق: ضمَن نقاط الملاحظة بالأرقام، اترك فراغًا، واكمل ثم عُد.',
    ideeVault: {
      id: 'idee-temps-blocage',
      categorie: 'demarche578',
      source: 'إدارة القاعة · أ. سارة',
      titre: 'خطة الخروج من الانسداد دون خسارة التمرين 3',
      regle: 'لا تتجمّد أكثر من 10د أمام شكل صعب: حرّر الملاحظة المرقّمة لإنقاذ نصف النقطة، اترك فراغًا، وواصل للتمرين 3 (8ن).',
    },
  },
  {
    id: 'temps-brouillon-long',
    momentHorloge: '00:55 · التمرين 1 (5ن)',
    sourceProf: 'أ. كتفي شريف زينة',
    titre: 'فخّ كتابة النص العلمي كاملًا في المسوّدة',
    situation:
      'بدأت تكتب النص العلمي كلمة بكلمة في المسوّدة ثم تنقله إلى ورقة الإجابة، فاستغرق التمرين الأول ساعة و15 دقيقة!',
    question: 'ما الاستخدام الصحيح للمسوّدة يوم البكالوريا؟',
    options: [
      {
        id: 'opt-bad-3',
        texte: 'كتابة كلّ فقرات التمرين كاملة في المسوّدة لضمان عدم وجود أي شطب.',
        estCorrect: false,
        feedback: 'تضييع مزدوج للوقت! الكتابة مرتين تسرق منك أكثر من 45 دقيقة طوال الامتحان.',
      },
      {
        id: 'opt-ok-3',
        texte: 'استعمال المسوّدة للهيكلة فقط (مفاتيح العرض: طبيعي ← خلل + كلمات مفتاحية + أسهم)، ثم التحرير المباشر المنظّم على الورقة.',
        estCorrect: true,
        feedback: 'ممتاز! المسوّدة لـ «الخطة والكلمات المفتاحية» فقط، فتوفر 35–45 دقيقة للتفكير في التمرين 3.',
      },
    ],
    regleOr: 'المسوّدة للخطة والأسهم والكلمات المفتاحية فقط — لا تكتب النصّ كاملًا مرتين.',
    ideeVault: {
      id: 'idee-temps-brouillon',
      categorie: 'texteScientifique',
      source: 'إدارة المسوّدة · أ. كتفي زينة',
      titre: 'المسوّدة للخطة والأسهم لا للنقل الحرفي',
      regle: 'سجّل في المسوّدة: الإشكالية + 4 نقاط متسلسلة (طبيعي ← خلل) + المصطلحات الوزارية، ثم حرّر مباشرة بنظافة.',
    },
  },
  {
    id: 'temps-schema-perfection',
    momentHorloge: '03:55 · الجزء III من التمرين 3',
    sourceProf: 'أ. شاوش',
    titre: 'الكمال المبالغ فيه في الرسم والمخطّط',
    situation:
      'بقي 35 دقيقة فقط، والمطلوب مخطّط تحصيلي وظيفي في الجزء III (1.5ن). هل تقضي 25 دقيقة في تزيين الرسم بالألوان؟',
    question: 'ما المعيار الذي يمنحك 1.50/1.50 في 10 دقائق فقط؟',
    options: [
      {
        id: 'opt-ok-4',
        texte: 'مخطّط نظيف بمربّعات وأسهم متسلسلة (طبيعي | خلل/دواء)، بيانات دقيقة، وعنوان واضح ومفتاح في 10 دقائق.',
        estCorrect: true,
        feedback: '20/20! المصحّح ينقّط التسلسل السببي والعنوان والمفتاح ووضوح موقع التثبيط، لا اللوحة الفنية.',
      },
      {
        id: 'opt-bad-4',
        texte: 'رسم تفصيلي بالمسطرة والتلوين الدقيق ولو استغرق 25 دقيقة على حساب المراجعة.',
        estCorrect: false,
        feedback: 'فخّ الكمالية! ستخسر المراجعة الأخيرة (+1.25ن) مقابل جماليات لا تُنقَّط في السلم.',
      },
    ],
    regleOr: 'في الجزء III: وضوح الأسهم + العنوان + ثنائية الطبيعي/الخلل تساوي العلامة الكاملة في 10 دقائق.',
    ideeVault: {
      id: 'idee-temps-schema',
      categorie: 'demarche578',
      source: 'تخطيط الجزء III · أ. شاوش',
      titre: 'مخطّط 20/20 في 10 دقائق لا في 25 دقيقة',
      regle: 'المصحّح يمنح النقطة على التسلسل السببي والبيانات والعنوان والمفتاح، وليس على التلوين المبالغ فيه.',
    },
  },
  {
    id: 'temps-last-10min',
    momentHorloge: '04:20 · آخر 10 دقائق قبل تسليم الورقة',
    sourceProf: 'أ. أيوب + أ. كتفي زينة',
    titre: 'قائمة الإنقاذ الذهبية (+1.25 نقطة في 10 دقائق)',
    situation:
      'أنهيت التحرير وبقيت 10 دقائق قبل الجرس. كيف تستثمرها لتصطاد كلّ 0.25ن ضائعة؟',
    question: 'ما فحص الـ 10 دقائق الأعلى عائدًا على العلامة؟',
    options: [
      {
        id: 'opt-bad-5',
        texte: 'إعادة قراءة التمرين الأول فقط بسرعة ثم تسليم الورقة مبكرًا للراحة.',
        estCorrect: false,
        feedback: 'لا تسلّم قبل الجرس! أغلب أخطاء 0.25ن (الوحدات، نفي الفرضية الخاطئة، عنوان المخطّط) تُكتشف في آخر 10 دقائق.',
      },
      {
        id: 'opt-ok-5',
        texte: 'مسح سريع لـ 4 نقاط: ① وجود الوحدة مع كل رقم، ② عنوان لكل مخطط، ③ تأكيد/نفي الفرضيات صراحةً، ④ ذكر الحالة الطبيعية قبل الخلل.',
        estCorrect: true,
        feedback: 'فحص أبطال 20/20! هذه الـ 4 نقاط تنقذ عادة بين +0.75 و+1.50 نقطة كانت ستضيع سهوًا.',
      },
    ],
    regleOr: 'آخر 10 دقائق = فحص 4 مفاتيح: الوحدات · العناوين · نفي/تأكيد الفرضيات · الطبيعي قبل الخلل.',
    ideeVault: {
      id: 'idee-temps-10min',
      categorie: 'pieges',
      source: 'فحص آخر 10د · أ. أيوب وأ. كتفي',
      titre: 'مسح الـ 10 دقائق الذهبية قبل تسليم الورقة',
      regle: 'افحص 4 أشياء فقط قبل تسليم ورقتك: ① الوحدة بجانب كلّ رقم، ② عنوان كل مخطط، ③ تأكيد/نفي الفرضيات، ④ الحالة الطبيعية قبل الخلل.',
    },
  },
];

export function evaluerDecisionTemps(
  scenario: ScenarioTempsBac,
  optionId: string,
): { ok: boolean; feedback: string } {
  const opt = scenario.options.find((o) => o.id === optionId);
  if (!opt) return { ok: false, feedback: 'اختر قرارًا لتقييمه.' };
  return { ok: opt.estCorrect, feedback: opt.feedback };
}

export function chargerScenariosTempsReussis(): string[] {
  try {
    const brut = localStorage.getItem(CLE_SCENARIOS_TEMPS);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function sauvegarderScenariosTempsReussis(ids: string[]): void {
  try {
    localStorage.setItem(CLE_SCENARIOS_TEMPS, JSON.stringify(ids));
  } catch {
    // تجاهل أخطاء التخزين
  }
}
