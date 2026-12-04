// src/utils/readinessEngine.ts
// محرّك «اختبار جاهزية الباك /20» الاختياري — يجمع بين:
//   - الجزء 1 (5 نقاط): استرجاع المعارف (1.5 ن) + فقرة علمية مصغّرة بالتقييم المحلّي (3.5 ن)
//   - الجزء 2 (7 نقاط): فكّ التعليمة ومنهجية الوثائق (+1 ن لكل فخّ منهجي)
//   - الجزء 3 (8 نقاط): الاستدلال العلمي وصيد الفخاخ العلمية (+2 ن لكل حالة)
// كلّ النقاط مضبوطة بسلّم 0.25 (سلّم البكالوريا الجزائري الرسمي) وتُرسم في منحنى «قبل ← بعد» خاصّ بالتلميذ.

import { QCM_LECONS } from '../data/qcmLecons';
import { UNITES, UNITE_PAR_ID } from '../data/programme';
import { sujetTexteParUnite, type SujetTexteScientifique } from '../data/textesScientifiques';
import type { ExamenReadinessRecord } from '../types';
import { analyserTexteScientifique, type RapportAnalyseTexte } from './analyseTexteScientifique';

export interface QuestionReadinessQcm {
  id: string;
  section: 'connaissance' | 'methodologie' | 'raisonnement';
  bareme: number; // 0.5 أو 1 أو 2
  tagAr: string;
  question: string;
  options: string[];
  correctIndex: number;
  explication: string;
  categorieFaiblesse: string;
}

export interface SujetReadiness {
  id: string;
  portee: 'unite' | 'trimestre' | 'global';
  uniteId?: string;
  labelPortee: string;
  dureeMin: number;
  questionsConnaissance: QuestionReadinessQcm[]; // 3 × 0.5 = 1.5 ن
  miniTexte: SujetTexteScientifique; // 3.5 ن
  questionsMethodologie: QuestionReadinessQcm[]; // 7 × 1 = 7 ن
  questionsRaisonnement: QuestionReadinessQcm[]; // 4 × 2 = 8 ن
}

const BANQUE_METHODOLOGIE_BAC: Array<Omit<QuestionReadinessQcm, 'section' | 'bareme'>> = [
  {
    id: 'rm-1',
    tagAr: 'مهمة بسيطة ≠ مركّبة',
    question:
      'الجزء الثاني فيه تعليمتان: (1) ناقش صحة فرضياتك باستغلال الوثيقة 2. (2) اشرح آلية تأثير الدواء. كيف تجيب عن التعليمة (2)؟',
    options: [
      'أقدّم شرحًا متسلسلًا مباشرًا للآلية بالربط مع ما استنتجته في التعليمة (1) دون إعادة تحليل الوثيقة 2',
      'أعيد تحليل كلّ أشكال الوثيقة 2 من جديد ثمّ أكتب الشرح',
      'أقترح فرضيتين جديدتين حول الدواء ثمّ أنفيهما',
    ],
    correctIndex: 0,
    explication: 'التعليمة الثانية مهمة بسيطة تعتمد على مكتسباتك وما استخرجته سابقًا، وإعادة التحليل تضيّع الوقت دون نقاط إضافية.',
    categorieFaiblesse: 'التمييز بين المهمة البسيطة والمركّبة',
  },
  {
    id: 'rm-2',
    tagAr: 'حلّل ≠ فسّر',
    question:
      'طُلب منك «حلِّل المنحنى المقابل» لتطور سرعة تفاعل إنزيمي بدلالة الحرارة. أيّ إجابة تأخذ العلامة الكاملة للتحليل؟',
    options: [
      'التعريف بالوثيقة + تقسيمها إلى مجالات بالأرقام والوحدات (تزايد، ذروة عند 37°C، تناقص إلى الانعدام) + استنتاج مختصر دون ذكر سبب التخريب',
      'ذكر سبب الانخفاض مباشرة (تمسّخ البنية الفراغية للموقع الفعّال) دون أرقام المنحنى',
      'كتابة تعريف الإنزيم والقول إنّ المنحنى يصعد ثمّ ينزل بسرعة',
    ],
    correctIndex: 0,
    explication: 'التحليل يصف التغيرات بالأرقام والمجالات مع استنتاج علمي، أمّا ذكر السبب الجزيئي فيدخل في التفسير.',
    categorieFaiblesse: 'الخلط بين التحليل والتفسير',
  },
  {
    id: 'rm-3',
    tagAr: 'قفل الشاهد في الوثيقة',
    question:
      'أمامك تجربة بها وسط شاهد (دون مضاد حيوي) ووسط تجريبي (مع مضاد حيوي). ما الخطأ الذي يطيّح نصف نقطة الاستغلال؟',
    options: [
      'وصف نتائج الوسط التجريبي مباشرة دون مقارنتها بالوسط الشاهد المرجعي',
      'ذكر القيم الرقمية والوحدات في كلا الوسطين',
      'الختم باستنتاج يحدّد تأثير المضاد الحيوي بدقّة',
    ],
    correctIndex: 0,
    explication: 'دون مقارنة بالوسط الشاهد لا يمكن إثبات أثر العامل التجريبي في سلم التنقيط الرسمي.',
    categorieFaiblesse: 'إهمال الشاهد في استغلال الوثائق',
  },
  {
    id: 'rm-4',
    tagAr: 'النص العلمي (التمرين 1)',
    question:
      'ما الهيكل الإلزامي الذي يفتّش عنه مصحّح البكالوريا في «النص العلمي» قبل قراءة التفاصيل؟',
    options: [
      'مقدّمة تنتهي بطرح المشكل العلمي (؟) + عرض منظّم بالكلمات المفتاحية + خاتمة تجيب عن المشكل',
      'فقرة واحدة طويلة تحتوي على كلّ ما تحفظه من الوحدة دون علامة استفهام',
      'رسم تخطيطي فقط مع كتابة المصطلحات في قائمة عوارض',
    ],
    correctIndex: 0,
    explication: 'غياب طرح المشكل العلمي أو الخاتمة يفقدك 0.75 إلى 1.25 نقطة سهلة في التمرين الأول.',
    categorieFaiblesse: 'هيكلة النص العلمي (مقدمة · مشكل · خاتمة)',
  },
  {
    id: 'rm-5',
    tagAr: 'الفعل «اقترح فرضية»',
    question:
      'في التمرين الثالث طُلب «اقترح فرضية تفسّر بها توقّف تركيب البروتين». أيّ صياغة منهجية صحيحة؟',
    options: [
      'صياغة احتمالية قابلة للاختبار تربط السبب بالنتيجة (مثلًا: ربّما يثبّط الدواء عمل إنزيم ARN بوليميراز فيوقف الاستنساخ)',
      'تأكيد قاطع مبني على نتائج الجزء الثاني التي لم تُعرض بعد',
      'إعادة كتابة السؤال نفسه دون تحديد أيّ آلية بيولوجية محتملة',
    ],
    correctIndex: 0,
    explication: 'الفرضية تكون منطقية، قابلة للاختبار، ومرتبطة بمعطيات الجزء الأول فقط.',
    categorieFaiblesse: 'صياغة الفرضيات والمصادقة عليها',
  },
  {
    id: 'rm-6',
    tagAr: 'قراءة الأعمدة ≠ المنحنى',
    question:
      'الوثيقة تمثّل أعمدة بيانية لنشاط الإنزيم عند 3 قيم pH مختلفة (2، 7، 11). كيف تعبّر عنها منهجيًا؟',
    options: [
      'أقارن القيم بين الحالات المنفصلة (أعظمي عند pH=7 وضعيف جدًّا عند 2 و11) دون استعمال عبارات «يتزايد تدريجيًا بمرور الزمن»',
      'أصفها كما لو كانت منحنى زمنيًا متواصلًا يتصاعد ثمّ يهبط',
      'أكتفي بالقول إنّ العمود الأوسط هو الأطول في الرسم',
    ],
    correctIndex: 0,
    explication: 'الأعمدة البيانية تقارن شروطًا متقطّعة، واستعمال لغة التطور الزمني عليها خطأ منهجي شائع.',
    categorieFaiblesse: 'قراءة الوثائق (الأعمدة مقابل المنحنيات)',
  },
  {
    id: 'rm-7',
    tagAr: 'الاستنتاج العلمي',
    question:
      'ما الفرق الجوهري بين «تحليل الوثيقة» و«الاستنتاج» في نهاية استغلال الشكل (أ)؟',
    options: [
      'الاستنتاج معلومة علمية جديدة (مبدأ أو مقرّ أو آلية) نستخلصها من النتائج ولا تُعيد سرد الأرقام',
      'الاستنتاج هو إعادة كتابة جملة التحليل نفسها بكلمات أخرى',
      'الاستنتاج هو كتابة نصيحة صحّية عامة في سطر واحد',
    ],
    correctIndex: 0,
    explication: 'المصحّح يعطي نقطة الاستنتاج للمعلومة المستخلصة التي تجيب جزئيًا عن المشكل المطروح.',
    categorieFaiblesse: 'صياغة الاستنتاج العلمي الدقيق',
  },
];

const BANQUE_RAISONNEMENT_UNITES: Record<
  string,
  Array<Omit<QuestionReadinessQcm, 'section' | 'bareme'>>
> = {
  u1: [
    {
      id: 'rr-u1-1',
      tagAr: 'استدلال · التعبير المورثي',
      question:
        'أُضيف مضادّ حيوي (س) إلى وسط خلايا بكتيرية، فاستمرّ دمج اليوراسيل المشعّ بشكل عادي بينما توقّف دمج الأحماض الأمينية المشعّة تمامًا. ماذا تستنتج؟',
      options: [
        'المضاد الحيوي (س) يثبّط مرحلة الترجمة ولا يؤثّر على مرحلة الاستنساخ',
        'المضاد الحيوي (س) يوقف إنزيم ARN بوليميراز داخل النواة',
        'المضاد الحيوي (س) يخرّب جزيئة الـ ADN مباشرة',
      ],
      correctIndex: 0,
      explication: 'استمرار دمج اليوراسيل يثبت سلامة الاستنساخ (تركيب ARNm)، بينما توقّف دمج الأحماض الأمينية يثبت توقّف الترجمة.',
      categorieFaiblesse: 'الاستدلال على مراحل التعبير المورثي',
    },
    {
      id: 'rr-u1-2',
      tagAr: 'فخّ البكالوريا · الطفرات',
      question:
        'أدّت طفرة استبدال في نوكليوتيدة واحدة إلى ظهور رامزة UAG في منتصف الـ ARNm. ما الأثر المتوقّع على البروتين؟',
      options: [
        'توقّف مبكّر للترجمة وتركيب سلسلة ببتيدية قصيرة غير وظيفية',
        'استبدال حمض أميني واحد فقط مع بقاء طول السلسلة طبيعيًا',
        'توقّف مرحلة الاستنساخ في منتصف المورّثة داخل النواة',
      ],
      correctIndex: 0,
      explication: 'UAG رامزة توقّف؛ الاستنساخ يكتمل عاديًا لكنّ الترجمة تتوقّف مبكّرًا فتتشكّل سلسلة مبتورة.',
      categorieFaiblesse: 'أثر الطفرات على البروتين (استنساخ ≠ ترجمة)',
    },
  ],
  u2: [
    {
      id: 'rr-u2-1',
      tagAr: 'استدلال · البنية والوظيفة',
      question:
        'فقد بروتين إنزيمي نشاطه بعد معاملته بمركّب يفكّك الجسور ثنائية الكبريت، ثمّ استعاد نشاطه عند إزالة المركّب. ماذا يثبت ذلك؟',
      options: [
        'أنّ البنية الأولية سليمة وهي التي فرضت عودة الانطواء الفراغي الوظيفي عند عودة الروابط',
        'أنّ الجسور ثنائية الكبريت هي نفسها الروابط الببتيدية',
        'أنّ البروتين يعمل بشكل عادي حتى دون بنية فراغية ثلاثية',
      ],
      correctIndex: 0,
      explication: 'هذه فكرة تجربة أنفينسن الكلاسيكية: سلامة البنية الأولية تكفي لاستعادة البنية الفراغية الوظيفية.',
      categorieFaiblesse: 'ربط البنية الأولية باستقرار البنية الفراغية',
    },
    {
      id: 'rr-u2-2',
      tagAr: 'فخّ البكالوريا · سلوك الحمض الأميني',
      question:
        'وُضع حمض أميني ذو pHi = 6 في وسط ذي pH = 2. ما هي شحنته الإجمالية وإلى أيّ قطب يهاجر في الهجرة الكهربائية؟',
      options: [
        'يسلك سلوك قاعدة فيكتسب بروتونًا (شحنة موجبة +) ويهاجر نحو القطب السالب',
        'يسلك سلوك حمض فيفقد بروتونًا (شحنة سالبة −) ويهاجر نحو القطب الموجب',
        'يكون متعادلًا كهربائيًا ويبقى في منتصف الشريط',
      ],
      correctIndex: 0,
      explication: 'عندما يكون pH الوسط أصغر من pHi (وسط حامضي)، يكتسب الحمض الأميني H⁺ فتصبح شحنته موجبة ويهاجر للقطب السالب.',
      categorieFaiblesse: 'الخاصية الأمفوتيرية والهجرة الكهربائية',
    },
  ],
  u3: [
    {
      id: 'rr-u3-1',
      tagAr: 'استدلال · المثبّط التنافسي',
      question:
        'عند إضافة مادّة (م) مشابهة لبنية الركيزة، انخفضت سرعة التفاعل عند التراكيز الضعيفة، لكنّها بلغت نفس Vmax عند رفع تركيز الركيزة بشدّة. ما نوع التثبيط؟',
      options: [
        'تثبيط تنافسي عكوس على الموقع الفعّال (الركيزة بتركيز عالٍ تزيح المثبّط)',
        'تثبيط غير عكوس خرّب البنية الفراغية للإنزيم نهائيًا',
        'ارتفاع في درجة الحرارة أدّى إلى تمسّخ الإنزيم',
      ],
      correctIndex: 0,
      explication: 'بلوغ نفس السرعة الأعظمية Vmax عند إشباع الوسط بالركيزة يثبت أنّ المثبّط يتنافس معها على نفس الموقع الفعّال.',
      categorieFaiblesse: 'التفريق بين المثبّط التنافسي وتمسّخ الإنزيم',
    },
    {
      id: 'rr-u3-2',
      tagAr: 'فخّ البكالوريا · الحرارة المنخفضة',
      question:
        'توقّف نشاط إنزيم عند 0°C، وعندما رفعنا الحرارة مجدّدًا إلى 37°C عاد النشاط إلى 100%. كيف تفسّر توقّفه عند 0°C؟',
      options: [
        'البرودة تقلّل حركة الجزيئات وتصادمها فتثبّط النشاط بشكل عكوس دون تخريب البنية الفراغية',
        'البرودة كسرت الروابط الشاردية وسبّبت تمسّخًا غير عكوس للموقع الفعّال',
        'الإنزيم استُهلك بالكامل عند 0°C ثمّ أُعيد تركيبه عند 37°C',
      ],
      correctIndex: 0,
      explication: 'فخّ كلاسيكي: الحرارة المرتفعة تخرّب البنية (غير عكوس)، أمّا المنخفضة فتثبّط الحركة فقط (عكوس).',
      categorieFaiblesse: 'الفرق بين تأثير الحرارة المنخفضة والمرتفعة',
    },
  ],
  u4: [
    {
      id: 'rr-u4-1',
      tagAr: 'استدلال · التعرّف المزدوج',
      question:
        'لمفاويات LTc مأخوذة من فأر سلالة (أ) مصاب بالفيروس (V1) خرّبت خلايا (أ) المصابة بـ V1، ولم تخرّب خلايا سلالة (ب) المصابة بنفس الفيروس V1. ماذا تستنتج؟',
      options: [
        'التخريب بـ LTc يشترط تعرّفًا مزدوجًا على نفس الببتيد المستضدي ونفس جزيئة CMH I للذات',
        'اللمفاويات LTc لا تتعرّف أبدًا على الفيروس V1',
        'الأجسام المضادة هي المسؤولة عن تخريب خلايا السلالة (أ)',
      ],
      correctIndex: 0,
      explication: 'اختلاف السلالة يعني اختلاف CMH I، وعدم التخريب يثبت شرط التوافق النسيجي (التعرّف المزدوج).',
      categorieFaiblesse: 'شروط التعرّف المزدوج لـ LTc',
    },
    {
      id: 'rr-u4-2',
      tagAr: 'فخّ البكالوريا · الأجسام المضادة',
      question:
        'أيّ عبارة علمية دقيقة تصف دور الجسم المضاد عند ارتباطه بمستضدّ حرّ؟',
      options: [
        'يشكّل معقّدًا مناعيًّا يبطل مفعول المستضدّ ويمنع انتشاره، ثمّ تتدخّل البالعات للقضاء النهائي عليه',
        'يفرز البرفورين فيُحدث ثقوبًا في غشاء المستضدّ ويقتله مباشرة',
        'يدخل إلى نواة الخلية المصابة لتفكيك الـ ADN الفيروسي',
      ],
      correctIndex: 0,
      explication: 'الجسم المضاد لا يقتل المستضدّ بمفرده؛ إبطال المفعول يتبع بالبلعمة.',
      categorieFaiblesse: 'دور الجسم المضاد والمعقّد المناعي',
    },
  ],
  u5: [
    {
      id: 'rr-u5-1',
      tagAr: 'استدلال · سمّ مشبكي',
      question:
        'في وجود سمّ عصبي، بقي تحرير الأستيل كولين في الشقّ المشبكي عاديًا، لكن لم يُسجّل أيّ كمون بعد مشبكي (PPSE). أين يؤثّر هذا السمّ؟',
      options: [
        'يتثبّت على المستقبلات القنوية الكيميائية بعد المشبكية فيمنع انفتاح قنوات Na⁺',
        'يمنع انفتاح قنوات Ca²⁺ الفولطية في النهاية قبل المشبكية',
        'يثبّط عمل مضخّة Na⁺/K⁺ على طول المحور الأسطواني قبل المشبكي',
      ],
      correctIndex: 0,
      explication: 'بقاء التحرير عاديًا ينفي التأثير قبل المشبكي، وغياب الـ PPSE يحدّد موقع التأثير في المستقبلات بعد المشبكية.',
      categorieFaiblesse: 'تحديد موقع تأثير السموم والمخدرات في المشبك',
    },
    {
      id: 'rr-u5-2',
      tagAr: 'فخّ البكالوريا · التشفير العصبي',
      question:
        'عند زيادة شدّة التنبيه الفعّال على ليف عصبي معزول، كيف تتغيّر سعة كمون العمل وتواتره؟',
      options: [
        'تبقى السعة ثابتة (قانون الكلّ أو اللاشيء) بينما يزداد تواتر كمونات العمل',
        'تزداد سعة كمون العمل كلّما زادت شدّة التنبيه مع بقاء التواتر ثابتًا',
        'يتناقص كمون العمل تدريجيًا أثناء انتشاره على طول الليف',
      ],
      correctIndex: 0,
      explication: 'الرسالة العصبية على الليف تُشفّر بتواتر كمونات العمل المتماثلة السعة.',
      categorieFaiblesse: 'تشفير الرسالة العصبية (التواتر ≠ السعة)',
    },
  ],
};

function collecterRaisonnement(uniteId?: string): QuestionReadinessQcm[] {
  const selection: Array<Omit<QuestionReadinessQcm, 'section' | 'bareme'>> = [];
  if (uniteId && BANQUE_RAISONNEMENT_UNITES[uniteId]) {
    selection.push(...BANQUE_RAISONNEMENT_UNITES[uniteId]);
  }
  for (const [uid, items] of Object.entries(BANQUE_RAISONNEMENT_UNITES)) {
    if (uid === uniteId) continue;
    for (const it of items) {
      if (selection.length >= 4) break;
      selection.push(it);
    }
    if (selection.length >= 4) break;
  }
  return selection.slice(0, 4).map((q) => ({
    ...q,
    section: 'raisonnement' as const,
    bareme: 2,
  }));
}

function collecterConnaissance(uniteId?: string): QuestionReadinessQcm[] {
  const unite = uniteId ? UNITE_PAR_ID[uniteId] : undefined;
  const leconsCibles = unite
    ? [...(unite.prerequis ?? []), ...unite.lessonIds]
    : UNITES.slice(0, 4).flatMap((u) => u.lessonIds.slice(0, 2));

  const out: QuestionReadinessQcm[] = [];
  for (const lid of leconsCibles) {
    const qcm = QCM_LECONS[lid];
    if (!qcm) continue;
    for (const q of [qcm.rappel, qcm.synthese]) {
      if (out.length >= 3) break;
      out.push({
        id: `rc-${lid}-${out.length}`,
        section: 'connaissance',
        bareme: 0.5,
        tagAr: 'استرجاع دقيق · 0.5 ن',
        question: q.question,
        options: q.options,
        correctIndex: 0,
        explication: q.explication,
        categorieFaiblesse: 'ضبط المعارف والمصطلحات الأساسية للوحدة',
      });
    }
    if (out.length >= 3) break;
  }

  // ضمان 3 أسئلة دائمًا حتى لو كانت وحدة قليلة العناصر
  if (out.length < 3) {
    for (const [lid, qcm] of Object.entries(QCM_LECONS)) {
      if (out.length >= 3) break;
      out.push({
        id: `rc-fb-${lid}-${out.length}`,
        section: 'connaissance',
        bareme: 0.5,
        tagAr: 'استرجاع دقيق · 0.5 ن',
        question: qcm.rappel.question,
        options: qcm.rappel.options,
        correctIndex: 0,
        explication: qcm.rappel.explication,
        categorieFaiblesse: 'ضبط المعارف الأساسية للبرنامج',
      });
    }
  }

  return out.slice(0, 3);
}

export function composerExamenReadiness(
  portee: 'unite' | 'trimestre' | 'global',
  uniteId?: string,
): SujetReadiness {
  const uid = portee === 'unite' ? (uniteId ?? 'u1') : uniteId;
  const unite = uid ? UNITE_PAR_ID[uid] : undefined;
  const labelPortee =
    portee === 'unite' && unite
      ? `الوحدة ${unite.numero} · ${unite.titre}`
      : portee === 'trimestre'
        ? 'اختبار الفصل الأول (البروتينات والإنزيمات)'
        : 'جاهزية الباك الشاملة (المجال 1–2)';

  return {
    id: `readiness-${portee}-${uid ?? 'all'}-${Date.now()}`,
    portee,
    uniteId: uid,
    labelPortee,
    dureeMin: 18,
    questionsConnaissance: collecterConnaissance(uid),
    miniTexte: sujetTexteParUnite(uid ?? 'u3'),
    questionsMethodologie: BANQUE_METHODOLOGIE_BAC.map((q) => ({
      ...q,
      section: 'methodologie' as const,
      bareme: 1,
    })),
    questionsRaisonnement: collecterRaisonnement(uid),
  };
}

function arrondirQuart(n: number): number {
  return Math.round(n * 4) / 4;
}

export interface ResultatExamenReadiness {
  record: ExamenReadinessRecord;
  rapportTexte: RapportAnalyseTexte;
  bonnesConnaissance: number;
  bonnesMethodologie: number;
  bonnesRaisonnement: number;
}

export function calculerResultatReadiness(
  sujet: SujetReadiness,
  reponsesQcm: Record<string, number>,
  texteRedige: string,
  dateIso: string,
): ResultatExamenReadiness {
  const compteursFaiblesses = new Map<string, number>();

  let ptsConnaissanceQcm = 0;
  let bonnesConnaissance = 0;
  for (const q of sujet.questionsConnaissance) {
    if (reponsesQcm[q.id] === q.correctIndex) {
      ptsConnaissanceQcm += q.bareme;
      bonnesConnaissance += 1;
    } else {
      compteursFaiblesses.set(
        q.categorieFaiblesse,
        (compteursFaiblesses.get(q.categorieFaiblesse) ?? 0) + 1,
      );
    }
  }

  const rapportTexte = analyserTexteScientifique(texteRedige, sujet.miniTexte.concepts, {
    exigerStructureComplete: true,
  });
  // تحويل علامة النص (/5) إلى وزنها في الجزء 1 (/3.5) بسلّم 0.25
  const ptsTexte = arrondirQuart((rapportTexte.noteEstimeeSur5 / 5) * 3.5);
  if (rapportTexte.noteEstimeeSur5 < 3.25) {
    compteursFaiblesses.set(
      'تحرير النص العلمي والكلمات المفتاحية (التمرين 1)',
      (compteursFaiblesses.get('تحرير النص العلمي والكلمات المفتاحية (التمرين 1)') ?? 0) + 2,
    );
  }

  const connaissance = Math.min(5, arrondirQuart(ptsConnaissanceQcm + ptsTexte));

  let methodologie = 0;
  let bonnesMethodologie = 0;
  for (const q of sujet.questionsMethodologie) {
    if (reponsesQcm[q.id] === q.correctIndex) {
      methodologie += q.bareme;
      bonnesMethodologie += 1;
    } else {
      compteursFaiblesses.set(
        q.categorieFaiblesse,
        (compteursFaiblesses.get(q.categorieFaiblesse) ?? 0) + 1,
      );
    }
  }
  methodologie = Math.min(7, arrondirQuart(methodologie));

  let redaction = 0;
  let bonnesRaisonnement = 0;
  for (const q of sujet.questionsRaisonnement) {
    if (reponsesQcm[q.id] === q.correctIndex) {
      redaction += q.bareme;
      bonnesRaisonnement += 1;
    } else {
      compteursFaiblesses.set(
        q.categorieFaiblesse,
        (compteursFaiblesses.get(q.categorieFaiblesse) ?? 0) + 2,
      );
    }
  }
  redaction = Math.min(8, arrondirQuart(redaction));

  const noteSur20 = Math.min(20, arrondirQuart(connaissance + methodologie + redaction));

  const faiblesses = Array.from(compteursFaiblesses.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k);

  return {
    record: {
      id: sujet.id,
      date: dateIso,
      portee: sujet.portee,
      uniteId: sujet.uniteId,
      labelPortee: sujet.labelPortee,
      noteSur20,
      details: {
        connaissance,
        methodologie,
        redaction,
      },
      faiblesses,
    },
    rapportTexte,
    bonnesConnaissance,
    bonnesMethodologie,
    bonnesRaisonnement,
  };
}

export interface TendanceReadiness {
  total: number;
  premiereNote: number | null;
  derniereNote: number | null;
  meilleureNote: number | null;
  delta: number | null;
}

export function calculerTendanceReadiness(
  historique: ExamenReadinessRecord[] | undefined,
): TendanceReadiness {
  const liste = historique ?? [];
  if (liste.length === 0) {
    return {
      total: 0,
      premiereNote: null,
      derniereNote: null,
      meilleureNote: null,
      delta: null,
    };
  }
  const premiereNote = liste[0].noteSur20;
  const derniereNote = liste[liste.length - 1].noteSur20;
  const meilleureNote = Math.max(...liste.map((x) => x.noteSur20));
  const delta = liste.length >= 2 ? arrondirQuart(derniereNote - premiereNote) : null;
  return {
    total: liste.length,
    premiereNote,
    derniereNote,
    meilleureNote,
    delta,
  };
}
