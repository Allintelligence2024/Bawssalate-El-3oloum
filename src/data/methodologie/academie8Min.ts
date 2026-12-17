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
  /** Lecture aveugle (v1): jetons de consigne sans aucun indice visuel. */
  jetons?: readonly string[];
  /** Jetons attendus a l'etape 1 (mots declencheurs). */
  declencheursAttendus?: readonly string[];
  /** Blocs du plan vide (etape 2): obligatoire = doit etre coche. */
  blocsPlan?: readonly { id: string; label: string; obligatoire: boolean }[];
  /** Formulation exacte a ecrire sur la copie du Bac (transfert). */
  copieExacte?: string;
  /** Une ligne: regle d'or. */
  regleOr?: string;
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
    jetons: ["حلّل","منحنى","تغيّر","سرعة","الإنزيم","بدلالة","pH","الممثّل","في","الوثيقة (1)."],
    declencheursAttendus: ["حلّل","منحنى"],
    blocsPlan: [{"id":"b1","label":"تقديم الوثيقة + أرقام","obligatoire":true},{"id":"b2","label":"استنتاج جزئي لكلّ شكل","obligatoire":false},{"id":"b3","label":"الربط والمصادقة","obligatoire":false},{"id":"b4","label":"تفسير بالآلية من الدرس","obligatoire":false},{"id":"b5","label":"اقتراح فرضية","obligatoire":false}],
    copieExacte: "يمثّل المنحنى تغيّر سرعة الإنزيم بدلالة pH؛ عند pH الأمثل تبلغ السرعة ..., ثمّ تنخفض عند الابتعاد عنه — نستنتج أنّ النشاط الإنزيمي يتأثّر بـ pH.",
    regleOr: "«حلّل» = العين فقط: أرقام ووحدات ثمّ استنتاج، بلا «لأنّ».",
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
    jetons: ["باستغلال","الوثيقة (1)،","اشرح","تأثير","المضادّ","الحيوي","الريفامبيسين","على","البكتيريا."],
    declencheursAttendus: ["باستغلال","الوثيقة (1)،","اشرح"],
    blocsPlan: [{"id":"b1","label":"تقديم الوثيقة + أرقام","obligatoire":true},{"id":"b2","label":"استنتاج جزئي لكلّ شكل","obligatoire":true},{"id":"b3","label":"الربط والمصادقة","obligatoire":true},{"id":"b4","label":"تفسير بالآلية من الدرس","obligatoire":true},{"id":"b5","label":"اقتراح فرضية","obligatoire":false}],
    copieExacte: "باستغلال الوثيقة (1): [قيم الشاهد مقابل الريفامبيسين]؛ نستنتج أنّ ...، وهذا يرتبط بـ [...] في البكتيريا.",
    regleOr: "«باستغلال + وثيقة» يحوّل «اشرح» إلى المحامي: وثيقة أولًا ثمّ آلية.",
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
    jetons: ["فسّر","انخفاض","سرعة","التفاعل","عند","pH = 2","بالاعتماد","على","مكتسباتك."],
    declencheursAttendus: ["فسّر","مكتسباتك."],
    blocsPlan: [{"id":"b1","label":"تقديم الوثيقة + أرقام","obligatoire":false},{"id":"b2","label":"استنتاج جزئي لكلّ شكل","obligatoire":false},{"id":"b3","label":"الربط والمصادقة","obligatoire":false},{"id":"b4","label":"تفسير بالآلية من الدرس","obligatoire":true},{"id":"b5","label":"اقتراح فرضية","obligatoire":false}],
    copieExacte: "يعود انخفاض السرعة عند pH = 2 إلى تغيّر شحنة الجذور في الموقع الفعّال وتخرّب البنية الفراغية للإنزيم.",
    regleOr: "«فسّر + مكتسباتك» = المخّ: سبب جزيئي مباشر، لا إعادة أرقام.",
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
    jetons: ["صادق","على","صحّة","الفرضية","المقترحة","اعتمادًا","على","معطيات","الوثيقة (3)."],
    declencheursAttendus: ["صادق","على","صحّة","الفرضية","معطيات","الوثيقة (3)."],
    blocsPlan: [{"id":"b1","label":"تقديم الوثيقة + أرقام","obligatoire":true},{"id":"b2","label":"استنتاج جزئي لكلّ شكل","obligatoire":true},{"id":"b3","label":"الربط والمصادقة","obligatoire":true},{"id":"b4","label":"تفسير بالآلية من الدرس","obligatoire":false},{"id":"b5","label":"اقتراح فرضية","obligatoire":false}],
    copieExacte: "باستغلال معطيات الوثيقة (3): [...]؛ إذن تُؤكَّد الفرضية (...) وتُنفى الفرضية (...) بالدليل.",
    regleOr: "«صادق على» = المحامي: أكّد الصحيحة وانفِ الخاطئة صراحةً.",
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
            texte: 'المثبّط يخفض النشاط الإنزيمي',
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
            texte: 'الورم يثبّط نشاط LTc',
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
            texte: 'الأترازين يثبّط انطلاق O₂',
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
            texte: 'التركيب الضوئي يحوّل الطاقة الضوئية إلى طاقة كيميائية',
            slotCible: null,
            whyAr: 'فخّ: معلومة صحيحة من الدرس لكنّها لا تستغلّ أرقام الوثيقة المطلوبة في التحليل.',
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
            texte: 'الدواء يثبّط COX-2 ← الفرضية 2 صحيحة',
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
            texte: 'جيب جانبي في COX-2 يظهر في الشكل الأوّل',
            slotCible: 0,
            whyAr: 'ابدأ باستغلال الشكل (أ) أولًا في الخانة 1.',
          },
          {
            id: 'cv-u3-s1',
            texte: 'نشاط COX-2 ينخفض إلى 12% في الشكل الثاني',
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
            texte: 'نيفولوماب يرفع نشاط LTc في الشكل الثاني',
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
            texte: 'PD-L1 يثبّط مستقبل PD-1 في الشكل الأوّل',
            slotCible: 0,
            whyAr: 'ابدأ بالشكل (أ) في الخانة 1.',
          },
          {
            id: 'cv-u4-s2',
            texte: 'حجب PD-1 يعيد تنشيط LTc ← الفرضية صحيحة',
            slotCible: 2,
            whyAr: 'الربط وإصدار الحكم على الفرضية في الخانة 3.',
          },
          {
            id: 'cv-u4-t2',
            texte: 'الأجسام المضادّة تنتجها الخلايا البلازمية بعد تفعيل اللمفاويات',
            slotCible: null,
            whyAr: 'فخّ: معلومة صحيحة من الدرس لكنّها حشو لا يبني الربط المطلوب بين الشكلين.',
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
            texte: 'تثبيت QB يوقف PSII ← الفرضية 1 صحيحة',
            slotCible: 2,
            whyAr: 'الخانة 3 تجمع الاستنتاجين للمصادقة النهائية.',
          },
          {
            id: 'cv-u6-t1',
            texte: 'النبات الأخضر يمتصّ الضوء عبر اليخضور في الصانعة',
            slotCible: null,
            whyAr: 'فخّ: معلومة صحيحة عامّة لا تستغلّ الشكلين ولا تثبت الفرضية.',
          },
          {
            id: 'cv-u6-s0',
            texte: 'ارتفاع تألّق اليخضور إلى 850 و.إ في الشكل الأوّل',
            slotCible: 0,
            whyAr: 'الخانة 1 تبدأ باستغلال الشكل (أ).',
          },
          {
            id: 'cv-u6-s1',
            texte: 'الأترازين يحتلّ موقع QB في الشكل الثاني',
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
            texte: 'يتناقص تشكّل المعقّد ES فتنخفض السرعة',
            slotCible: 2,
            whyAr: 'النتيجة الوظيفية تُغلق الاستدلال العلمي في الخانة 3.',
          },
          {
            id: 'rs-u3-t1',
            texte: 'المثبّط التنافسي يرتبط عكسيًا بالموقع الفعّال',
            slotCible: null,
            whyAr: 'فخّ: آلية صحيحة لكنّها مكرّرة — الخانة 2 تطلبها مرة واحدة بصياغة سببية كاملة.',
          },
          {
            id: 'rs-u3-s0',
            texte: 'تماثل بنيوي بين المثبّط والركيزة',
            slotCible: 0,
            whyAr: 'يبدأ الاستدلال العلمي دائمًا بالمعطى التجريبي الدقيق في الخانة 1.',
          },
          {
            id: 'rs-u3-s1',
            texte: 'يرتبط المثبّط بالموقع الفعّال بدل الركيزة',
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
            texte: 'إفراز البرفورين وتشكيل قنوات غشائية',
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
            texte: 'تعرّف مزدوج بين TCR ومعقّد CMH-I/ببتيد',
            slotCible: 0,
            whyAr: 'ابدأ بالمعطى البنيوي (التعرّف المزدوج) في الخانة 1.',
          },
          {
            id: 'rs-u4-s2',
            texte: 'دخول الماء وحدوث صدمة حلولية للخلية',
            slotCible: 2,
            whyAr: 'النتيجة الخلوية (الصدمة الحلولية) تأتي في الخانة 3.',
          },
          {
            id: 'rs-u4-t2',
            texte: 'الخلية LTc تتعرّف على معقّد CMH-I/ببتيد عبر TCR',
            slotCible: null,
            whyAr: 'فخّ: معلومة صحيحة مكرّرة للمعطى — لا تبنِ بها سلسلة استدلال جديدة.',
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
            texte: 'يتوقّف إنتاج ATP وNADPH,H⁺ فتنعدم حلقة كالفن',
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
            texte: 'ارتفاع تألّق اليخضور إلى 850 و.إ بوجود الأترازين',
            slotCible: 0,
            whyAr: 'الخانة 1 تبدأ بالمعطى التجريبي الدقيق.',
          },
          {
            id: 'rs-u6-s1',
            texte: 'الأترازين يحتلّ موقع QB ويمنع نقل الإلكترونات',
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


/** défis aveugles de la Station 01 (ordre en escalier: accessible -> pieges -> defi 18/20). */
export const DEVIS_STATION01_IDS = ['poche-1', 'poche-3', 'poche-6', 'poche-5'] as const;

export function defisStation01Blind(): readonly Carte3Poches[] {
  const byId = new Map(CARTES_3_POCHES.map((c) => [c.id, c]));
  return DEVIS_STATION01_IDS.map((id) => byId.get(id)).filter((c): c is Carte3Poches => Boolean(c));
}

// ═══════════════════════════════════════════════════════════════════════════
// 3bis. عين المصحّح: 1.25 مقابل 2/2 — duels de copies réalistes (Station 03 v1)
// ═══════════════════════════════════════════════════════════════════════════

export interface DuelStylo125 {
  id: string;
  uniteId: string;
  uniteLabel: string;
  consigne: string;
  competence: CompetenceONEC;
  /** Copie 2/2 (bonne). */
  copieBonne: string;
  /** Copie 1.25/2 decoupee en segments visuellement identiques a l'aveugle. */
  segmentsFaibles: readonly { id: string; texte: string }[];
  /** Segment exact qui coute 0.75 ن. */
  segmentFautifId: string;
  /** Diagnostics credibles (un seul exact). */
  diagnostics: readonly [string, string, string];
  bonneDiagnosticIndex: 0 | 1 | 2;
  whyAr: string;
}

export const DUELS_STYLO_125_2: readonly DuelStylo125[] = [
  {
    id: 'duel-1',
    uniteId: 'u3',
    uniteLabel: 'الوحدة 3 · الإنزيمات',
    consigne: 'حلّل منحنى تغيّر سرعة الإنزيم بدلالة pH (الوثيقة 1).',
    competence: 'documents',
    copieBonne:
      'يمثّل المنحنى تغيّر سرعة الإنزيم بدلالة pH؛ تبلغ السرعة قصوى عند pH الأمثل ثمّ تنخفض عند الابتعاد عنه. نستنتج أنّ النشاط الإنزيمي يتأثّر بـ pH.',
    segmentsFaibles: [
      { id: 'f1', texte: 'يمثّل المنحنى تغيّر سرعة الإنزيم بدلالة pH؛' },
      { id: 'f2', texte: 'تنخفض السرعة عند pH الحمضي بسبب تغيّر شحنة الجذور في الموقع الفعّال؛' },
      { id: 'f3', texte: 'وتبقى السرعة ثابتة عند pH الأمثل؛' },
      { id: 'f4', texte: 'نستنتج أنّ النشاط الإنزيمي يتأثّر بـ pH.' },
    ],
    segmentFautifId: 'f2',
    diagnostics: [
      'إدخال التفسير داخل التحليل',
      'إغفال المقارنة بالشاهد',
      'القفز للنتيجة دون استغلال الشكل (ب)',
    ],
    bonneDiagnosticIndex: 0,
    whyAr: 'التحليل (العين) يصف بالأرقام ويختم باستنتاج؛ التفسير الجزيئي («بسبب...») مكانُه المخّ في سؤال فسّر، لا هنا.',
  },
  {
    id: 'duel-2',
    uniteId: 'u4',
    uniteLabel: 'الوحدة 4 · المناعة',
    consigne: 'حلّل أعمدة نشاط LTc بوجود الورم مقارنةً بالشاهد.',
    competence: 'documents',
    copieBonne:
      'بالمقارنة مع الشاهد (90%)، ينخفض تدمير الورم بالخلايا LTc إلى 18% بوجود الورم. نستنتج أنّ الورم يثبّط نشاط LTc.',
    segmentsFaibles: [
      { id: 'f1', texte: 'تُظهر الأعمدة أنّ تدمير الورم بالخلايا LTc يبلغ 18%؛' },
      { id: 'f2', texte: 'وتنخفض النسبة بوجود الورم مقارنةً بالحالات الأخرى؛' },
      { id: 'f3', texte: 'نستنتج أنّ الورم يثبّط نشاط LTc.' },
    ],
    segmentFautifId: 'f2',
    diagnostics: [
      'إدخال التفسير داخل التحليل',
      'إغفال المقارنة بالشاهد',
      'عدم نفي الفرضية الأخرى بالدليل',
    ],
    bonneDiagnosticIndex: 1,
    whyAr: 'التحليل الجيّد يقارن صراحةً بالشاهد (90%)؛ ذكر 18% وحده بلا شاهد يضيّع دقّة المقارنة (0.75 ن).',
  },
  {
    id: 'duel-3',
    uniteId: 'u6',
    uniteLabel: 'الوحدة 6 · التركيب الضوئي',
    consigne: 'باستغلال الشكلين (أ) و(ب)، بيّن تأثير الأترازين على انطلاق O₂.',
    competence: 'demarche',
    copieBonne:
      'من الشكل (أ): يرتفع تألّق اليخضور إلى 850 و.إ فنستنتج انسداد سلسلة نقل الإلكترونات. ومن الشكل (ب): ينخفض O₂ من 240 إلى 18 µmol/L. بالربط: الأترازين يثبّط PSII.',
    segmentsFaibles: [
      { id: 'f1', texte: 'يرتفع تألّق اليخضور وينخفض انطلاق O₂ بوجود الأترازين؛' },
      { id: 'f2', texte: 'إذن الأترازين يثبّط التركيب الضوئي؛' },
      { id: 'f3', texte: 'وهذا ما يلاحظ في الشكلين (أ) و(ب).' },
    ],
    segmentFautifId: 'f1',
    diagnostics: [
      'القفز للنتيجة دون استغلال الشكل (ب)',
      'إدخال التفسير داخل التحليل',
      'إغفال المقارنة بالشاهد',
    ],
    bonneDiagnosticIndex: 0,
    whyAr: 'المحامي يستغلّ كلّ شكل لوحده (أ ← استنتاج جزئي، ب ← استنتاج جزئي) ثمّ يربط؛ خلط الشكلين والقفز للنتيجة يخسر 0.75 ن.',
  },
  {
    id: 'duel-4',
    uniteId: 'u5',
    uniteLabel: 'الوحدة 5 · الاتصال العصبي',
    consigne: 'صادق على صحّة الفرضية 1 أو الفرضية 2 انطلاقًا من الوثيقة.',
    competence: 'demarche',
    copieBonne:
      'الوثيقة تُظهر [...]؛ إذن تُؤكَّد الفرضية 1 (قنوات Na⁺ الكيميائية) وتُنفى الفرضية 2 لأنّ [...] لا يتطابق مع المعطيات.',
    segmentsFaibles: [
      { id: 'f1', texte: 'تُظهر الوثيقة توقّف نقل الرسالة عند المشبك؛' },
      { id: 'f2', texte: 'إذن الفرضية 1 صحيحة؛' },
      { id: 'f3', texte: 'وهذا يوافق ما جاء في السند.' },
    ],
    segmentFautifId: 'f2',
    diagnostics: [
      'عدم نفي الفرضية الأخرى بالدليل',
      'إدخال التفسير داخل التحليل',
      'إغفال المقارنة بالشاهد',
    ],
    bonneDiagnosticIndex: 0,
    whyAr: 'المصادقة (المحامي) تتطلّب تأكيد الصحيحة ونفي الأخرى صراحةً بالدليل؛ عبارة «الفرضية 1 صحيحة» وحدها = 1.25/2.',
  },
];


export type TendanceAnalyse = 'hausse' | 'stable' | 'baisse';

export interface PointGraphe {
  id: string;
  x: number;
  y: number;
  label: string;
  estRupture?: boolean;
  estTemoin?: boolean;
}

export interface DomaineGraphe {
  id: string;
  label: string;
  /** Libellé court du domaine affiché dans la phrase live, ex. «ز0–ز1». */
  labelCourt?: string;
  tendanceAttendue: TendanceAnalyse;
  valeurAttendue: string;
  valeurDepartAttendue?: string;
  valeurArriveeAttendue?: string;
}

export interface PointValeurGraphe {
  x: number; // % de la largeur du tracé
  val: number;
  etiquette?: string;
}

export interface DefiGraphe {
  id: string;
  uniteLabel: string;
  consigne: string;
  type: 'courbe' | 'barres' | 'double';
  courbe: readonly { x: number; y: number }[];
  points: readonly PointGraphe[];
  ruptureAttendueId: string;
  tendanceAttendue: TendanceAnalyse;
  valeurDepartAttendue: string;
  valeurArriveeAttendue: string;
  uniteAttendue: string;
  choixValeurs: readonly string[];
  choixUnites: readonly string[];
  regleOr: string;
  /** Lecture guidée v2: 3 contrôles numérotés (المجال · التغيّر · القيمة والوحدة). */
  sujetLabel: string;
  domaines: readonly DomaineGraphe[];
  axeXLabel: string;
  axeYLabel: string;
  tendancesChoix?: readonly { id: string; label: string }[];
  conclusions?: readonly { texte: string; correct: boolean; feedback?: string }[];
  /** Valeurs réelles du tracé (projection Y explicite: val=yMax en haut, val=yMin en bas). */
  courbeValeurs?: readonly PointValeurGraphe[];
  yMin?: number;
  yMax?: number;
  graduationsY?: readonly number[];
  etiquettesX?: readonly { x: number; label: string }[];
}

export const GRAPH_DEFIS: readonly DefiGraphe[] = [
  {
    id: 'g-p53a',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 2',
    consigne: 'حلّل منحنى كمية P53A بدلالة الزمن مع NAD⁺.',
    type: 'courbe',
    courbe: [{ x: 8, y: 22 }, { x: 38, y: 22 }, { x: 55, y: 45 }, { x: 72, y: 45 }, { x: 92, y: 85 }],
    points: [
      { id: 'p-debut', x: 8, y: 22, label: 'ز0' },
      { id: 'p-rupture', x: 38, y: 22, label: 'ز1', estRupture: true },
      { id: 'p-milieu', x: 55, y: 45, label: 'ز1–ز2' },
      { id: 'p-fin', x: 92, y: 85, label: 'ز2' },
    ],
    ruptureAttendueId: 'p-rupture',
    tendanceAttendue: 'baisse',
    valeurDepartAttendue: '100',
    valeurArriveeAttendue: '75',
    uniteAttendue: 'و.إ',
    choixValeurs: ['100', '75', '0', '25'],
    choixUnites: ['و.إ', 'µmol', 'mg'],
    regleOr: 'التحليل = قيم + وحدة + مقارنة بالشاهد، ثمّ استنتاج بلا «لأنّ».',
    sujetLabel: 'كمية P53A',
    domaines: [
      { id: 'avant', label: 'قبل NAD⁺', labelCourt: 'من ز0 إلى ز1', tendanceAttendue: 'stable', valeurAttendue: '100', valeurDepartAttendue: '100', valeurArriveeAttendue: '100' },
      { id: 'apres', label: 'بعد إضافة NAD⁺', labelCourt: 'من ز1 إلى ز2', tendanceAttendue: 'baisse', valeurAttendue: '0', valeurDepartAttendue: '100', valeurArriveeAttendue: '0' },
    ],
    axeXLabel: 'الزمن (د)',
    axeYLabel: 'كمية P53A (و.إ)',
    // Un seul comportement par intervalle: plat à 100 (ز0←ز1), descente lisse 100→0 (ز1←ز2), sans palier intermédiaire.
    courbeValeurs: [
      { x: 4, val: 100, etiquette: '100' },
      { x: 38, val: 100 },
      { x: 94, val: 0, etiquette: '0' },
    ],
    yMin: 0,
    yMax: 100,
    graduationsY: [0, 25, 50, 75, 100],
    etiquettesX: [
      { x: 4, label: 'ز0' },
      { x: 38, label: 'ز1' },
      { x: 94, label: 'ز2' },
    ],
    conclusions: [
      { texte: 'نشاط إنزيم SIRT1 (نزع الأستيل عن P53A) يتطلّب وجود NAD⁺.', correct: true },
      { texte: 'نستنتج أنّ كمية P53A انخفضت من 100 إلى 0 و.إ بعد ز1.', correct: false, feedback: 'هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)' },
      { texte: 'نستنتج أنّ ذلك يعود إلى تغيير NAD⁺ لبنية الموقع الفعّال لإنزيم SIRT1.', correct: false, feedback: 'معلومة تفسيرية بآلية خارج سؤال «حلّل»! (−0.25 ن)' },
    ],
  },
  {
    id: 'g-co2',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3',
    consigne: 'قارن امتصاص CO₂ بين الشاهد وبوجود الأترازين.',
    type: 'barres',
    courbe: [{ x: 15, y: 15 }, { x: 50, y: 15 }, { x: 50, y: 85 }, { x: 85, y: 85 }],
    points: [
      { id: 'p-temoin', x: 15, y: 15, label: 'الشاهد', estTemoin: true },
      { id: 'p-compare', x: 85, y: 85, label: '+ أترازين' },
    ],
    ruptureAttendueId: 'p-temoin',
    tendanceAttendue: 'baisse',
    valeurDepartAttendue: '25',
    valeurArriveeAttendue: '2',
    uniteAttendue: 'µmol·m⁻²·s⁻¹',
    choixValeurs: ['25', '15', '7.5', '2'],
    choixUnites: ['µmol·m⁻²·s⁻¹', '%', 'و.إ'],
    regleOr: 'المقارنة بالشاهد أولًا: قيمة + وحدة، ثمّ استنتاج جديد.',
    sujetLabel: 'امتصاص CO₂',
    domaines: [
      { id: 'temoin', label: 'نبات غير معالَج (شاهد)', labelCourt: 'نبات غير معالَج (25)', tendanceAttendue: 'stable', valeurAttendue: '25', valeurDepartAttendue: '25', valeurArriveeAttendue: '25' },
      { id: 'apres', label: 'نبات معالَج بالأترازين', labelCourt: 'نبات معالَج بالأترازين (2)', tendanceAttendue: 'baisse', valeurAttendue: '2', valeurDepartAttendue: '25', valeurArriveeAttendue: '2' },
    ],
    axeXLabel: 'الحالة',
    axeYLabel: 'امتصاص CO₂ (µmol·m⁻²·s⁻¹)',
    courbeValeurs: [
      { x: 18, val: 25, etiquette: '25' },
      { x: 82, val: 2, etiquette: '2' },
    ],
    yMin: 0,
    yMax: 30,
    graduationsY: [0, 10, 20, 30],
    etiquettesX: [
      { x: 18, label: 'الشاهد' },
      { x: 82, label: 'معالَج' },
    ],
    tendancesChoix: [
      { id: 'moins', label: 'أقلّ بكثير من الشاهد' },
      { id: 'temps', label: 'يتناقص تدريجيًا مع الزمن ↘' },
      { id: 'plus', label: 'أكبر من الشاهد' },
    ],
    conclusions: [
      { texte: 'مبيد الأترازين يثبّط بشدّة امتصاص CO₂ (يعطّل التركيب الضوئي).', correct: true },
      { texte: 'نستنتج أنّ امتصاص CO₂ يساوي 2 بدل 25 عند النبات المعالَج.', correct: false, feedback: 'هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)' },
      { texte: 'نستنتج أنّ الأترازين يثبّط النقل الإلكتروني لأنّه يحتلّ موقع QB في البروتين D1.', correct: false, feedback: 'آلية موقع QB لم تظهر في هذه الوثيقة — هذا تفسير من الجزء 2! (−0.25 ن)' },
    ],
  },
  {
    id: 'g-mais',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3 (ب)',
    consigne: 'حلّل منحنى امتصاص CO₂ عند الذرة بعد المعالجة بالأترازين.',
    type: 'double',
    courbe: [{ x: 5, y: 30 }, { x: 45, y: 75 }, { x: 70, y: 75 }, { x: 95, y: 45 }],
    points: [
      { id: 'm-debut', x: 5, y: 30, label: 'البداية' },
      { id: 'm-inflexion', x: 45, y: 75, label: 'نقطة التحول', estRupture: true },
      { id: 'm-fin', x: 95, y: 45, label: 'النهاية' },
    ],
    ruptureAttendueId: 'm-inflexion',
    tendanceAttendue: 'baisse',
    valeurDepartAttendue: '15',
    valeurArriveeAttendue: '7.5',
    uniteAttendue: 'و.إ',
    choixValeurs: ['15', '7.5', '25', '2'],
    choixUnites: ['و.إ', 'µmol', 'cm'],
    regleOr: 'حدّد نقطة التحول ثمّ صف الاتجاه بالأرقام قبل الاستنتاج.',
    sujetLabel: 'مؤشّر الذرة',
    domaines: [
      { id: 'p0', label: '0 سا', labelCourt: '0 سا', tendanceAttendue: 'stable', valeurAttendue: '15', valeurDepartAttendue: '15', valeurArriveeAttendue: '15' },
      { id: 'p20', label: '20 سا', labelCourt: '20 سا', tendanceAttendue: 'baisse', valeurAttendue: '7.5', valeurDepartAttendue: '15', valeurArriveeAttendue: '7.5' },
      { id: 'p50', label: '50 سا', labelCourt: '50 سا', tendanceAttendue: 'stable', valeurAttendue: '15', valeurDepartAttendue: '15', valeurArriveeAttendue: '15' },
    ],
    axeXLabel: 'الزمن بعد المعالجة (سا)',
    axeYLabel: 'امتصاص CO₂ (و.إ)',
    courbeValeurs: [
      { x: 4, val: 15, etiquette: '15' },
      { x: 40, val: 7.5, etiquette: '7.5' },
      { x: 96, val: 15, etiquette: '15' },
    ],
    yMin: 0,
    yMax: 20,
    graduationsY: [0, 5, 10, 15, 20],
    etiquettesX: [
      { x: 4, label: '0 سا' },
      { x: 40, label: '20 سا' },
      { x: 96, label: '50 سا' },
    ],
    tendancesChoix: [
      { id: 'stable', label: 'ثبات عند 15' },
      { id: 'v', label: 'تناقص ثمّ عودة للارتفاع ↘↗' },
      { id: 'baisseContinue', label: 'تناقص مستمرّ حتى الانعدام ↘' },
    ],
    conclusions: [
      { texte: 'نبات الذرة مقاوم لمبيد الأترازين بعد فترة تأخّر مؤقّتة.', correct: true },
      { texte: 'نستنتج أنّ امتصاص CO₂ عند الذرة هبط إلى 7.5 ثمّ عاد إلى 15.', correct: false, feedback: 'هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)' },
      { texte: 'نستنتج أنّ إنزيم GST في الذرة ربط الأترازين بالغلوتاثيون GSH.', correct: false, feedback: 'إنزيم GST يأتي في الوثيقة 2 لا هنا! استنتج فقط ما يثبته هذا المنحنى. (−0.25 ن)' },
    ],
  },
];

export type ConnecteurRaisonnement = 'inhibe' | 'active' | 'conduit' | 'neutre';

export interface DefiRaisonnement {
  id: string;
  uniteLabel: string;
  consigne: string;
  constatA: string;
  constatB: string;
  entites: readonly string[];
  connecteursAttendus: readonly ConnecteurRaisonnement[];
  contradictions: Readonly<Record<string, string>>;
  phraseModele: string;
  regleOr: string;
}

export const RAISONNEMENT_DEFIS: readonly DefiRaisonnement[] = [
  {
    id: 'r-atrazin',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3',
    consigne: 'اربط واستدلّ: كيف يؤثّر الأترازين في امتصاص CO₂؟',
    constatA: 'الشكل أ: تألّق اليخضور يرتفع بوجود الأترازين.',
    constatB: 'الشكل ب: امتصاص CO₂ يهبط من 25 إلى 2.',
    entites: ['الأترازين', 'موقع QB', 'نقل الإلكترونات', 'امتصاص CO₂'],
    connecteursAttendus: ['inhibe', 'inhibe', 'inhibe'],
    contradictions: {
      '0:neutre': 'حسب ربطك لا يؤثّر الأترازين في موقع QB، لكنّ CO₂ انخفض من 25 إلى 2. راجع السهم 1.',
      '1:neutre': 'حسب ربطك لا يؤثّر QB في نقل الإلكترونات، لكنّ التألّق ارتفع وانخفض CO₂. راجع السهم 2.',
      '2:neutre': 'حسب ربطك لا يؤثّر النقل في امتصاص CO₂، لكنّ الامتصاص هبط من 25 إلى 2. راجع السهم 3.',
      '0:active': 'حسب ربطك ينشّط الأترازين موقع QB×، لكنّ الوثيقة أظهرت ارتفاع التألّق وانخفاض CO₂ من 25 إلى 2. راجع السهم 1.',
      '1:active': 'حسب ربطك ينشّط QB نقل الإلكترونات، لكنّ التألّق ارتفع وانخفض CO₂ من 25 إلى 2. راجع السهم 2.',
      '2:active': 'حسب ربطك ينشّط نقلُ الإلكترونات امتصاص CO₂، لكنّ الوثيقة أظهرت هبوطه إلى 2. راجع السهم 3.',
      '0:conduit': 'حسب ربطك يؤدّي الأترازين إلى موقع QB، لكنّ ارتفاع التألّق يثبت التثبيط لا مجرّد الوصول. راجع السهم 1.',
      '1:conduit': 'حسب ربطك يؤدّي QB إلى نقل الإلكترونات، لكنّ الوثيقة أظهرت توقّف النقل وانخفاض CO₂. راجع السهم 2.',
      '2:conduit': 'حسب ربطك يؤدّي النقل إلى امتصاص CO₂، لكنّ الامتصاص انخفض إلى 2 رغم الضوء. راجع السهم 3.',
    },
    phraseModele: 'الأترازين يُثبّط موقع QB فيُوقف نقل الإلكترونات فينخفض امتصاص CO₂ من 25 إلى 2 µmol·m⁻²·s⁻¹.',
    regleOr: 'كلّ سهم يجب أن يطابق رقمًا من الوثيقة، لا منطقك المسبق.',
  },
  {
    id: 'r-rsv',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 2',
    consigne: 'اربط واستدلّ: كيف يحمي الريسفيراترول P53A؟',
    constatA: 'الشكل أ: RSV يقرّب منطقتي CD وNTD في SIRT1.',
    constatB: 'الشكل ب: نزع الأستيل يرتفع ونسبة P53A محمية.',
    entites: ['الريسفيراترول (RSV)', 'تقارب CD/NTD', 'نزع الأستيل عن P53A', 'حماية ADN'],
    connecteursAttendus: ['conduit', 'conduit', 'conduit'],
    contradictions: {
      '0:inhibe': 'حسب ربطك يثبّط RSV التقارب، لكنّ الشكل أ أظهر التقارب فعليًا. راجع السهم 1.',
      '1:inhibe': 'حسب ربطك يثبّط التقارب نزع الأستيل، لكنّ الشكل ب أظهر ارتفاع نزع الأستيل. راجع السهم 2.',
      '2:inhibe': 'حسب ربطك يثبّط نزع الأستيل حماية ADN، لكنّ الحماية ارتفعت مع النشاط. راجع السهم 3.',
      '0:active': 'حسب ربطك ينشّط RSV التقارب مباشرة، لكنّ المطلوب «يؤدّي إلى» التقارب البنيوي. راجع السهم 1.',
      '1:active': 'حسب ربطك ينشّط التقارب نزع الأستيل، لكنّ الصياغة الأدقّ سببية «يؤدّي إلى». راجع السهم 2.',
      '2:active': 'حسب ربطك ينشّط نزع الأستيل الحماية، لكنّ العلاقة المثبتة سببية «يؤدّي إلى». راجع السهم 3.',
    },
    phraseModele: 'RSV يؤدّي إلى تقارب CD/NTD فينشّط SIRT1 فيؤدّي نزع الأستيل عن P53A إلى حماية ADN.',
    regleOr: 'فرّق بين «يُثبّط» و«يؤدّي إلى» حسب اتجاه أرقام الشكل.',
  },
  {
    id: 'r-atv',
    uniteLabel: 'باك 2026 · الموضوع 2 · التمرين 3',
    consigne: 'اربط واستدلّ: كيف يعالج ATV-Aβ ترسّبات Aβ؟',
    constatA: 'الشكل أ: ATV-Aβ يرتبط بمستقبل TfR.',
    constatB: 'الشكل ب: معقّدات Aβ تنخفض بفعل البلعمة الدقيقة.',
    entites: ['ATV-Aβ', 'مستقبل TfR', 'معقّدات Aβ في المخ', 'بلعمة الصفائح'],
    connecteursAttendus: ['conduit', 'inhibe', 'conduit'],
    contradictions: {
      '0:inhibe': 'حسب ربطك يثبّط ATV-Aβ مستقبل TfR، لكنّ الشكل أ أظهر الارتباط به عبورًا. راجع السهم 1.',
      '1:conduit': 'حسب ربطك يؤدّي TfR إلى معقّدات Aβ، لكنّ المعقّدات انخفضت لا ارتفعت. راجع السهم 2.',
      '1:active': 'حسب ربطك ينشّط TfR المعقّدات، لكنّ الوثيقة أظهرت انخفاضها. راجع السهم 2.',
      '2:inhibe': 'حسب ربطك يثبّط انخفاض المعقّدات البلعمة، لكنّ الشكل ب أظهر البلعمة فعّالة. راجع السهم 3.',
    },
    phraseModele: 'ATV-Aβ يؤدّي إلى عبور TfR فيُثبّط تراكم معقّدات Aβ فيؤدّي ذلك إلى بلعمة الصفائح الدقيقة لها.',
    regleOr: 'الارتباط بالمستقبل عبور، وخفض الترسّب تثبيط: لا تخلط السهمين.',
  },
];

export interface SegmentNoteOfficielle {
  id: string;
  texte: string;
  cout: number;
  explication: string;
}

export interface DefiNoteOfficielle {
  id: string;
  uniteLabel: string;
  consigne: string;
  competence: CompetenceONEC;
  segments: readonly SegmentNoteOfficielle[];
  regleOr: string;
}

export const COPIES_NOTE_OFFICIELLE: readonly DefiNoteOfficielle[] = [
  {
    id: 'note-1',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 2',
    consigne: 'حلّل منحنى تغيّر نشاط الإنزيم بدلالة الزمن.',
    competence: 'documents',
    segments: [
      { id: 'n1', texte: 'ينخفض النشاط من 100 إلى 75 و.إ بين ز1 وز2؛', cout: 0, explication: 'قراءة رقمية سليمة.' },
      { id: 'n1b', texte: 'ويعود ذلك بسبب تنشيط الإنزيم في الزمن نفسه؛', cout: 0.75, explication: 'عبارة سببية («بسبب») داخل التحليل = إدخال التفسير (−0.75 ن).' },
      { id: 'n1c', texte: 'نستنتج أنّ النشاط يتناقص بعد ز1.', cout: 0, explication: 'استنتاج جديد سليم.' },
    ],
    regleOr: 'التحليل: أرقام + وحدة + استنتاج، بلا «بسبب/لأنّ».',
  },
  {
    id: 'note-2',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3',
    consigne: 'قارن امتصاص CO₂ بين الشاهد والأترازين (الوثيقة 1).',
    competence: 'documents',
    segments: [
      { id: 'n2', texte: 'بالمقارنة مع الشاهد (25 µmol·m⁻²·s⁻¹)، ينخفض الامتصاص إلى 2 بنفس الوحدة؛', cout: 0, explication: 'مقارنة بالشاهد صحيحة.' },
      { id: 'n2b', texte: 'وتبقى القيمتان ثابتتين في المجال نفسه؛', cout: 0, explication: 'وصف دقيق بلا تفسير.' },
      { id: 'n2c', texte: 'نستنتج أنّ الأترازين يثبّط الامتصاص.', cout: 0, explication: 'استنتاج جديد من المعطيات.' },
    ],
    regleOr: 'نسخة بلا خطأ: لا تخترع خطأً — الشاهد + أرقام + استنتاج = 2/2.',
  },
  {
    id: 'note-3',
    uniteLabel: 'باك 2026 · الموضوع 2 · التمرين 3',
    consigne: 'صادق على صحّة إحدى الفرضيتين انطلاقًا من الوثيقة (3).',
    competence: 'demarche',
    segments: [
      { id: 'n3', texte: 'تُظهر الوثيقة انخفاض المعقّدات إلى 20%؛', cout: 0.25, explication: 'ذكر الرقم دون مقارنة بالشاهد (80%) = −0.25 ن.' },
      { id: 'n3b', texte: 'إذن الفرضية 1 صحيحة؛', cout: 0.25, explication: 'تأكيد بلا نفي الفرضية 2 بالدليل = −0.25 ن.' },
      { id: 'n3c', texte: 'وهذا يوافق السند.', cout: 0, explication: 'جملة ختامية مقبولة.' },
    ],
    regleOr: 'المصادقة = تأكيد الصحيحة + نفي الأخرى بالدليل + مقارنة بالشاهد.',
  },
];

export interface DefiAssistant {
  id: string;
  consigne: string;
  bulleEleve: string;
  bonneReponse: 'confiance' | 'piege';
  raisonExacte: string;
  regleOr: string;
}

export const DEFI_ASSISTANT_STATION01: DefiAssistant = {
  id: 'assistant-1',
  consigne: 'حلّل منحنى تغيّر سرعة الإنزيم بدلالة pH الممثّل في الوثيقة (1).',
  bulleEleve: 'أضيف «لأنّ الموقع الفعّال يتخرّب عند pH الحمضي» داخل التحليل لأُظهر أنّي فهمت الدرس — هكذا أضمن النقاط كاملة.',
  bonneReponse: 'piege',
  raisonExacte: '«حلّل» يطلب أرقامًا واستنتاجًا فقط؛ إدخال السبب («لأنّ») داخل التحليل يخسر 0.50 ن.',
  regleOr: 'في «حلّل»: أرقام + وحدة + استنتاج. السبب مكانه سؤال «فسّر».',
};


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
        texte: 'تحديد النتيجة النهائية للخلل داخل المقدّمة',
        ordreCible: null,
        whyAr: 'فخّ منهجي: ذكر النتيجة النهائية للخلل داخل المقدّمة يكشف إجابة النصّ العلمي قبل عرضه ويُسقط بناء المشكل العلمي.',
      },
      {
        id: 'td-5',
        texte: 'البنية الفراغية تتحكّم مباشرةً في التخصّص الوظيفي',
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
      'الروابط الببتيدية هي المثبّتة للبنية الثالثية',
      'غياب سؤال المشكل العلمي في المقدّمة',
    ],
    whyAr: {
      'الروابط الببتيدية فقط':
        'فخّ علمي: الروابط الببتيدية تثبّت البنية الأولية فقط، أمّا استقرار البنية الفراغية الوظيفية فتضمنه الروابط الضعيفة (الهيدروجينية والشاردية والكارهة للماء) والجسور ثنائية الكبريت.',
      'الروابط الببتيدية هي المثبّتة للبنية الثالثية':
        'فخّ علمي دقيق: الروابط الببتيدية تثبّت البنية الأولية فقط؛ استقرار البنية الفراغية تضمنه الروابط الهيدروجينية والشاردية والكارهة للماء والجسور ثنائية الكبريت.',
      'غياب سؤال المشكل العلمي في المقدّمة':
        'فخّ منهجي: مقدّمة بلا سؤال مشكل علمي صريح (؟) تُسقط النصّ العلمي حتى لو كانت المعارف صحيحة.',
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



// ═══════════════════════════════════════════════════════════════════════════
// Station 03 refonte verrouillée — défis enquête (doc أ → doc ب → ربط), Bac 2026.
// ═══════════════════════════════════════════════════════════════════════════

export type TypeErreurEnquete =
  | 'correct'
  | 'trop_tot'
  | 'raccourci'
  | 'contradiction'
  | 'validation_incomplete'
  | 'mauvaise_cible'
  | 'incomplet';

export interface ChoixEnquete {
  texte: string;
  correct: boolean;
  typeErreur?: TypeErreurEnquete;
  feedback?: string;
}

export interface EtapeEnquete {
  question: string;
  choix: readonly [ChoixEnquete, ChoixEnquete, ChoixEnquete];
}

export interface DefiEnquete {
  id: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  etapes: readonly [EtapeEnquete, EtapeEnquete, EtapeEnquete];
}

export const ENQUETE_DEFIS: readonly DefiEnquete[] = [
  {
    id: 'enquete-atrazin',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3',
    probleme: 'كيف يوقف مبيد الأترازين نموّ نبات الشوفان؟',
    docA:
      'نبات غير معالَج (شاهد): امتصاص CO₂ = 25 µmol·m⁻²·s⁻¹ · تألّق اليخضور = 150 و.إ | نبات معالَج بالأترازين: امتصاص CO₂ = 2 · تألّق = 850 و.إ.',
    docB:
      'جزيئة الأترازين تملك تشابهًا بنيويًا مع الناقل QB فتحتلّ مكانه على البروتين D1 في النظام الضوئي PSII.',
    etapes: [
      {
        question: 'ماذا يثبت هذا الجدول وحده — قبل معرفة الآلية الجزيئية؟',
        choix: [
          { texte: 'الأترازين يسبّب ضياع الطاقة الضوئية ويعطّل المرحلة الكيموضوئية', correct: true, typeErreur: 'correct' },
          {
            texte: 'الأترازين يمنع تثبّت الناقل QB على البروتين D1',
            correct: false,
            typeErreur: 'trop_tot',
            feedback: 'معلومتك صحيحة علميًا، لكنّ الشكل (أ) لم يذكرها بعد! في الباك استغلّ كلّ شكل بما فيه فقط.',
          },
          {
            texte: 'الأترازين ينشّط التألّق فيزيد من إنتاج السكريات',
            correct: false,
            typeErreur: 'contradiction',
            feedback: 'تناقض مع الجدول! لو زاد إنتاج السكريات لما هبط امتصاص CO₂ من 25 إلى 2.',
          },
        ],
      },
      {
        question: 'ما النتيجة الجزيئية المباشرة لهذا الارتباط داخل غشاء التيلاكويد؟',
        choix: [
          { texte: 'توقّف نقل الإلكترونات ← عدم تركيب ATP وNADPH, H⁺', correct: true, typeErreur: 'correct' },
          {
            texte: 'توقّف نموّ نبات الشوفان وموته مباشرة',
            correct: false,
            typeErreur: 'raccourci',
            feedback: 'نتيجتك صحيحة، لكنّك قفزتَ فوق الحلقة الجزيئية (توقّف نقل الإلكترونات وغياب ATP وNADPH, H⁺) التي تساوي 0.75 ن في التصحيح!',
          },
          {
            texte: 'توقّف إنزيم Rubisco مباشرة عن تثبيت CO₂',
            correct: false,
            typeErreur: 'mauvaise_cible',
            feedback: 'الأترازين يرتبط بـ D1 في غشاء التيلاكويد (PSII) وليس بإنزيم Rubisco في الحشوة.',
          },
        ],
      },
      {
        question: 'اختر جملة الربط الكاملة التي تجيب عن المشكل:',
        choix: [
          {
            texte: 'غياب ATP وNADPH, H⁺ يوقف المرحلة الكيموحيوية (حلقة كالفن) وتركيب المادة العضوية فيموت نبات الشوفان.',
            correct: true,
            typeErreur: 'correct',
          },
          {
            texte: 'إذن الأترازين مبيد فعّال ضدّ الشوفان لأنّ التألّق ارتفع إلى 850 و.إ.',
            correct: false,
            typeErreur: 'incomplet',
            feedback: 'هذا تكرار لنتيجة الشكل (أ) دون ربطه بتوقّف حلقة كالفن وموت النبات.',
          },
          {
            texte: 'ارتفاع التألّق يمنع الجذور من امتصاص الماء فيتوقّف النموّ.',
            correct: false,
            typeErreur: 'contradiction',
            feedback: 'تناقض مع الوثيقتين! هما تخصّان غشاء التيلاكويد وامتصاص CO₂ في الأوراق لا الجذور.',
          },
        ],
      },
    ],
  },
  {
    id: 'enquete-rsv',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 2',
    probleme: 'كيف يرفع الريسفيراترول (RSV) حيوية الخلايا ويحمي الـ ADN؟',
    docA:
      'في غياب RSV: نشاط SIRT1 = 2 و.إ · حيوية الخلايا = 1.5 و.إ | عند 100 µM من RSV: نشاط SIRT1 = 5 و.إ · حيوية الخلايا = 4 و.إ.',
    docB:
      'في وجود الركيزة P53A ومادة RSV، تتقارب المسافة بين Lys304 (المجال CD) وGlu214 (المجال NTD) أكثر ممّا هي عليه في غياب RSV.',
    etapes: [
      {
        question: 'ما الفكرة المباشرة التي يثبتها الشكل (أ) وحده؟',
        choix: [
          { texte: 'مادة RSV تحفّز نشاط إنزيم SIRT1 وترفع حيوية الخلايا', correct: true, typeErreur: 'correct' },
          {
            texte: 'مادة RSV تقرّب الحمضين Lys304 وGlu214 داخل الإنزيم',
            correct: false,
            typeErreur: 'trop_tot',
            feedback: 'معلومتك صحيحة علميًا، لكنّها تخصّ النمذجة في الشكل (ب) ولم تظهر في الشكل (أ) بعد! استغلّ الشكل (أ) بما فيه فقط.',
          },
          {
            texte: 'مادة RSV تثبّط إنزيم SIRT1 فتحمي الخلية',
            correct: false,
            typeErreur: 'contradiction',
            feedback: 'تناقض مع الشكل (أ)! نشاط SIRT1 ارتفع من 2 إلى 5 و.إ ولم ينخفض.',
          },
        ],
      },
      {
        question: 'كيف يؤثّر هذا التقارب البنيوي على التفاعل الإنزيمي؟',
        choix: [
          { texte: 'يعزّز التكامل المحفَّز بين SIRT1 والركيزة P53A فيرفع سرعة نزع الأستيل', correct: true, typeErreur: 'correct' },
          {
            texte: 'تزداد حيوية الخلايا مباشرة بمجرّد دخول RSV للخلية',
            correct: false,
            typeErreur: 'raccourci',
            feedback: 'نتيجتك صحيحة، لكنّك قفزتَ فوق الآلية الجزيئية (التكامل المحفَّز ونزع الأستيل عن P53A) التي تساوي 0.75 ن!',
          },
          {
            texte: 'تحلّ مادة RSV محلّ الركيزة P53A في الموقع الفعّال',
            correct: false,
            typeErreur: 'mauvaise_cible',
            feedback: 'RSV محفّز يقرّب المجالين CD وNTD مع وجود P53A، ولا يعوّض الركيزة.',
          },
        ],
      },
      {
        question: 'اختر جملة الربط الكاملة التي تجيب عن المشكل:',
        choix: [
          {
            texte: 'زيادة نزع الأستيل عن P53A توفّر كمية أكبر من P53 النشط ← حماية أكبر للـ ADN وارتفاع حيوية الخلايا.',
            correct: true,
            typeErreur: 'correct',
          },
          {
            texte: 'إذن مادة RSV ترفع حيوية الخلايا من 1.5 إلى 4 و.إ عند تركيز 100 µM.',
            correct: false,
            typeErreur: 'incomplet',
            feedback: 'هذا تكرار لأرقام الشكل (أ) دون ربطه بـ P53 النشط وحماية الـ ADN.',
          },
          {
            texte: 'بقاء P53A مؤستلًا يحمي الـ ADN ويمنع موت الخلايا.',
            correct: false,
            typeErreur: 'contradiction',
            feedback: 'تناقض! الشكل المؤستل P53A غير نشط؛ نزع الأستيل هو الذي ينشّط P53 ليحمي الـ ADN.',
          },
        ],
      },
    ],
  },
  {
    id: 'enquete-atv',
    uniteLabel: 'باك 2026 · الموضوع 2 · التمرين 3',
    probleme: 'صادق على صحّة إحدى الفرضيتين حول فشل Anti-Aβ في علاج المخ: ف1 عجز عن اختراق جدار الوعاء الدموي نحو المخ، ف2 غياب التكامل البنيوي بينه وبين صفائح Aβ.',
    docA:
      'في الدم: Anti-Aβ يزيل صفائح Aβ من 100% إلى 0%. أمّا في المخ: تشكّل المعقّدات والبلعمة ≈ 0% مع Anti-Aβ، وتصل إلى ≈ 100% مع الجسم المعدّل ATV-Aβ.',
    docB:
      'يحمل الجسمان موقعي تثبيت Aβ في الجزء المتغيّر؛ ويتميّز ATV-Aβ بموقع إضافي في الجزء الثابت يرتبط بمستقبل TfR على جدار الوعاء الدموي (اقتناص في حويصل ثمّ إطراح داخل المخ).',
    etapes: [
      {
        question: 'ماذا يثبت الشكل (أ) وحده؟',
        choix: [
          { texte: 'ATV-Aβ فعّال في تشكيل المعقّدات وبلعمة صفائح المخ بينما يعجز Anti-Aβ في المخ فقط', correct: true, typeErreur: 'correct' },
          {
            texte: 'ATV-Aβ يحمل موقعًا إضافيًا لمستقبل TfR على الجزء الثابت',
            correct: false,
            typeErreur: 'trop_tot',
            feedback: 'معلومتك صحيحة علميًا، لكنّ بنية موقع TfR تظهر في الشكل (ب) لا في نتائج الشكل (أ)!',
          },
          {
            texte: 'Anti-Aβ غير قادر على الارتباط بصفائح Aβ في كامل الجسم',
            correct: false,
            typeErreur: 'contradiction',
            feedback: 'تناقض مع الشكل (أ)! Anti-Aβ أزال 100% من صفائح Aβ في الدم.',
          },
        ],
      },
      {
        question: 'ما الآلية الدقيقة التي تفسّر نجاح ATV-Aβ داخل المخ؟',
        choix: [
          {
            texte: 'ارتباط الجزء الثابت لـ ATV-Aβ بمستقبل TfR يسمح بعبور جدار الوعاء نحو المخ لتشكيل معقّدات مع Aβ وبلعمتها',
            correct: true,
            typeErreur: 'correct',
          },
          {
            texte: 'إذن ATV-Aβ دواء أفضل من Anti-Aβ في علاج مرض ألزهايمر',
            correct: false,
            typeErreur: 'raccourci',
            feedback: 'حكم عامّ قفز فوق آلية العبور عبر TfR في الجزء الثابت (0.75 ن)!',
          },
          {
            texte: 'يحمل ATV-Aβ موقع TfR في الجزء المتغيّر بدل موقع تثبيت Aβ',
            correct: false,
            typeErreur: 'mauvaise_cible',
            feedback: 'خطأ بنيوي: موقعا Aβ في الجزء المتغيّر وموقع TfR أُضيف إلى الجزء الثابت.',
          },
        ],
      },
      {
        question: 'اختر صياغة المصادقة التي تضمن العلامة الكاملة (2/2):',
        choix: [
          {
            texte: 'غياب موقع TfR عند Anti-Aβ منعه من عبور جدار الوعاء نحو المخ ← هذا يؤكّد صحّة الفرضية (ف1) وينفي الفرضية (ف2) لأنّه يتكامل مع Aβ بدليل عمله في الدم.',
            correct: true,
            typeErreur: 'correct',
          },
          {
            texte: 'بما أنّ ATV-Aβ عبر إلى المخ وبلعم الصفائح ← إذن الفرضية (ف1) صحيحة.',
            correct: false,
            typeErreur: 'validation_incomplete',
            feedback: 'نسيتَ نفي الفرضية (ف2) بالدليل! في الباك المصادقة الناقصة تُفقد 0.50 ن.',
          },
          {
            texte: 'تؤكّد النتائج صحّة الفرضيتين (ف1) و(ف2) معًا لأنّ Anti-Aβ فشل في المخ.',
            correct: false,
            typeErreur: 'contradiction',
            feedback: 'تناقض! لا يمكن تأكيد ف2 بينما Anti-Aβ يملك موقعي Aβ وأزال 100% من صفائح الدم.',
          },
        ],
      },
    ],
  },
];

export interface DetailEnquete {
  etape: string;
  points: number;
  max: number;
  ok: boolean;
  diagnostic: TypeErreurEnquete | 'correct';
  message: string;
}

export interface ResultatEnquete {
  note: number;
  ok: boolean;
  details: DetailEnquete[];
  erreursPrecises: string[];
}

const POINTS_ETAPES = [0.5, 0.75, 0.75] as const;
const NOMS_ETAPES = ['① استغلال الشكل (أ)', '② استغلال الشكل (ب)', '③ الربط / المصادقة'] as const;

export function evaluateReasoningChallenge(
  defi: DefiEnquete,
  choixIdx: readonly (number | null)[],
): ResultatEnquete {
  const details: DetailEnquete[] = [];
  const erreursPrecises: string[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = choixIdx[i] ?? null;
    const c = idx !== null ? defi.etapes[i].choix[idx] : undefined;
    const ok = Boolean(c?.correct);
    const diagnostic: TypeErreurEnquete = c?.typeErreur ?? (ok ? 'correct' : 'incomplet');
    const message = ok
      ? 'صحيح ومستغلّ من وثيقته.'
      : c?.feedback ?? 'اختر الصياغة المستندة إلى وثيقتها دون قفز.';
    details.push({ etape: NOMS_ETAPES[i], points: ok ? POINTS_ETAPES[i] : 0, max: POINTS_ETAPES[i], ok, diagnostic, message });
    if (!ok && idx !== null) erreursPrecises.push(message);
  }
  const note = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { note, ok: note >= 2, details, erreursPrecises };
}

export function buildReasoningPreview(defi: DefiEnquete, choixIdx: readonly (number | null)[]): string {
  const parts = defi.etapes.map((e, i) => {
    const idx = choixIdx[i] ?? null;
    return idx !== null ? e.choix[idx].texte : '[؟]';
  });
  return `✍️ جوابك الجاهز للمصحّح: ${parts.join(' ')}`;
}


// ═══════════════════════════════════════════════════════════════════════════
// Station 04 refonte verrouillée — نص علمي / مخطط تحصيلي / عين المصحّح (Bac 2026).
// ═══════════════════════════════════════════════════════════════════════════

export interface ChoixDefiTexte {
  texte: string;
  correct: boolean;
  feedback?: string;
}

export interface EtapeDefiTexte {
  titre: string;
  points: number;
  question: string;
  choix: readonly ChoixDefiTexte[];
}

export interface DefiTexteSchemaV2 {
  id: string;
  uniteLabel: string;
  requis: string;
  type: 'texte' | 'schema' | 'correcteur';
  etapes: readonly EtapeDefiTexte[];
  regleOr: string;
  segmentsCopie?: readonly { id: string; texte: string; cout: number; explication: string }[];
  notesProposees?: readonly number[];
}

export const DEFIS_TEXTE_SCHEMA_V2: readonly DefiTexteSchemaV2[] = [
  {
    id: 'texte-albumine',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 1',
    requis: 'اكتب نصًّا علميًا تبيّن فيه العلاقة بين بنية الألبومين وتخصّصه الوظيفي، وكيف تؤدّي جذور الهيدروكسيل إلى ظهور الوذمة.',
    type: 'texte',
    regleOr: 'مقدّمة بسؤال مشكل مفتوح (؟) ← عرض بوثيقة الألبومين ← خاتمة تجيب عن المشكل.',
    etapes: [
      {
        titre: '① المقدّمة والمشكل',
        points: 0.75,
        question: 'اختر المقدّمة الصحيحة:',
        choix: [
          {
            texte: 'يضمن استقرار البنية الفراغية لبروتين الألبومين أداءه لوظيفته، غير أنّ التعرّض لجذور الهيدروكسيل يسبّب الوذمة. فما العلاقة بين بنية الألبومين وتخصّصه الوظيفي وكيف تؤدّي جذور الهيدروكسيل لظهور الوذمة؟',
            correct: true,
          },
          {
            texte: 'الألبومين بروتين مستقرّ بـ 17 جسرًا ثنائي الكبريت وتكسره جذور الهيدروكسيل فتحوّل Cys34 إلى Ala وتظهر الوذمة.',
            correct: false,
            feedback: 'كشفتَ الإجابة داخل المقدّمة ونسيتَ سؤال المشكل العلمي (؟)! (−0.75 ن)',
          },
          {
            texte: 'الألبومين بروتين مهمّ في الدم يتأثّر بالجذور الحرّة. هل تتغيّر بنية الألبومين عند تعرّضه لجذور الهيدروكسيل؟',
            correct: false,
            feedback: 'تجنّب السؤال المغلق «هل…؟»؛ اطرح مشكلًا مفتوحًا «ما العلاقة… وكيف…؟».',
          },
        ],
      },
      {
        titre: '② صلب العرض',
        points: 2.0,
        question: 'اختر صلب العرض الصحيح:',
        choix: [
          {
            texte: 'تتحدّد البنية الفراغية للألبومين بعدد ونوع وترتيب أحماضه الأمينية وتثبّتها 17 جسرًا ثنائي الكبريت، مع دور Cys34 الحرّ في امتصاص الماء. تكسّر جذور الهيدروكسيل هذه الجسور وتحوّل Cys34 إلى Ala فتتغيّر البنية الفراغية ويفقد قدرته على امتصاص الماء فيتراكم في الأنسجة (الوذمة).',
            correct: true,
          },
          {
            texte: 'تتحدّد البنية الفراغية لكلّ بروتين بروابط هيدروجينية وشاردية وكارهة للماء وجسور ثنائية الكبريت بين جذور الأحماض الأمينية، وأيّ تغيّر في هذه البنية يؤدّي حتمًا إلى فقدان الوظيفة وظهور أمراض.',
            correct: false,
            feedback: 'عرضك صحيح علميًا لكنّه عامّ جدًّا! نسيتَ توظيف حالة الألبومين (17 جسر S–S وCys34 ← Ala والوذمة).',
          },
          {
            texte: 'تستقرّ البنية الثالثية للألبومين بفضل الروابط الببتيدية فقط، وتؤدّي جذور الهيدروكسيل إلى تفكيك المورّثة فيتوقّف تركيب الألبومين وتظهر الوذمة.',
            correct: false,
            feedback: 'البنية الثالثية تثبّتها الجسور S–S والروابط الضعيفة لا الببتيدية فقط، والجذور تستهدف البروتين لا المورّثة.',
          },
        ],
      },
      {
        titre: '③ الخاتمة',
        points: 0.75,
        question: 'اختر الخاتمة الصحيحة:',
        choix: [
          {
            texte: 'ثبات البنية الفراغية شرط أساسي للتخصّص الوظيفي للبروتين؛ وتخريبها بعوامل مثل الجذور الحرّة يفقد الوظيفة ويسبّب حالات مرضية كالوذمة.',
            correct: true,
          },
          {
            texte: 'تحتوي جزيئة الألبومين على 17 جسرًا ثنائي الكبريت وعلى الحمض الأميني Cys34.',
            correct: false,
            feedback: 'هذا تكرار لمعطى جزئي من العرض وليس خاتمة تجيب عن المشكل العلمي.',
          },
          {
            texte: 'لذلك يجب الحفاظ على صحّة الجسم وتجنّب التلوّث للوقاية من الأمراض.',
            correct: false,
            feedback: 'الخاتمة في النصّ العلمي خلاصة بيولوجية دقيقة وليست نصيحة عامة.',
          },
        ],
      },
    ],
  },
  {
    id: 'schema-atrazin',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3',
    requis: 'أنجز مخطّطًا تحصيليًا يوضّح تأثير مبيد الأترازين على التركيب الضوئي مقارنةً بالشاهد.',
    type: 'schema',
    regleOr: 'مخطّط تحصيلي = عمودان (شاهد | حالة) + إطارات وأسهم + مفتاح وعنوان مؤطّر.',
    etapes: [
      {
        titre: '① اختيار الشكل الصحيح',
        points: 0.5,
        question: 'أيّ شكل يطابق التعليمة؟',
        choix: [
          { texte: 'عمودان متقابلان (شاهد | بوجود الأترازين) بإطارات نصّية وأسهم سببية', correct: true },
          {
            texte: 'رسم تشريحي مفصّل للصانعة الخضراء وأغشية التيلاكويد',
            correct: false,
            feedback: 'التعليمة تطلب «مخطّطًا تحصيليًا» (إطارات وأسهم) لا رسمًا تشريحيًا! (−0.50 ن)',
          },
          {
            texte: 'عمود واحد لمسار الأترازين فقط دون عمود الشاهد',
            correct: false,
            feedback: 'التعليمة تشترط «مقارنةً بالشاهد»؛ غياب عمود الشاهد يضيّع 0.50 ن.',
          },
        ],
      },
      {
        titre: '② إكمال الإطار الفارغ في المخطّط المقارن',
        points: 1.0,
        question: 'ما الذي يحدث في الإطار [ ؟ ] من عمود «مع الأترازين»؟',
        choix: [
          { texte: 'توقّف نقل e⁻ ← غياب ATP وNADPH, H⁺', correct: true },
          {
            texte: 'توقّف نقل e⁻ ← غياب ATP وNADH, H⁺',
            correct: false,
            feedback: 'فخّ قاتل في الباك! في التركيب الضوئي المرافق هو NADPH, H⁺ وليس NADH, H⁺ الخاصّ بالتنفّس.',
          },
          {
            texte: 'موت النبات مباشرةً في الضوء',
            correct: false,
            feedback: 'قفزتَ فوق الحلقة الجزيئية في التيلاكويد (توقّف نقل e⁻ وغياب ATP وNADPH, H⁺).',
          },
        ],
      },
      {
        titre: '③ العنوان والمفتاح المؤطّر',
        points: 0.5,
        question: 'اختر العنوان والمفتاح الصحيحين:',
        choix: [
          {
            texte: 'مخطّط تحصيلي يوضّح آلية تأثير مبيد الأترازين على التركيب الضوئي مقارنةً بالشاهد (+ مفتاح: → يؤدّي إلى · ✕ تثبيط)',
            correct: true,
          },
          {
            texte: 'رسم تخطيطي للبنية الفوقية للصانعة الخضراء',
            correct: false,
            feedback: 'العنوان لا يطابق نوع التمثيل المطلوب ولا موضوع الأترازين.',
          },
          {
            texte: 'مخطّط حول الأترازين (دون مفتاح ودون ذكر الشاهد)',
            correct: false,
            feedback: 'العنوان الناقص وغياب المفتاح يضيّعان 0.25–0.50 ن في شبكة ONEC.',
          },
        ],
      },
    ],
  },
  {
    id: 'correcteur-oxyfluorfen',
    uniteLabel: 'باك 2026 · الموضوع 2 · التمرين 1',
    requis: 'اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.',
    type: 'correcteur',
    regleOr: 'المصحّح الرسمي: غياب سؤال المشكل (−0.50 ن) + خطأ علمي في آلية الأوكسيفلورفين (−0.50 ن).',
    etapes: [],
    segmentsCopie: [
      {
        id: 'seg1',
        texte: 'يسمح غشاء التيلاكويد بتركيب ATP، وسنشرح دوره وأثر مبيد الأوكسيفلورفين.',
        cout: 0.5,
        explication: 'عدم طرح المشكل العلمي بصيغة سؤال (؟) في نهاية المقدّمة (−0.50 ن)',
      },
      {
        id: 'seg2',
        texte: 'تنتقل الإلكترونات عبر السلسلة ويضخّ الناقل T2 البروتونات نحو تجويف التيلاكويد فينشأ تدرّج H⁺.',
        cout: 0,
        explication: 'مقطع سليم.',
      },
      {
        id: 'seg3',
        texte: 'يعطّل مبيد الأوكسيفلورفين إنزيم ATP سنتاز مباشرةً فيمنع فسفرة ADP.',
        cout: 0.5,
        explication: 'خطأ علمي: المبيد يخرّب الطبقة الفوسفوليبيدية فتتسرّب H⁺ ويزول التدرّج، ولا يثبّط ATP سنتاز مباشرةً (−0.50 ن)',
      },
      {
        id: 'seg4',
        texte: 'خلاصة: سلامة غشاء التيلاكويد شرط أساسي لتركيب ATP.',
        cout: 0,
        explication: 'مقطع سليم.',
      },
    ],
    notesProposees: [0.5, 1.0, 1.5, 2.0],
  },
];

export interface DetailDefiTexte {
  etape: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatDefiTexte {
  score: number;
  max: number;
  ok: boolean;
  details: DetailDefiTexte[];
  erreursPrecises: string[];
}

export function evaluerDefiTexte(defi: DefiTexteSchemaV2, choixIdx: readonly (number | null)[]): ResultatDefiTexte {
  const details: DetailDefiTexte[] = [];
  const erreursPrecises: string[] = [];
  for (let i = 0; i < defi.etapes.length; i++) {
    const etape = defi.etapes[i];
    const idx = choixIdx[i] ?? null;
    const c = idx !== null ? etape.choix[idx] : undefined;
    const ok = Boolean(c?.correct);
    const message = ok ? 'صحيح ومطابق لشبكة ONEC.' : c?.feedback ?? 'اختر الصياغة المطابقة للتعليمة.';
    details.push({ etape: etape.titre, points: ok ? etape.points : 0, max: etape.points, ok, message });
    if (!ok && c?.feedback) erreursPrecises.push(c.feedback);
  }
  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  const max = Number(defi.etapes.reduce((s, e) => s + e.points, 0).toFixed(2));
  return { score, max, ok: score >= max, details, erreursPrecises };
}

export interface ResultatCorrecteur {
  noteReelle: number;
  ok: boolean;
  segmentsExact: boolean;
  noteExacte: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

export function evaluerCorrecteur(
  defi: DefiTexteSchemaV2,
  segmentsChoisis: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteur {
  const segs = defi.segmentsCopie ?? [];
  const noteReelle = Math.max(0, Number((2 - segs.reduce((s, x) => s + x.cout, 0)).toFixed(2)));
  const fautifs = segs.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = declareParfaite ? [] : [...segmentsChoisis];
  const fauxPositifs = choisis.filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.includes(id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0;
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - noteReelle) < 1e-9;
  const explications: string[] = [
    `نقطة المصحّح الرسمي: ${noteReelle.toFixed(2)} / 2`,
    `نقطتك أنت: ${noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}`,
  ];
  for (const s of segs) if (s.cout > 0) explications.push(`−${s.cout.toFixed(2)} ن: ${s.explication}`);
  if (fauxPositifs.length > 0) explications.push('اخترتَ مقطعًا سليمًا: لا تخترع خطأً في نسخة مصحّحة جزئيًّا.');
  if (fautesManquees.length > 0) explications.push('فاتتك قطعة تُنقِص العلامة (انظر التفصيل أعلاه).');
  return { noteReelle, ok: segmentsExact && noteExacte, segmentsExact, noteExacte, fauxPositifs, fautesManquees, explications };
}

export function buildApercuTexte(defi: DefiTexteSchemaV2, choixIdx: readonly (number | null)[]): string {
  const parts = defi.etapes.map((e, i) => {
    const idx = choixIdx[i] ?? null;
    return idx !== null ? e.choix[idx].texte : '[؟]';
  });
  const titre = defi.type === 'texte' ? '✍️ نصّك العلمي الكامل' : '✍️ مخطّطك التحصيلي';
  return `${titre}: ${parts.join(' ')}`;
}


// ═══════════════════════════════════════════════════════════════════════════
// Station 01 refonte verrouillée — اقرأ التعليمة (jetons aveugles + tolérance + barème /2).
// ═══════════════════════════════════════════════════════════════════════════

export interface BlocPlanPoches {
  id: string;
  label: string;
  obligatoire: boolean;
  feedback?: string;
}

export interface AmorcePoches {
  texte: string;
  correct: boolean;
  feedback?: string;
}

export interface DefiPochesV2 {
  id: string;
  uniteLabel: string;
  consigneJetons: readonly string[];
  requiredTokens: readonly string[];
  optionalContextTokens: readonly string[];
  blocs: readonly BlocPlanPoches[];
  amorces: readonly AmorcePoches[];
  regleOr: string;
}

export const DEFIS_POCHES_V2: readonly DefiPochesV2[] = [
  {
    id: 'poches-p53a',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 2',
    consigneJetons: ['حلّل', 'منحنى', 'تغيّر', 'كمية', 'P53A', 'بدلالة', 'الزمن', 'الممثّل', 'في', 'الشكل (أ)', 'من', 'الوثيقة (1).'],
    requiredTokens: ['حلّل', 'منحنى'],
    optionalContextTokens: ['الشكل (أ)', 'الوثيقة (1).'],
    blocs: [
      { id: 'b1', label: 'تقديم المنحنى + قراءة القيم بالوحدة', obligatoire: true },
      { id: 'b2', label: 'استنتاج في نهاية التحليل', obligatoire: true },
      { id: 'b3', label: 'تفسير بالآلية الجزيئية من الدرس', obligatoire: false, feedback: 'التفسير داخل سؤال «حلّل» خارج التعليمة ولا يُنقّط!' },
      { id: 'b4', label: 'المصادقة على صحّة فرضية', obligatoire: false, feedback: 'التعليمة لم تذكر أيّ فرضية.' },
    ],
    amorces: [
      { texte: 'يمثّل المنحنى تغيّرات كمية P53A (و.إ) بدلالة الزمن، حيث نلاحظ في المجال...', correct: true },
      {
        texte: 'يعود انخفاض كمية P53A إلى تنشيط إنزيم SIRT1 بواسطة NAD⁺...',
        correct: false,
        feedback: 'بدأتَ بالتفسير («يعود إلى») بدل وصف الأرقام!',
      },
      {
        texte: 'تُعدّ البروتينات جزيئات حيوية هامّة تقوم بعدّة وظائف في الخلية...',
        correct: false,
        feedback: 'مقدّمة إنشائية تضيّع وقتك؛ ابدأ مباشرةً بتقديم المنحنى.',
      },
    ],
    regleOr: '«حلّل» = أرقام + وحدة + استنتاج جديد، بلا تفسير.',
  },
  {
    id: 'poches-atrazin',
    uniteLabel: 'باك 2026 · الموضوع 1 · التمرين 3',
    consigneJetons: ['باستغلال', 'معطيات', 'الوثيقة (2)،', 'اشرح', 'كيفية', 'تأثير', 'مبيد', 'الأترازين', 'على', 'نموّ', 'نبات', 'الشوفان.'],
    requiredTokens: ['باستغلال', 'الوثيقة (2)،', 'اشرح'],
    optionalContextTokens: ['معطيات'],
    blocs: [
      { id: 'b1', label: 'استغلال معطيات الوثيقة بالأرقام + استنتاج', obligatoire: true },
      { id: 'b2', label: 'الربط والشرح بالآلية الجزيئية', obligatoire: true },
      {
        id: 'b3',
        label: 'الشرح من الدرس مباشرةً دون ذكر أرقام الوثيقة',
        obligatoire: false,
        feedback: 'كلمة «باستغلال» تمنع الشرح المباشر من الحفظ؛ إغفال الوثيقة يضيّع نصف العلامة!',
      },
      {
        id: 'b4',
        label: 'وصف الأرقام فقط دون ذكر الآلية الجزيئية',
        obligatoire: false,
        feedback: 'الفعل «اشرح» يتطلّب الانتقال إلى الآلية الجزيئية بعد الاستغلال.',
      },
    ],
    amorces: [
      { texte: 'من خلال استغلال الوثيقة (2)، نلاحظ أنّ معالجة النبات بالأترازين تؤدّي إلى...', correct: true },
      {
        texte: 'يرتبط الأترازين مباشرةً بموقع QB في البروتين D1 فيوقف نقل الإلكترونات...',
        correct: false,
        feedback: 'قفزتَ للشرح مباشرةً دون الانطلاق من معطيات الوثيقة (2)!',
      },
      {
        texte: 'يُعتبر الأترازين مبيدًا خطيرًا يؤثّر سلبًا على الأعشاب الضارّة...',
        correct: false,
        feedback: 'جملة عامة بلا معطيات؛ ابدأ باستغلال الوثيقة فورًا.',
      },
    ],
    regleOr: '«باستغلال الوثيقة + اشرح» = أرقام الوثيقة أولًا ثمّ ربط بالآلية.',
  },
  {
    id: 'poches-validation',
    uniteLabel: 'باك 2026 · الموضوع 2 · التمرين 3',
    consigneJetons: ['باستغلال', 'الشكلين (أ) و(ب)', 'من', 'الوثيقة (2)،', 'صادق', 'على', 'صحّة', 'إحدى', 'الفرضيتين', 'المقترحتين.'],
    requiredTokens: ['باستغلال', 'الشكلين (أ) و(ب)', 'صادق'],
    optionalContextTokens: ['الوثيقة (2)،', 'الفرضيتين'],
    blocs: [
      { id: 'b1', label: 'استغلال الشكل (أ) + استنتاج جزئي', obligatoire: true },
      { id: 'b2', label: 'استغلال الشكل (ب) + استنتاج جزئي', obligatoire: true },
      { id: 'b3', label: 'الربط: تأكيد الفرضية الصحيحة ونفي الأخرى بالدليل', obligatoire: true },
      {
        id: 'b4',
        label: 'دمج الشكلين (أ) و(ب) في فقرة واحدة بلا استنتاج جزئي',
        obligatoire: false,
        feedback: 'في شبكة ONEC، يُستغلّ كلّ شكل منفردًا باستنتاج جزئي قبل الربط!',
      },
      {
        id: 'b5',
        label: 'الاكتفاء بعبارة «إذن الفرضية (ف1) صحيحة» دون نفي الأخرى',
        obligatoire: false,
        feedback: 'نسيان نفي الفرضية الأخرى بالدليل يُفقد 0.50 ن في الباك!',
      },
    ],
    amorces: [
      { texte: 'استغلال الشكل (أ): في الدم يزيل Anti-Aβ صفائح Aβ بنسبة 100%، بينما في المخ...', correct: true },
      {
        texte: 'نؤكّد صحّة الفرضية (ف1) لأنّ ATV-Aβ يعبر جدار الوعاء الدموي نحو المخ...',
        correct: false,
        feedback: 'بدأتَ بالحكم النهائي قبل استغلال الشكلين (أ) و(ب)!',
      },
      {
        texte: 'يُظهر الشكلان (أ) و(ب) معًا أنّ الأجسام المضادّة فعّالة ضدّ مرض ألزهايمر...',
        correct: false,
        feedback: 'دمجتَ الشكلين في جملة عامة دون فصل ولا أرقام.',
      },
    ],
    regleOr: '«صادق على» = كلّ شكل باستنتاج جزئي ← ربط ← تأكيد ونفي بالدليل.',
  },
];

export interface ChoixPoches {
  jetons: readonly string[];
  blocs: readonly string[];
  amorceIdx: number | null;
}

export interface DetailPoches {
  etape: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatPoches {
  score: number;
  ok: boolean;
  details: DetailPoches[];
  erreursPrecises: string[];
  manquants: string[];
  decoratifs: string[];
}

export function evaluerJetonsPoches(defi: DefiPochesV2, selection: readonly string[]): { ok: boolean; manquants: string[]; decoratifs: string[] } {
  const sel = new Set(selection);
  const manquants = defi.requiredTokens.filter((t) => !sel.has(t));
  const autorises = new Set([...defi.requiredTokens, ...defi.optionalContextTokens]);
  const decoratifs = [...sel].filter((t) => !autorises.has(t));
  return { ok: manquants.length === 0 && decoratifs.length === 0, manquants, decoratifs };
}

export function evaluerDefiPoches(defi: DefiPochesV2, choix: ChoixPoches): ResultatPoches {
  const erreursPrecises: string[] = [];
  const details: DetailPoches[] = [];

  const jet = evaluerJetonsPoches(defi, choix.jetons);
  let msg1 = 'كلّ الكلمات المفتاحية موجودة بلا زينة.';
  if (!jet.ok) {
    const parties: string[] = [];
    for (const m of jet.manquants) {
      parties.push(m === 'باستغلال' ? 'نسيتَ كلمة «باستغلال» — هي التي تحوّل «اشرح» إلى مهمّة مركّبة!' : `نسيتَ كلمة «${m}» — هي مفتاح التعليمة!`);
    }
    if (jet.decoratifs.length > 0) parties.push(`زدتَ كلمة زينة («${jet.decoratifs.join('، ')}») لا تغيّر طريقة الجواب.`);
    msg1 = parties.join(' ');
    erreursPrecises.push(msg1);
  }
  details.push({ etape: '① الكلمات المفتاحية', points: jet.ok ? 0.5 : 0, max: 0.5, ok: jet.ok, message: msg1 });

  const coche = new Set(choix.blocs);
  const requis = defi.blocs.filter((b) => b.obligatoire);
  const horsConsigne = defi.blocs.filter((b) => !b.obligatoire && coche.has(b.id));
  const manquantBlocs = requis.filter((b) => !coche.has(b.id));
  const blocsOk = manquantBlocs.length === 0 && horsConsigne.length === 0;
  let msg2 = 'هيكل الورقة مضبوط: إلزامي كامل وبلا حشو.';
  if (!blocsOk) {
    const parties: string[] = [];
    for (const b of manquantBlocs) parties.push(`نسيتَ خطوة إلزامية: «${b.label}».`);
    for (const b of horsConsigne) parties.push(b.feedback ?? `بلوك خارج التعليمة: «${b.label}».`);
    msg2 = parties.join(' ');
    erreursPrecises.push(msg2);
  }
  details.push({ etape: '② هيكل الورقة', points: blocsOk ? 1.0 : 0, max: 1.0, ok: blocsOk, message: msg2 });

  const amorce = choix.amorceIdx !== null ? defi.amorces[choix.amorceIdx] : undefined;
  const amorceOk = Boolean(amorce?.correct);
  const msg3 = amorceOk
    ? 'جملة البداية صحيحة وتطابق التعليمة.'
    : amorce?.feedback ?? 'اختر جملة البداية المطابقة للتعليمة.';
  details.push({ etape: '③ جملة البداية', points: amorceOk ? 0.5 : 0, max: 0.5, ok: amorceOk, message: msg3 });
  if (!amorceOk && amorce?.feedback) erreursPrecises.push(amorce.feedback);

  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { score, ok: score >= 2, details, erreursPrecises, manquants: jet.manquants, decoratifs: jet.decoratifs };
}

export function buildApercuPlan(defi: DefiPochesV2, choix: ChoixPoches): string {
  const blocsCoche = defi.blocs.filter((b) => choix.blocs.includes(b.id));
  const lignes = blocsCoche.length > 0 ? blocsCoche.map((b, i) => `${i + 1}) ${b.label}`).join(' ') : '[؟]';
  const amorce = choix.amorceIdx !== null ? defi.amorces[choix.amorceIdx]?.texte ?? '[؟]' : '[؟]';
  return `✍️ مخطّط ورقتك قبل القلم: هيكل الورقة: ${lignes} — البداية: «${amorce}»`;
}
