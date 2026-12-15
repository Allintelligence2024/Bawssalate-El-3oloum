// أكاديمية المنهجية في 10 دقائق (مضادّة للحظّ) + بوصلة التمرين (GPS) — مصدر البيانات الوحيد للوحدة.
// صفر حشو، صفر <textarea>، <= 65 كلمة في كلّ بطاقة نشطة، وصيغ وزارية ONEC حقيقية.

import type { CompetenceONEC } from '../../utils/errorLog';

// ═══════════════════════════════════════════════════════════════════════════
// 1. الجيوب الثلاثة (العين · المخّ · المحامي)
// ═══════════════════════════════════════════════════════════════════════════

export type PocheId = 'oeil' | 'cerveau' | 'avocat';

export interface MetaPoche {
  id: PocheId;
  titre: string;
  actionCourte: string;
  regle: string;
  badgeCouleur: string;
}

export const POCHES_META: Record<PocheId, MetaPoche> = {
  oeil: {
    id: 'oeil',
    titre: 'العين',
    actionCourte: 'أرى فقط',
    regle: 'وصف بالأرقام بلا «لأنّ»',
    badgeCouleur: 'sky',
  },
  cerveau: {
    id: 'cerveau',
    titre: 'المخّ',
    actionCourte: 'أشرح السبب',
    regle: 'آلية علمية من المكتسبات',
    badgeCouleur: 'amber',
  },
  avocat: {
    id: 'avocat',
    titre: 'المحامي',
    actionCourte: 'أُثبت بالدليل',
    regle: 'استغلال كلّ شكل ← استنتاج ← ربط/حكم',
    badgeCouleur: 'emerald',
  },
};

export interface Carte3Poches {
  id: string;
  uniteId: string;
  uniteLabel: string;
  consigne: string;
  /** الكلمة المفتاحية التي يُسلَّط عليها الضوء مباشرةً داخل التعليمة عند الخطأ */
  declencheur: string;
  poche: PocheId;
  estCameleon?: boolean;
  /** تشخيص ذكي دون حرق الإجابة عند الخطأ في المحاولتين 1 و2 (يشرح لماذا الجيب المختار خاطئ فقط) */
  whyWrongByPoche: Partial<Record<PocheId, string>>;
  /** سطر واحد يشرح القاعدة وخسارة -0.50 ن (يظهر بعد النجاح أو في المحاولة 3) */
  whyAr: string;
  competence: CompetenceONEC;
}

export const CARTES_3_POCHES: readonly Carte3Poches[] = [
  {
    id: 'poche-1',
    uniteId: 'u3',
    uniteLabel: 'الوحدة 3 · الإنزيمات',
    consigne: 'حلّل منحنى تغيّر سرعة الإنزيم بدلالة pH الممثّل في الوثيقة (1).',
    declencheur: 'حلّل منحنى',
    poche: 'oeil',
    whyWrongByPoche: {
      avocat:
        'هنا لدينا منحنى واحد للوصف فقط ولا توجد فرضية للمصادقة عليها — أعد اختيار الجيب الأنسب.',
      cerveau:
        'التعليمة تطلب قراءة معطيات المنحنى دون البحث عن الأسباب أو الآلية — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«حلّل» يطلب العين فقط (قيم ومجالات ثمّ استنتاج)؛ إدخال «لأنّ» يضيّع 0.50 ن.',
    competence: 'documents',
  },
  {
    id: 'poche-2',
    uniteId: 'u3',
    uniteLabel: 'الوحدة 3 · الإنزيمات',
    consigne: 'اشرح آلية تأثير مثبّط تنافسي على نشاط الموقع الفعّال للإنزيم.',
    declencheur: 'اشرح آلية',
    poche: 'cerveau',
    estCameleon: true,
    whyWrongByPoche: {
      oeil: 'لا توجد هنا أرقام أو منحنى للوصف الظاهري؛ المطلوب توظيف مكتسباتك العلمية — أعد اختيار الجيب الأنسب.',
      avocat:
        'التعليمة لا تفرض استغلال وثيقة ولا المصادقة على فرضية بأدلّة — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«اشرح» وحدها بلا وثيقة تطلب المخّ (آلية من مكتسباتك)، وليس تحليل وثيقة (خسارة 0.50 ن).',
    competence: 'consigne',
  },
  {
    id: 'poche-3',
    uniteId: 'u1',
    uniteLabel: 'الوحدة 1 · تركيب البروتين',
    consigne: 'باستغلال الوثيقة (1)، اشرح تأثير المضادّ الحيوي الريفامبيسين على البكتيريا.',
    declencheur: 'باستغلال الوثيقة (1)',
    poche: 'avocat',
    estCameleon: true,
    whyWrongByPoche: {
      oeil: 'الوصف بالأرقام وحده لا يكفي؛ عبارة «باستغلال الوثيقة (1)» تفرض ربط المعطيات بالآلية — أعد اختيار الجيب الأنسب.',
      cerveau:
        'لا تقفز للشرح المباشر من الحفظ قبل استغلال معطيات الوثيقة (1) كأدلّة — أعد اختيار الجيب الأنسب.',
    },
    whyAr: 'عبارة «باستغلال الوثيقة (1)» حوّلت «اشرح» إلى المحامي: استغلّ الوثيقة أولًا وإلا تخسر 0.50 ن.',
    competence: 'consigne',
  },
  {
    id: 'poche-4',
    uniteId: 'u2',
    uniteLabel: 'الوحدة 2 · البنية والوظيفة',
    consigne: 'قارن بين نتائج الشكل (أ) والشكل (ب) للوثيقة (2).',
    declencheur: 'قارن بين',
    poche: 'oeil',
    whyWrongByPoche: {
      cerveau:
        'المقارنة تقتصر على أوجه التشابه والاختلاف بالأرقام دون تفسير للأسباب — أعد اختيار الجيب الأنسب.',
      avocat:
        'المطلوب هنا رصد الفوارق الرقمية فقط دون برهنة أو حكم على فرضية — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«قارن» فعل العين: أوجه التشابه ثمّ الاختلاف بالأرقام بلا تفسير (خسارة 0.50 ن).',
    competence: 'documents',
  },
  {
    id: 'poche-5',
    uniteId: 'u3',
    uniteLabel: 'الوحدة 3 · الإنزيمات',
    consigne: 'فسّر انخفاض سرعة التفاعل عند pH = 2 بالاعتماد على مكتسباتك.',
    declencheur: 'فسّر انخفاض',
    poche: 'cerveau',
    whyWrongByPoche: {
      oeil: 'النتيجة مذكورة أصلًا في السؤال، فلا تُعد وصفها بل قدّم السبب الجزيئي — أعد اختيار الجيب الأنسب.',
      avocat:
        'السؤال يطلب السبب مباشرةً من مكتسباتك دون استغلال شكلين أو فرضية — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«فسّر» يطلب المخّ (سبب جزيئي: تغيّر الشحنة وتخرّب الموقع الفعّال)، لا إعادة الأرقام (خسارة 0.50 ن).',
    competence: 'documents',
  },
  {
    id: 'poche-6',
    uniteId: 'u4',
    uniteLabel: 'الوحدة 4 · المناعة',
    consigne: 'صادق على صحّة الفرضية المقترحة اعتمادًا على معطيات الوثيقة (3).',
    declencheur: 'صادق على صحّة الفرضية',
    poche: 'avocat',
    estCameleon: true,
    whyWrongByPoche: {
      oeil: 'الوصف الظاهري للمعطيات وحده لا يكفي لإثبات فرضية أو نفيها — أعد اختيار الجيب الأنسب.',
      cerveau:
        'الحكم على الفرضية لا يكون من الحفظ المباشر بل بالبرهنة من معطيات الوثيقة — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«صادق على» مهمة المحامي: استغلال الأدلّة ثمّ نفي الخاطئة وتأكيد الصحيحة (خسارة 0.50 ن).',
    competence: 'demarche',
  },
  {
    id: 'poche-7',
    uniteId: 'u4',
    uniteLabel: 'الوحدة 4 · المناعة',
    consigne: 'علّل رفض الطعم الجلدي بين الفأر (أ) والفأر (ب).',
    declencheur: 'علّل رفض',
    poche: 'cerveau',
    whyWrongByPoche: {
      oeil: 'لا توجد هنا معطيات رقمية لوصفها؛ المطلوب تقديم التبرير العلمي المباشر — أعد اختيار الجيب الأنسب.',
      avocat:
        'التعليل هنا مباشر من مكتسباتك دون استغلال عدّة أشكال أو مصادقة — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«علّل» يطلب المخّ مباشرةً (اختلاف CMH)، دون خطوات تحليل وثائق (خسارة 0.50 ن).',
    competence: 'consigne',
  },
  {
    id: 'poche-8',
    uniteId: 'u6',
    uniteLabel: 'الوحدة 6 · التركيب الضوئي',
    consigne: 'بيّن باستدلال علمي كيف يثبّط مبيد الأترازين نمو الأعشاب باستغلال الشكلين (أ) و(ب).',
    declencheur: 'باستغلال الشكلين (أ) و(ب)',
    poche: 'avocat',
    estCameleon: true,
    whyWrongByPoche: {
      oeil: 'مجرّد قراءة الشكلين دون استخراج استنتاجات والربط بينهما لا يجيب عن التعليمة — أعد اختيار الجيب الأنسب.',
      cerveau:
        'لا تسرُد الآلية من الحفظ مباشرةً؛ عبارة «باستغلال الشكلين» تفرض بناء البرهان منهما — أعد اختيار الجيب الأنسب.',
    },
    whyAr: '«بيّن» مع شكلين مهمة المحامي: استنتج من كلّ شكل ثمّ اربطهما؛ القفز للجواب يضيّع 0.50 ن.',
    competence: 'demarche',
  },
];

/** بطاقتا اختيار متعدّد بمجهول العدد (اختر كلّ الإجابات الصحيحة دون كشف عددها) في المحطّة 01 */
export interface OptionMultiInconnu {
  id: string;
  texte: string;
  valide: boolean;
}

export interface CarteMultiPoches {
  id: string;
  uniteId: string;
  uniteLabel: string;
  question: string;
  options: readonly OptionMultiInconnu[];
  whyAr: string;
  competence: CompetenceONEC;
}

export const QCM_PIEGES_CONSIGNES: readonly CarteMultiPoches[] = [
  {
    id: 'poche-qcm-1',
    uniteId: 'u3',
    uniteLabel: 'فخاخ التعليمات · التمييز الدقيق',
    question: 'في تعليمة «حلّل منحنى الوثيقة (1)»، اختر كلّ الإجابات الصحيحة:',
    options: [
      { id: 'q1-a', texte: 'تعريف المنحنى وذكر القيم والوحدات حسب المجالات', valide: true },
      { id: 'q1-b', texte: 'إضافة «لأنّ الموقع الفعّال يتخرّب» داخل التحليل', valide: false },
      { id: 'q1-c', texte: 'ختم التحليل باستنتاج جديد غير مكرّر من المعطيات', valide: true },
      { id: 'q1-d', texte: 'كتابة «المنحنى يصعد ثمّ ينزل» بدل اسم المتغيّر', valide: false },
    ],
    whyAr: 'التحليل يجمع العين فقط (تعريف + أرقام ووحدات + استنتاج جديد) بلا «لأنّ» وبلا وصف بصري للخطّ.',
    competence: 'documents',
  },
  {
    id: 'poche-qcm-2',
    uniteId: 'u6',
    uniteLabel: 'فخاخ التعليمات · الأفعال المتغيّرة',
    question: 'في تعليمة «باستغلال الشكلين (أ) و(ب)، صادق على الفرضية»، اختر كلّ الإجابات الصحيحة:',
    options: [
      { id: 'q2-a', texte: 'استغلال الشكل (أ) بأرقامه واستخراج استنتاج جزئي', valide: true },
      { id: 'q2-b', texte: 'استغلال الشكل (ب) لوحده قبل الربط بين الشكلين', valide: true },
      { id: 'q2-c', texte: 'تأكيد الفرضية الصحيحة ونفي الخاطئة في الحكم النهائي', valide: true },
      { id: 'q2-d', texte: 'الاكتفاء بجملة «الفرضية 1 صحيحة» من البداية', valide: false },
      { id: 'q2-e', texte: 'تجاهل الشاهد عند مقارنة المعطيات الرقمية', valide: false },
    ],
    whyAr: 'المصادقة مهمّة المحامي: استغلال كلّ شكل على حدة، ثمّ الربط، ثمّ تأكيد الصحيحة ونفي الخاطئة.',
    competence: 'demarche',
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// 2. نفس القالب · 3 وحدات (Transfert par variation)
// ═══════════════════════════════════════════════════════════════════════════

export type MouleSqueletteId = 'analyse_doc' | 'complexe_validation' | 'raisonnement_scientifique';

export interface BriqueSquelette {
  id: string;
  texte: string;
  /** رقم الخانة الصحيحة (0 | 1 | 2) أو null إذا كانت بريقة فخّ */
  slotCible: 0 | 1 | 2 | null;
  /** تعليل فوري من سطر واحد عند لمس فخّ أو ترتيب خاطئ */
  whyAr: string;
}

export interface TourSquelette {
  id: string;
  numero: 1 | 2 | 3;
  uniteId: string;
  uniteBadge: string;
  sujetCourt: string;
  /** في الجولة 3 تختفي عناوين الخانات ليعتمد التلميذ على ذاكرته */
  defiMemoire: boolean;
  briques: readonly BriqueSquelette[];
}

export interface MouleSquelette {
  id: MouleSqueletteId;
  titre: string;
  sousTitre: string;
  competence: CompetenceONEC;
  casesTitres: readonly [string, string, string];
  tours: readonly [TourSquelette, TourSquelette, TourSquelette];
}

export const MOULES_SQUELETTE_3_UNITES: readonly MouleSquelette[] = [
  {
    id: 'analyse_doc',
    titre: 'تحليل وثيقة',
    sousTitre: 'تقديم ← أرقام ← استنتاج',
    competence: 'documents',
    casesTitres: ['1. تقديم + الشاهد', '2. قراءة بالأرقام', '3. استنتاج جديد'],
    tours: [
      {
        id: 'an-u3',
        numero: 1,
        uniteId: 'u3',
        uniteBadge: 'الوحدة 3 · الإنزيمات',
        sujetCourt: 'منحنى سرعة الإنزيم مع مثبّط',
        defiMemoire: false,
        briques: [
          {
            id: 'an-u3-t1',
            texte: 'لأنّ المثبّط غيّر الموقع الفعّال',
            slotCible: null,
            whyAr: 'فخّ: «لأنّ» تفسير ممنوع داخل خطوة التحليل.',
          },
          {
            id: 'an-u3-s2',
            texte: 'نستنتج: المثبّط يخفض النشاط الإنزيمي',
            slotCible: 2,
            whyAr: 'الاستنتاج يأتي دائمًا في الخانة 3 بعد القراءة بالأرقام.',
          },
          {
            id: 'an-u3-s0',
            texte: 'منحنى السرعة مقارنةً بالشاهد',
            slotCible: 0,
            whyAr: 'ابدأ دائمًا بتعريف الوثيقة والشاهد في الخانة 1.',
          },
          {
            id: 'an-u3-t2',
            texte: 'المنحنى ينزل قليلًا للأسفل',
            slotCible: null,
            whyAr: 'فخّ: «المنحنى ينزل» صياغة غير علمية بلا أرقام ولا وحدات.',
          },
          {
            id: 'an-u3-s1',
            texte: 'انخفاض Vmax من 100 إلى 35%',
            slotCible: 1,
            whyAr: 'القراءة بالأرقام والوحدات مكانها الخانة 2.',
          },
        ],
      },
      {
        id: 'an-u4',
        numero: 2,
        uniteId: 'u4',
        uniteBadge: 'الوحدة 4 · المناعة',
        sujetCourt: 'أعمدة نشاط LTc مع ورم',
        defiMemoire: false,
        briques: [
          {
            id: 'an-u4-s1',
            texte: 'تراجع تدمير الورم من 90 إلى 18%',
            slotCible: 1,
            whyAr: 'الأرقام والمقارنة بالشاهد مكانها الخانة 2.',
          },
          {
            id: 'an-u4-t1',
            texte: 'الخلية السرطانية أوقفت البرفورين',
            slotCible: null,
            whyAr: 'فخّ: هذا تفسير للآلية وليس قراءة معطيات التحليل.',
          },
          {
            id: 'an-u4-s0',
            texte: 'أعمدة نشاط LTc مقابل الشاهد',
            slotCible: 0,
            whyAr: 'التقديم مع الشاهد دائمًا في الخانة 1.',
          },
          {
            id: 'an-u4-s2',
            texte: 'نستنتج: الورم يثبّط نشاط LTc',
            slotCible: 2,
            whyAr: 'الاستنتاج الجديد يختم التحليل في الخانة 3.',
          },
          {
            id: 'an-u4-t2',
            texte: 'الأرقام تتناقص بوضوح في الجدول',
            slotCible: null,
            whyAr: 'فخّ: وصف عامّ مرفوض دون قيم رقمية محدّدة.',
          },
        ],
      },
      {
        id: 'an-u6',
        numero: 3,
        uniteId: 'u6',
        uniteBadge: 'الوحدة 6 · التركيب الضوئي',
        sujetCourt: 'منحنى O₂ بوجود الأترازين',
        defiMemoire: true,
        briques: [
          {
            id: 'an-u6-s2',
            texte: 'نستنتج: الأترازين يثبّط انطلاق O₂',
            slotCible: 2,
            whyAr: 'الخانة 3 مخصّصة للاستنتاج الجديد دائمًا.',
          },
          {
            id: 'an-u6-t1',
            texte: 'بسبب توقّف نقل الإلكترونات',
            slotCible: null,
            whyAr: 'فخّ: «بسبب» تفسير خارج قالب التحليل.',
          },
          {
            id: 'an-u6-s0',
            texte: 'منحنى O₂ بوجود وغياب الأترازين',
            slotCible: 0,
            whyAr: 'الخانة 1 تبدأ دومًا بتقديم الوثيقة والشاهد.',
          },
          {
            id: 'an-u6-s1',
            texte: 'انخفاض O₂ من 240 إلى 15 µmol',
            slotCible: 1,
            whyAr: 'الخانة 2 للأرقام والوحدات الدقيقة.',
          },
          {
            id: 'an-u6-t2',
            texte: 'النبات يموت بسرعة في الضوء',
            slotCible: null,
            whyAr: 'فخّ: استنتاج متسرّع وغير علمي لم يظهر في المنحنى.',
          },
        ],
      },
    ],
  },
  {
    id: 'complexe_validation',
    titre: 'مهمة مركّبة / مصادقة',
    sousTitre: 'شكل أ ← شكل ب ← ربط وحكم',
    competence: 'demarche',
    casesTitres: ['1. استغلال الشكل (أ)', '2. استغلال الشكل (ب)', '3. الربط والمصادقة'],
    tours: [
      {
        id: 'cv-u3',
        numero: 1,
        uniteId: 'u3',
        uniteBadge: 'الوحدة 3 · الإنزيمات',
        sujetCourt: 'المصادقة على فرضية تثبيط COX-2',
        defiMemoire: false,
        briques: [
          {
            id: 'cv-u3-s2',
            texte: 'الربط: الدواء يثبّط COX-2 ← الفرضية 2 صحيحة',
            slotCible: 2,
            whyAr: 'الربط والمصادقة على الفرضية يأتي في الخانة 3 بعد الشكلين.',
          },
          {
            id: 'cv-u3-t1',
            texte: 'الفرضية 2 صحيحة لأنّها منطقية',
            slotCible: null,
            whyAr: 'فخّ: ممنوع الحكم على الفرضية بلا دليل من الشكلين.',
          },
          {
            id: 'cv-u3-s0',
            texte: 'الشكل أ: جيب جانبي في COX-2',
            slotCible: 0,
            whyAr: 'ابدأ باستغلال الشكل (أ) أولًا في الخانة 1.',
          },
          {
            id: 'cv-u3-s1',
            texte: 'الشكل ب: نشاط COX-2 ينخفض 88%',
            slotCible: 1,
            whyAr: 'استغلال الشكل (ب) مكانه الخانة 2.',
          },
          {
            id: 'cv-u3-t2',
            texte: 'الإنزيمات بروتينات ذات بنية فراغية',
            slotCible: null,
            whyAr: 'فخّ: حشو من الدرس لا يستغلّ الوثيقة.',
          },
        ],
      },
      {
        id: 'cv-u4',
        numero: 2,
        uniteId: 'u4',
        uniteBadge: 'الوحدة 4 · المناعة',
        sujetCourt: 'المصادقة على آلية نيفولوماب',
        defiMemoire: false,
        briques: [
          {
            id: 'cv-u4-s1',
            texte: 'الشكل ب: نيفولوماب يرفع نشاط LTc',
            slotCible: 1,
            whyAr: 'الشكل (ب) يُستغلّ في الخانة 2 بعد الشكل (أ).',
          },
          {
            id: 'cv-u4-t1',
            texte: 'الدواء يقتل الورم مباشرةً',
            slotCible: null,
            whyAr: 'فخّ علمي: الجسم المضاد يحجب PD-1 ولا يقتل الورم بنفسه.',
          },
          {
            id: 'cv-u4-s0',
            texte: 'الشكل أ: PD-L1 يثبّط مستقبل PD-1',
            slotCible: 0,
            whyAr: 'ابدأ بالشكل (أ) في الخانة 1.',
          },
          {
            id: 'cv-u4-s2',
            texte: 'الربط: حجب PD-1 يعيد LTc ← الفرضية صحيحة',
            slotCible: 2,
            whyAr: 'الربط وإصدار الحكم على الفرضية في الخانة 3.',
          },
          {
            id: 'cv-u4-t2',
            texte: 'الجهاز المناعي يحمي العضوية دومًا',
            slotCible: null,
            whyAr: 'فخّ: جملة عامة لا تثبت شيئًا في سياق الوثيقة.',
          },
        ],
      },
      {
        id: 'cv-u6',
        numero: 3,
        uniteId: 'u6',
        uniteBadge: 'الوحدة 6 · التركيب الضوئي',
        sujetCourt: 'المصادقة على موقع تأثير الأترازين',
        defiMemoire: true,
        briques: [
          {
            id: 'cv-u6-s2',
            texte: 'الربط: تثبيت QB يوقف PSII ← الفرضية 1 صحيحة',
            slotCible: 2,
            whyAr: 'الخانة 3 تجمع الاستنتاجين للمصادقة النهائية.',
          },
          {
            id: 'cv-u6-t1',
            texte: 'الذرة نبات قوي يقاوم المبيد',
            slotCible: null,
            whyAr: 'فخّ: صياغة غير علمية تخلو من الآلية الجزيئية.',
          },
          {
            id: 'cv-u6-s0',
            texte: 'الشكل أ: ارتفاع تألّق اليخضور 850 و.إ',
            slotCible: 0,
            whyAr: 'الخانة 1 تبدأ باستغلال الشكل (أ).',
          },
          {
            id: 'cv-u6-s1',
            texte: 'الشكل ب: الأترازين يحتلّ موقع QB',
            slotCible: 1,
            whyAr: 'الخانة 2 مخصّصة لاستغلال الشكل (ب).',
          },
          {
            id: 'cv-u6-t2',
            texte: 'التألّق ظاهرة ضوئية في الصانعة',
            slotCible: null,
            whyAr: 'فخّ: تعريف عامّ لا يجيب عن التعليمة.',
          },
        ],
      },
    ],
  },
  {
    id: 'raisonnement_scientifique',
    titre: 'استدلال علمي',
    sousTitre: 'معطى ← آلية جزيئية ← نتيجة',
    competence: 'demarche',
    casesTitres: ['1. معطى تجريبي دقيق', '2. آلية جزيئية سببية', '3. نتيجة وظيفية حتمية'],
    tours: [
      {
        id: 'rs-u3',
        numero: 1,
        uniteId: 'u3',
        uniteBadge: 'الوحدة 3 · الإنزيمات',
        sujetCourt: 'تثبيط تنافسي للموقع الفعّال',
        defiMemoire: false,
        briques: [
          {
            id: 'rs-u3-s2',
            texte: 'نتيجة: يتناقص تشكّل المعقّد ES فتنخفض السرعة',
            slotCible: 2,
            whyAr: 'النتيجة الوظيفية تُغلق الاستدلال العلمي في الخانة 3.',
          },
          {
            id: 'rs-u3-t1',
            texte: 'الإنزيم يموت عند إضافة المثبّط',
            slotCible: null,
            whyAr: 'فخّ علمي: الإنزيم جزيئة لا تموت والمثبّط التنافسي لا يخرّبه.',
          },
          {
            id: 'rs-u3-s0',
            texte: 'معطى: تماثل بنيوي بين المثبّط والركيزة',
            slotCible: 0,
            whyAr: 'يبدأ الاستدلال العلمي دائمًا بالمعطى التجريبي الدقيق في الخانة 1.',
          },
          {
            id: 'rs-u3-s1',
            texte: 'آلية: يرتبط المثبّط بالموقع الفعّال بدل الركيزة',
            slotCible: 1,
            whyAr: 'الآلية الجزيئية السببية مكانها الخانة 2 بين المعطى والنتيجة.',
          },
          {
            id: 'rs-u3-t2',
            texte: 'الإنزيمات بروتينات ضرورية للخلية',
            slotCible: null,
            whyAr: 'فخّ: حشو عامّ من الدرس لا يبني سلسلة الاستدلال.',
          },
        ],
      },
      {
        id: 'rs-u4',
        numero: 2,
        uniteId: 'u4',
        uniteBadge: 'الوحدة 4 · المناعة',
        sujetCourt: 'انحلال الخلية المصابة بـ LTc',
        defiMemoire: false,
        briques: [
          {
            id: 'rs-u4-s1',
            texte: 'آلية: إفراز البرفورين وتشكيل قنوات غشائية',
            slotCible: 1,
            whyAr: 'الآلية الجزيئية (البرفورين) مكانها الخانة 2.',
          },
          {
            id: 'rs-u4-t1',
            texte: 'الخلية LTc تبتلع الخلية المصابة',
            slotCible: null,
            whyAr: 'فخّ علمي: LTc تُحدث صدمة حلولية بالبرفورين ولا تبلعم.',
          },
          {
            id: 'rs-u4-s0',
            texte: 'معطى: تعرّف مزدوج بين TCR ومعقّد CMH-I/ببتيد',
            slotCible: 0,
            whyAr: 'ابدأ بالمعطى البنيوي (التعرّف المزدوج) في الخانة 1.',
          },
          {
            id: 'rs-u4-s2',
            texte: 'نتيجة: دخول الماء وحدوث صدمة حلولية للخلية',
            slotCible: 2,
            whyAr: 'النتيجة الخلوية (الصدمة الحلولية) تأتي في الخانة 3.',
          },
          {
            id: 'rs-u4-t2',
            texte: 'الجهاز المناعي قوي جدًّا ضد الفيروسات',
            slotCible: null,
            whyAr: 'فخّ: جملة إنشائية فارغة لا تُحتسب في الاستدلال العلمي.',
          },
        ],
      },
      {
        id: 'rs-u6',
        numero: 3,
        uniteId: 'u6',
        uniteBadge: 'الوحدة 6 · التركيب الضوئي',
        sujetCourt: 'أثر الأترازين على التركيب الضوئي',
        defiMemoire: true,
        briques: [
          {
            id: 'rs-u6-s2',
            texte: 'نتيجة: يتوقّف إنتاج ATP وNADPH,H⁺ فتنعدم حلقة كالفن',
            slotCible: 2,
            whyAr: 'الخانة 3 للنتيجة النهائية على حلقة كالفن.',
          },
          {
            id: 'rs-u6-t1',
            texte: 'إنتاج NADH,H⁺ في غشاء التيلاكوئيد',
            slotCible: null,
            whyAr: 'فخّ قاتل: في التركيب الضوئي هو NADPH,H⁺ وليس NADH,H⁺.',
          },
          {
            id: 'rs-u6-s0',
            texte: 'معطى: ارتفاع تألّق اليخضور إلى 850 و.إ بوجود الأترازين',
            slotCible: 0,
            whyAr: 'الخانة 1 تبدأ بالمعطى التجريبي الدقيق.',
          },
          {
            id: 'rs-u6-s1',
            texte: 'آلية: الأترازين يحتلّ موقع QB ويمنع نقل الإلكترونات',
            slotCible: 1,
            whyAr: 'الخانة 2 للآلية الجزيئية على مستوى PSII.',
          },
          {
            id: 'rs-u6-t2',
            texte: 'الضوء ضروري فقط لإعطاء اللون الأخضر للنبات',
            slotCible: null,
            whyAr: 'فخّ: معلومة خاطئة لا تدخل في سلسلة الاستدلال.',
          },
        ],
      },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// 3. قلم المصحّح الأحمر (4 نسخ تلاميذ قصيرة · لمس الخطأ + استبدال ONEC)
// ═══════════════════════════════════════════════════════════════════════════

export interface SegmentCopie {
  id: string;
  texte: string;
  fautif: boolean;
  /** يظهر فقط للقطع المخطئة */
  options?: readonly [string, string, string];
  bonneIndex?: 0 | 1 | 2;
  whyAr?: string;
}

export interface CopieStyloRouge {
  id: string;
  uniteId: string;
  uniteLabel: string;
  consigne: string;
  competence: CompetenceONEC;
  segments: readonly SegmentCopie[];
}

export const COPIES_STYLO_ROUGE: readonly CopieStyloRouge[] = [
  {
    id: 'sr-1',
    uniteId: 'u3',
    uniteLabel: 'الوحدة 3 · الإنزيمات',
    consigne: 'حلّل ثمّ فسّر تغيّر سرعة الإنزيم عند 70 °C:',
    competence: 'documents',
    segments: [
      { id: 's1', texte: 'عند درجة 70 °C نلاحظ أنّ', fautif: false },
      {
        id: 's2',
        texte: 'المنحنى ينزل',
        fautif: true,
        options: [
          'تتناقص سرعة التفاعل إلى 0 و.إ',
          'الخطّ يهبط نحو الأسفل بسرعة',
          'التجربة تفشل تمامًا',
        ],
        bonneIndex: 0,
        whyAr: 'نصف المتغيّر العلمي بالقيمة والوحدة، ولا نصف «المنحنى ينزل».',
      },
      { id: 's3', texte: 'وهذا يعود إلى أنّ', fautif: false },
      {
        id: 's4',
        texte: 'الإنزيم يموت',
        fautif: true,
        options: [
          'الإنزيم يتعب ويتوقّف',
          'يتخرّب الموقع الفعّال بتكسّر الروابط',
          'الركيزة تختفي من الوسط',
        ],
        bonneIndex: 1,
        whyAr: 'الإنزيم جزيئة بروتينية لا تموت؛ بل تتخرّب بنيتها الفراغية بتكسّر الروابط.',
      },
      { id: 's5', texte: 'فلا يتشكّل المعقّد ES.', fautif: false },
    ],
  },
  {
    id: 'sr-2',
    uniteId: 'u4',
    uniteLabel: 'الوحدة 4 · المناعة',
    consigne: 'حلّل نتائج المصل ثمّ بيّن دور الأجسام المضادّة:',
    competence: 'documents',
    segments: [
      { id: 's1', texte: 'في وجود المستضدّ يرتفع تركيز الأجسام المضادّة إلى 85 و.إ،', fautif: false },
      {
        id: 's2',
        texte: 'وهذا يدلّ على',
        fautif: true,
        options: [
          'ونستنتج حدوث استجابة مناعية خلطية؛',
          'لأنّ الدم فيه مناعة قوية؛',
          'مما يثبت أنّ المريض شُفي؛',
        ],
        bonneIndex: 0,
        whyAr: 'عبارة «هذا يدلّ على» تُخلط مع التفسير؛ ننهي التحليل باستنتاج صريح.',
      },
      { id: 's3', texte: 'حيث إنّ', fautif: false },
      {
        id: 's4',
        texte: 'الجسم المضاد يقتل الميكروب',
        fautif: true,
        options: [
          'الجسم المضاد يبتلع البكتيريا',
          'الجسم المضاد يشكّل معقّدًا مناعيًا يُبطل مفعوله',
          'الجسم المضاد يفرز البرفورين',
        ],
        bonneIndex: 1,
        whyAr: 'الأجسام المضادّة لا تقتل؛ بل تُبطل مفعول المستضدّ وتُسهّل بلعمته.',
      },
      { id: 's5', texte: 'لتتولّى البالعات إقصاءه.', fautif: false },
    ],
  },
  {
    id: 'sr-3',
    uniteId: 'u5',
    uniteLabel: 'الوحدة 5 · الاتصال العصبي',
    consigne: 'اقترح فرضية تفسيرية لتوقّف انتقال الرسالة العصبية بوجود السمّ:',
    competence: 'demarche',
    segments: [
      {
        id: 's1',
        texte: 'ربما',
        fautif: true,
        options: [
          'يعود توقّف الرسالة إلى أنّ',
          'أظنّ في رأيي أنّ',
          'قد يكون من الممكن أنّ',
        ],
        bonneIndex: 0,
        whyAr: 'الفرضية العلمية جملة جازمة قابلة للاختبار بلا «ربما» ولا «أظنّ».',
      },
      { id: 's2', texte: 'السمّ يوقف الكمون بعد المشبكي لأنّ', fautif: false },
      {
        id: 's3',
        texte: 'السمّ قوي ويمنع العصب',
        fautif: true,
        options: [
          'السمّ يثبّط انفتاح قنوات Na⁺ الكيميائية',
          'السمّ يضرّ بالخلية العصبية كثيرًا',
          'العصب لا يستجيب للمنبّه الخارجي',
        ],
        bonneIndex: 0,
        whyAr: 'الفرضية يجب أن تحدّد آلية جزيئية قابلة للاختبار (مثل قنوات Na⁺).',
      },
      { id: 's4', texte: 'على مستوى الغشاء بعد المشبكي.', fautif: false },
    ],
  },
  {
    id: 'sr-4',
    uniteId: 'u6',
    uniteLabel: 'الوحدة 6 · التركيب الضوئي',
    consigne: 'حلّل منحنى انطلاق O₂ بوجود مبيد الأترازين (الوثيقة 1):',
    competence: 'documents',
    segments: [
      { id: 's1', texte: 'يمثّل المنحنى تغيّر O₂ بدلالة الزمن في وجود الأترازين:', fautif: false },
      {
        id: 's2',
        texte: 'تتناقص الأرقام بسرعة',
        fautif: true,
        options: [
          'يتناقص O₂ من 240 إلى 18 µmol/L',
          'المنحنى يهبط بشدّة نحو الصفر',
          'ينخفض الغاز قليلًا ثمّ يثبت',
        ],
        bonneIndex: 0,
        whyAr: 'اذكر اسم المتغيّر والقيم الدقيقة بالوحدة بدل «الأرقام تتناقص».',
      },
      {
        id: 's3',
        texte: 'لأنّ الأترازين يثبّط PSII',
        fautif: true,
        options: [
          'نستنتج أنّ الأترازين يثبّط انطلاق O₂',
          'بسبب توقّف نقل الإلكترونات في الغشاء',
          'لأنّ النبات لا يمتصّ الضوء',
        ],
        bonneIndex: 0,
        whyAr: 'ممنوع التفسير («لأنّ») داخل سؤال التحليل؛ اختم باستنتاج من المعطيات فقط.',
      },
      { id: 's4', texte: 'مقارنةً بالشاهد غير المعالج.', fautif: false },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// 4. بوصلة التمرين (GPS: الفعل × الوثيقة ← بطاقة المعركة <= 50 كلمة)
// ═══════════════════════════════════════════════════════════════════════════

export type GpsVerbeId =
  | 'hallil'
  | 'fassir'
  | 'bayyin'
  | 'faradiya'
  | 'sadiq'
  | 'nass'
  | 'mokhattat';

export type GpsDocId =
  | 'courbe'
  | 'barres_tableau'
  | 'deux_figures'
  | 'schema_structure'
  | 'sans_doc';

export interface OptionGps<T extends string> {
  id: T;
  label: string;
}

export const GPS_VERBES: readonly OptionGps<GpsVerbeId>[] = [
  { id: 'hallil', label: 'حلّل' },
  { id: 'fassir', label: 'فسّر' },
  { id: 'bayyin', label: 'بيّن' },
  { id: 'faradiya', label: 'اقترح فرضية' },
  { id: 'sadiq', label: 'صادق' },
  { id: 'nass', label: 'نص علمي' },
  { id: 'mokhattat', label: 'مخطّط' },
];

export const GPS_DOCUMENTS: readonly OptionGps<GpsDocId>[] = [
  { id: 'courbe', label: 'منحنى' },
  { id: 'barres_tableau', label: 'أعمدة / جدول' },
  { id: 'deux_figures', label: 'شكلين (أ + ب)' },
  { id: 'schema_structure', label: 'رسم / بنية' },
  { id: 'sans_doc', label: 'بلا وثيقة' },
];

/** الأفعال التي تستوجب وجود وثيقة ولا يصحّ معها خيار «بلا وثيقة». */
export const GPS_VERBES_EXIGEANT_DOC: ReadonlySet<GpsVerbeId> = new Set(['hallil', 'sadiq']);

export function gpsDocEstValidePourVerbe(verbeId: GpsVerbeId, docId: GpsDocId): boolean {
  if (docId === 'sans_doc' && GPS_VERBES_EXIGEANT_DOC.has(verbeId)) return false;
  return true;
}

export interface EtapeChecklistGps {
  id: string;
  texte: string;
  points: '+0.25 ن' | '+0.50 ن';
}

export interface CarteBatailleGps {
  verbeId: GpsVerbeId;
  docId: GpsDocId;
  poche: PocheId;
  pocheLabel: string;
  checklist: readonly [EtapeChecklistGps, EtapeChecklistGps, EtapeChecklistGps];
  phraseDemarrage: string;
  piegeRouge: string;
  cibleBac: {
    sujetId: string;
    exoNum: 1 | 2 | 3;
    label: string;
  };
}

export function construireCarteGps(verbeId: GpsVerbeId, docId: GpsDocId): CarteBatailleGps {
  // 1) حلّل
  if (verbeId === 'hallil') {
    if (docId === 'barres_tableau') {
      return {
        verbeId,
        docId,
        poche: 'oeil',
        pocheLabel: 'العين',
        checklist: [
          { id: 'c1', texte: 'عرّف الأعمدة/الجدول والشاهد.', points: '+0.25 ن' },
          { id: 'c2', texte: 'قارن كلّ شرط بالشاهد بالأرقام والوحدة.', points: '+0.50 ن' },
          { id: 'c3', texte: 'اكتب استنتاجًا موجزًا دون «لأنّ».', points: '+0.25 ن' },
        ],
        phraseDemarrage: 'بالمقارنة مع الشاهد (100%)، نلاحظ أنّ قيمة [المتغيّر] في الشرط (ب) أقلّ/أكبر وتبلغ [...].',
        piegeRouge: 'ممنوع «يتزايد / يتناقص» مع الأعمدة أو الجدول — استعمل المقارنة بالشاهد فقط!',
        cibleBac: { sujetId: '2026-1', exoNum: 2, label: 'باك 2026 · موضوع 1 · ت2' },
      };
    }
    if (docId === 'deux_figures') {
      return {
        verbeId,
        docId,
        poche: 'oeil',
        pocheLabel: 'العين',
        checklist: [
          { id: 'c1', texte: 'حلّل الشكل (أ) بأرقامه واستنتج منه.', points: '+0.25 ن' },
          { id: 'c2', texte: 'حلّل الشكل (ب) بأرقامه واستنتج منه.', points: '+0.50 ن' },
          { id: 'c3', texte: 'أنهِ باستنتاج جامع يربط النتيجتين.', points: '+0.25 ن' },
        ],
        phraseDemarrage: 'يمثّل الشكل (أ) تغيّر [...] حيث نلاحظ [...]، أمّا الشكل (ب) فيُظهر [...].',
        piegeRouge: 'لا تدمج الشكلين في فقرة واحدة قبل استخراج معطيات كلّ شكل لوحده.',
        cibleBac: { sujetId: '2026-1', exoNum: 2, label: 'باك 2026 · موضوع 1 · ت2' },
      };
    }
    if (docId === 'schema_structure') {
      return {
        verbeId,
        docId,
        poche: 'oeil',
        pocheLabel: 'العين',
        checklist: [
          { id: 'c1', texte: 'عرّف الرسم أو البنية والشاهد.', points: '+0.25 ن' },
          { id: 'c2', texte: 'صف الفارق البنيوي الدقيق بين الحالتين.', points: '+0.50 ن' },
          { id: 'c3', texte: 'استنتج العلاقة بين البنية والحالة.', points: '+0.25 ن' },
        ],
        phraseDemarrage: 'يُظهر الرسم في الحالة الطبيعية [...] بينما في الحالة الطافرة/المعالجة نلاحظ [...].',
        piegeRouge: 'لا تقفز لتفسير الخلل قبل وصف الفارق البنيوي الظاهر في الرسم.',
        cibleBac: { sujetId: '2026-1', exoNum: 1, label: 'باك 2026 · موضوع 1 · ت1' },
      };
    }
    return {
      verbeId,
      docId,
      poche: 'oeil',
      pocheLabel: 'العين',
      checklist: [
        { id: 'c1', texte: 'عرّف المنحنى (التراتيب بدلالة الفواصل).', points: '+0.25 ن' },
        { id: 'c2', texte: 'قسّم المجالات بالأرقام والوحدات.', points: '+0.50 ن' },
        { id: 'c3', texte: 'اكتب استنتاجًا جديدًا دون «لأنّ».', points: '+0.25 ن' },
      ],
      phraseDemarrage: 'يمثّل المنحنى تغيّر [المتغيّر] بدلالة [المحور]، حيث في المجال [...] يتزايد/يتناقص من [...] إلى [...].',
      piegeRouge: 'ممنوع «المنحنى يصعد» وممنوع «لأنّ» أو «هذا يدلّ على» داخل التحليل!',
      cibleBac: { sujetId: '2026-1', exoNum: 3, label: 'باك 2026 · موضوع 1 · ت3' },
    };
  }

  // 2) فسّر
  if (verbeId === 'fassir') {
    const startByDoc: Record<GpsDocId, string> = {
      courbe: 'يعود تغيّر [المتغيّر] في المنحنى عند القيمة [...] إلى [...].',
      barres_tableau: 'يعود الفارق المسجّل بين الشرط (ب) والشاهد في الجدول إلى [...].',
      deux_figures: 'يعود التغيّر الملاحَظ في الشكلين (أ) و(ب) إلى آلية [...].',
      schema_structure: 'يعود التغيّر البنيوي الملاحظ في الرسم إلى [...].',
      sans_doc: 'يعود حدوث هذه الظاهرة علميًا إلى [...].',
    };
    return {
      verbeId,
      docId,
      poche: 'cerveau',
      pocheLabel: 'المخّ',
      checklist: [
        { id: 'c1', texte: 'سمّ الظاهرة الملاحَظة في سطر خاطف.', points: '+0.25 ن' },
        { id: 'c2', texte: 'اذكر السبب الجزيئي الدقيق («يعود إلى»).', points: '+0.50 ن' },
        { id: 'c3', texte: 'اربط السبب بالنتيجة النهائية للوظيفة.', points: '+0.25 ن' },
      ],
      phraseDemarrage: startByDoc[docId],
      piegeRouge: 'لا تُعد قراءة الأرقام من جديد — التفسير يجيب عن «لماذا» فقط!',
      cibleBac: { sujetId: '2026-2', exoNum: 2, label: 'باك 2026 · موضوع 2 · ت2' },
    };
  }

  // 3) بيّن
  if (verbeId === 'bayyin') {
    const estMulti = docId === 'deux_figures';
    const sansDoc = docId === 'sans_doc';
    return {
      verbeId,
      docId,
      poche: sansDoc ? 'cerveau' : 'avocat',
      pocheLabel: sansDoc ? 'المخّ' : 'المحامي',
      checklist: sansDoc
        ? [
            { id: 'c1', texte: 'حدّد المفهوم أو الظاهرة من مكتسباتك العلمية.', points: '+0.25 ن' },
            { id: 'c2', texte: 'رتّب خطوات الآلية الجزيئية بتسلسل سببي.', points: '+0.50 ن' },
            { id: 'c3', texte: 'اختم بالنتيجة الوظيفية التي تثبت المطلوب.', points: '+0.25 ن' },
          ]
        : estMulti
          ? [
              { id: 'c1', texte: 'استغلّ الشكل (أ) بأرقامه ← استنتاج جزئي.', points: '+0.25 ن' },
              { id: 'c2', texte: 'استغلّ الشكل (ب) بأرقامه ← استنتاج جزئي.', points: '+0.25 ن' },
              { id: 'c3', texte: 'اربط الاستنتاجين للإجابة على التعليمة.', points: '+0.50 ن' },
            ]
          : [
              { id: 'c1', texte: 'استغلّ معطيات الوثيقة بالأرقام والشاهد.', points: '+0.25 ن' },
              { id: 'c2', texte: 'استخرج الاستنتاج العلمي المباشر.', points: '+0.25 ن' },
              { id: 'c3', texte: 'ركّب التسلسل السببي حتى المطلوب.', points: '+0.50 ن' },
            ],
      phraseDemarrage: sansDoc
        ? 'انطلاقًا من المكتسبات العلمية، تحدث آلية [...] عبر [...]، مما يؤدّي إلى [...] ويتبيّن بذلك أنّ [...].'
        : estMulti
          ? 'من الشكل (أ) نلاحظ [...] فنستنتج [...]. ومن الشكل (ب) [...]؛ وبالربط بينهما يتبيّن أنّ [...].'
          : docId === 'barres_tableau'
            ? 'بمقارنة معطيات الجدول مع الشاهد نلاحظ [...]، مما يبيّن أنّ [...].'
            : 'انطلاقًا من معطيات الوثيقة [...] نستنتج [...]، وبالتالي يتبيّن أنّ [...].',
      piegeRouge: sansDoc
        ? 'ممنوع سرد مصطلحات مبعثرة دون تسلسل سببي يربط الآلية بالنتيجة المطلوبة.'
        : estMulti
          ? 'القفز مباشرة للتركيب دون استغلال كلّ شكل لوحده يُسقط نصف العلامة!'
          : 'ممنوع السرد المحفوظ دون توظيف أرقام ومعطيات الوثيقة.',
      cibleBac: { sujetId: '2026-1', exoNum: 2, label: 'باك 2026 · موضوع 1 · ت2' },
    };
  }

  // 4) اقترح فرضية
  if (verbeId === 'faradiya') {
    return {
      verbeId,
      docId,
      poche: 'cerveau',
      pocheLabel: 'المخّ',
      checklist: [
        { id: 'c1', texte: 'حدّد موضع الخلل أو التأثير من السند.', points: '+0.25 ن' },
        { id: 'c2', texte: 'صُغ آلية جزيئية قابلة للاختبار التجريبي.', points: '+0.50 ن' },
        { id: 'c3', texte: 'احذف «ربما/أظنّ» وتأكّد من توافقها مع الوثيقة.', points: '+0.25 ن' },
      ],
      phraseDemarrage:
        docId === 'sans_doc'
          ? 'الفرضية: يعود [الخلل/التأثير] إلى تثبيط/تغيّر [البروتين/الآلية] مما يؤدّي إلى [...].'
          : 'انطلاقًا من معطيات الوثيقة، نقترح أنّ [المادة/الطفرة] تؤثّر على [الموقع/البروتين] مما يمنع [...].',
      piegeRouge: 'ممنوع «ربما» أو فرضية عامة مثل «الدواء قوي» غير قابلة للاختبار!',
      cibleBac: { sujetId: '2026-1', exoNum: 3, label: 'باك 2026 · موضوع 1 · ت3' },
    };
  }

  // 5) صادق
  if (verbeId === 'sadiq') {
    return {
      verbeId,
      docId,
      poche: 'avocat',
      pocheLabel: 'المحامي',
      checklist: [
        { id: 'c1', texte: 'استغلّ كلّ شكل بالأرقام ← استنتاج جزئي.', points: '+0.50 ن' },
        { id: 'c2', texte: 'اربط الاستنتاجات بالآلية الجزيئية الدقيقة.', points: '+0.25 ن' },
        { id: 'c3', texte: 'أصدر الحكم الصريح: يؤكّد الفرضية (…) وينفي (…).', points: '+0.25 ن' },
      ],
      phraseDemarrage:
        docId === 'deux_figures'
          ? 'من الشكل (أ) [...] ومن الشكل (ب) [...]؛ وبالربط نجد أنّ [...]، وهذا يؤكّد الفرضية [...] وينفي [...].'
          : 'بمقارنة معطيات الوثيقة مع الشاهد [...]؛ وهذا ما يصادق على صحّة الفرضية [...] وينفي [...].',
      piegeRouge: 'كتابة «إذن الفرضية 2 صحيحة» بلا استغلال الوثائق ولا نفي الفرضية الأخرى = 0.25 ن فقط!',
      cibleBac: { sujetId: '2026-1', exoNum: 3, label: 'باك 2026 · موضوع 1 · ت3' },
    };
  }

  // 6) نص علمي
  if (verbeId === 'nass') {
    return {
      verbeId,
      docId,
      poche: 'cerveau',
      pocheLabel: 'المخّ',
      checklist: [
        { id: 'c1', texte: 'مقدّمة من سطرين تنتهي بسؤال مشكل (؟).', points: '+0.25 ن' },
        { id: 'c2', texte: 'عرض متسلسل يضمّ الكلمات المفتاحية للوحدة.', points: '+0.50 ن' },
        { id: 'c3', texte: 'خاتمة قصيرة تجيب مباشرة عن المشكل.', points: '+0.25 ن' },
      ],
      phraseDemarrage:
        docId === 'sans_doc'
          ? 'تُؤدّي [البروتينات/الظاهرة] دورًا أساسيًا في [...]؛ فكيف [أعد صياغة المشكل؟]'
          : 'انطلاقًا من معطيات الوثيقة، [تمهيد قصير]؛ فكيف [أعد صياغة المشكل؟]',
      piegeRouge: 'فقرة واحدة دون سؤال مشكل (؟) أو دون خاتمة تضيّع 1.00 ن كاملة في ت1!',
      cibleBac: { sujetId: '2026-1', exoNum: 1, label: 'باك 2026 · موضوع 1 · ت1' },
    };
  }

  // 7) مخطّط
  return {
    verbeId,
    docId,
    poche: 'avocat',
    pocheLabel: 'المحامي',
    checklist: [
      { id: 'c1', texte: 'إطارات نصّية + أسهم سببية واضحة.', points: '+0.50 ن' },
      { id: 'c2', texte: 'عمودان متقابلان عند وجود مقارنة (طبيعي | دواء/خلل)، أو مسار متسلسل لحالة واحدة.', points: '+0.25 ن' },
      { id: 'c3', texte: 'مفتاح مختصر + عنوان مؤطّر في الأسفل.', points: '+0.25 ن' },
    ],
    phraseDemarrage: 'العنوان: مخطّط تحصيلي يوضّح [آلية التأثير في الحالة الطبيعية وفي وجود المادة/الخلل].',
    piegeRouge: 'ممنوع رسم خلايا تفصيلية بدل الإطارات النصّية، ولا تنسَ العنوان المؤطّر!',
    cibleBac: { sujetId: '2026-1', exoNum: 3, label: 'باك 2026 · موضوع 1 · ت3' },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. مولّد سريع للأسئلة المنهجية (لجلسة 3 د في اليوم دون اعتماد على ملفات قديمة)
// ═══════════════════════════════════════════════════════════════════════════

export interface QuestionRapideMethodo {
  id: string;
  contexte: string;
  enonce: string;
  options: { id: string; label: string; estCorrect: boolean }[];
  reglePapier: string;
  categorie: 'verbe' | 'analyse' | 'formulation';
}

export function genererQuestionsRapidesAcademie(seed = Date.now()): QuestionRapideMethodo[] {
  const s = Math.abs(Math.floor(seed));
  const out: QuestionRapideMethodo[] = [];

  for (let i = 0; i < 4; i++) {
    const carte = CARTES_3_POCHES[(s + i * 2) % CARTES_3_POCHES.length];
    out.push({
      id: `qrap-poche-${carte.id}`,
      contexte: carte.uniteLabel,
      enonce: `«${carte.consigne}» — أيّ جيب تفتح؟`,
      options: (['oeil', 'cerveau', 'avocat'] as const).map((pid) => ({
        id: pid,
        label: `${POCHES_META[pid].titre} · ${POCHES_META[pid].actionCourte}`,
        estCorrect: carte.poche === pid,
      })),
      reglePapier: carte.whyAr,
      categorie: carte.poche === 'oeil' ? 'analyse' : 'verbe',
    });
  }

  return out;
}

// ═══════════════════════════════════════════════════════════════════════════
// 6. المحطّة 04 — سرّ النصّ العلمي والمخطّط (3 د · قفل مزدوج ومفاتيح الأسهم)
// ═══════════════════════════════════════════════════════════════════════════

export type TypeFlecheSchema = '→' | '+' | '✕';

export interface BriqueTexteDev {
  id: string;
  texte: string;
  /** ترتيبها في العمود الفقري للعرض (0..4) أو null إذا كانت بريقة فخّ خارج الموضوع */
  ordreCible: 0 | 1 | 2 | 3 | 4 | null;
  whyAr: string;
}

export interface NoeudMiroir {
  id: string;
  fixe?: string;
  bonne?: string;
  /** مفتاح السهم القابل للنقر قبل هذه العقدة (إن وُجد) */
  flecheAttendue?: TypeFlecheSchema;
  flecheLabel?: string;
  /** إذا كانت هذه العقدة تمثّل نقطة التوقّف (✕) لتلوين المسار السفلي بالأحمر المتقطّع */
  coupeAval?: boolean;
}

export interface BrancheMiroir {
  id: 'sain' | 'malade';
  titre: string;
  ton: 'emerald' | 'rose';
  noeuds: readonly NoeudMiroir[];
}

export interface DataTexteEtSchema {
  texte: {
    uniteId: string;
    uniteLabel: string;
    verrouIntro: {
      question: string;
      options: readonly OptionMultiInconnu[];
      whyAr: string;
    };
    devConsigne: string;
    devBriques: readonly BriqueTexteDev[];
    devWhyAr: string;
    clozeSegments: readonly string[];
    clozeBonnes: readonly string[];
    clozeDistracteurs: readonly string[];
    whyAr: Readonly<Record<string, string>>;
    clozeWhyAr: string;
  };
  schema: {
    uniteId: string;
    uniteLabel: string;
    verrouFormat: {
      consigneBac: string;
      options: readonly { id: 'tafsiri' | 'wadifi' | 'tahsili'; label: string; desc: string }[];
      bonneId: 'tafsiri' | 'wadifi' | 'tahsili';
      whyAr: string;
    };
    miroirTitre: string;
    miroirConsigne: string;
    branches: readonly [BrancheMiroir, BrancheMiroir];
    distracteurs: readonly string[];
    whyAr: Readonly<Record<string, string>>;
    whySlotsAr: string;
    whyArrowsAr: string;
  };
}

export const DATA_TEXTE_ET_SCHEMA: DataTexteEtSchema = {
  texte: {
    uniteId: 'u2',
    uniteLabel: 'الوحدة 2 · العلاقة بين البنية والوظيفة',
    verrouIntro: {
      question: 'لبناء [مقدّمة + مشكل علمي] (+0.50 ن) في ت1، اختر كلّ الشروط الصحيحة:',
      options: [
        { id: 'ti-1', texte: 'تمهيد موجز من سطرين يربط الموضوع بوظيفة البروتين', valide: true },
        { id: 'ti-2', texte: 'سؤال مشكل علمي صريح ينتهي بعلامة استفهام (؟)', valide: true },
        { id: 'ti-3', texte: 'كتابة الإجابة النهائية والتفاصيل داخل المقدّمة', valide: false },
        { id: 'ti-4', texte: 'دمج المقدّمة والعرض في فقرة واحدة طويلة', valide: false },
        { id: 'ti-5', texte: 'الالتزام بحدود التعليمة دون حشو خارج الموضوع', valide: true },
      ],
      whyAr: 'المقدّمة الوزارية تجمع تمهيدًا موجزًا + سؤالًا علميًا صريحًا (؟) ضمن حدود التعليمة دون كشف الإجابة.',
    },
    devConsigne: 'رتّب 5 لبنات لبناء العمود الفقري للعرض (واترك لبنتَين فخّ خارج الموضوع):',
    devBriques: [
      {
        id: 'td-2',
        texte: 'انطواء السلسلة الببتيدية بتشكّل روابط كيميائية محدّدة',
        ordreCible: 1,
        whyAr: 'الانطواء عبر الروابط يأتي بعد تسلسل الأحماض الأمينية وقبل استقرار البنية.',
      },
      {
        id: 'td-t1',
        texte: 'تركيب الـ ARNm داخل الهيولى بإنزيم ARN بوليميراز',
        ordreCible: null,
        whyAr: 'فخّ خارج الموضوع (وخطأ علمي: الاستنساخ نووي لا هيولي).',
      },
      {
        id: 'td-1',
        texte: 'تتابع محدّد لعدد ونوع وترتيب الأحماض الأمينية',
        ordreCible: 0,
        whyAr: 'يبدأ العرض بالبنية الأولية (عدد ونوع وترتيب الأحماض الأمينية).',
      },
      {
        id: 'td-4',
        texte: 'أيّ طفرة أو تغيّر pH يكسر الروابط فيخرّب البنية',
        ordreCible: 3,
        whyAr: 'أثر الخلل أو الطفرة يُذكر بعد استقرار البنية الوظيفية.',
      },
      {
        id: 'td-3',
        texte: 'اكتساب بنية فراغية مستقرّة تكسب البروتين وظيفته',
        ordreCible: 2,
        whyAr: 'استقرار البنية الفراغية هو الذي يحدّد التخصّص الوظيفي.',
      },
      {
        id: 'td-t2',
        texte: 'تحوّل الطاقة الضوئية إلى كيميائية في التيلاكوئيد',
        ordreCible: null,
        whyAr: 'فخّ خارج الموضوع تمامًا يخصّ الوحدة 6 لا البنية والوظيفة.',
      },
      {
        id: 'td-5',
        texte: 'خاتمة: البنية الفراغية تتحكّم مباشرةً في التخصّص الوظيفي',
        ordreCible: 4,
        whyAr: 'تُختم السلسلة بالخاتمة التي تجيب عن المشكل العلمي.',
      },
    ],
    devWhyAr: 'تحقّق من استبعاد الفخّين واتّباع التدرّج: تسلسل أحماض أمينية ← روابط ← بنية وظيفية ← تخريب ← خاتمة.',
    clozeSegments: [
      'يتكوّن البروتين من أحماض أمينية صيغتها العامة ',
      '، وتستقرّ ',
      ' بفضل ',
      '؛ وعند تكسّرها يحدث ',
      ' فيفقد البروتين وظيفته.',
    ],
    clozeBonnes: [
      'H₂N–CH(R)–COOH',
      'البنية الفراغية الوظيفية',
      'الروابط الهيدروجينية والشاردية',
      'تخريب البنية',
    ],
    clozeDistracteurs: [
      'الروابط الببتيدية فقط',
      'موت البروتين',
      'NADPH,H⁺',
    ],
    whyAr: {
      'الروابط الببتيدية فقط':
        'فخّ علمي: الروابط الببتيدية تثبّت البنية الأولية فقط، أمّا استقرار البنية الفراغية الوظيفية فتضمنه الروابط الضعيفة (الهيدروجينية والشاردية والكارهة للماء) والجسور ثنائية الكبريت.',
      'موت البروتين':
        'فخّ تعبيري: البروتين جزيئة كيميائية لا تموت؛ بل تتخرّب بنيتها الفراغية بتكسّر الروابط فتفقد وظيفتها.',
      'NADPH,H⁺':
        'فخّ خارج الموضوع: NADPH, H⁺ مرافق إنزيمي يخصّ المرحلة الكيموضوئية للتركيب الضوئي (الوحدة 6) ولا يدخل في بنية البروتين.',
    },
    clozeWhyAr: 'تذكّر: الصيغة العامة هي H₂N–CH(R)–COOH، وتستقرّ البنية بروابط هيدروجينية وشاردية ولا يموت البروتين بل يتخرّب.',
  },
  schema: {
    uniteId: 'u6',
    uniteLabel: 'الوحدة 6 · التركيب الضوئي (باك 2026)',
    verrouFormat: {
      consigneBac: '«أنجز مخطّطًا تحصيليًا يوضّح تأثير مبيد الأترازين على التركيب الضوئي مقارنةً بالشاهد.»',
      options: [
        {
          id: 'tafsiri',
          label: 'مخطّط تفسيري (بنيوي)',
          desc: 'رسم يظهر التراكيب الخلوية والجزيئية بدقّة.',
        },
        {
          id: 'wadifi',
          label: 'مخطّط وظيفي',
          desc: 'إطارات نصّية وأسهم سببية لآلية واحدة فقط.',
        },
        {
          id: 'tahsili',
          label: 'مخطّط تحصيلي (مقارن)',
          desc: 'إطارات وأسهم تقارن الحالتين (شاهد | دواء) بمفتاح وعنوان.',
        },
      ],
      bonneId: 'tahsili',
      whyAr: 'التعليمة تطلب «مخطّطًا تحصيليًا مقارنةً بالشاهد»: إطارات نصّية + عمودان (عادي | مبيد) + مفاتيح أسهم.',
    },
    miroirTitre: 'مرآة المخطّط: الشاهد مقابل الأترازين (Ser264)',
    miroirConsigne: 'املأ الخانات الـ 4 واضبط مفاتيح الأسهم (→ / + / ✕) ثمّ اضغط «تحقّق»:',
    branches: [
      {
        id: 'sain',
        titre: 'الحالة العادية (الشاهد)',
        ton: 'emerald',
        noeuds: [
          { id: 'ms-1', fixe: 'امتصاص الضوء في PSII' },
          {
            id: 'ms-2',
            bonne: 'نقل الإلكترونات لـ QB',
            flecheAttendue: '→',
            flecheLabel: 'يؤدّي إلى نقل الإلكترونات لـ QB في الشاهد',
          },
          {
            id: 'ms-3',
            bonne: 'إنتاج ATP وNADPH,H⁺',
            flecheAttendue: '→',
            flecheLabel: 'يؤدّي إلى إنتاج نواتج الكيموضوئية',
          },
          { id: 'ms-4', fixe: 'تركيب المادة العضوية' },
        ],
      },
      {
        id: 'malade',
        titre: 'بوجود الأترازين · Ser264',
        ton: 'rose',
        noeuds: [
          { id: 'mm-1', fixe: 'تثبيت الأترازين في موقع QB' },
          {
            id: 'mm-2',
            bonne: 'نقل الإلكترونات إلى QB',
            flecheAttendue: '✕',
            flecheLabel: 'تثبيط نقل الإلكترونات إلى QB',
            coupeAval: true,
          },
          {
            id: 'mm-3',
            bonne: 'ارتفاع تألّق اليخضور وغياب ATP وNADPH, H⁺',
            flecheAttendue: '→',
            flecheLabel: 'يؤدّي التثبيط إلى ارتفاع التألّق وغياب النواتج',
          },
          { id: 'mm-4', fixe: 'توقّف حلقة كالفن وموت العشب' },
        ],
      },
    ],
    distracteurs: ['إنتاج NADH,H⁺', 'تنشيط إنزيم روبيسكو'],
    whyAr: {
      'إنتاج NADH,H⁺':
        'فخّ قاتل: في المرحلة الكيموضوئية للتركيب الضوئي يُنتَج المرافق المرجَع NADPH, H⁺ وليس NADH,H⁺ الخاص بالتنفّس الخلوي.',
      'تنشيط إنزيم روبيسكو':
        'فخّ علمي: مبيد الأترازين يثبّط نقل الإلكترونات في PSII ولا ينشّط إنزيم روبيسكو، بل يؤدّي إلى غياب ATP وNADPH, H⁺ وتوقّف حلقة كالفن.',
    },
    whySlotsAr:
      'تحقّق من كلّ خانة: في الشاهد نُنتج ATP وNADPH, H⁺ (لا NADH,H⁺)، ومع الأترازين يُثبَّط نقل الإلكترونات إلى QB فيرتفع التألّق ويغيب ATP وNADPH, H⁺.',
    whyArrowsAr:
      'اضبط الأسهم بدقّة: «→ يؤدّي إلى» للتسلسل السببي (الشاهد ونتائج التثبيط)، و«✕ تثبيط» لقطع نقل الإلكترونات؛ أمّا «+ تنشيط» فيُخصّص للتنشيط البيولوجي الحقيقي (مثل IL-2).',
  },
};

