// محرّك «مصنع إتقان الوحدة» لصفحة الوحدات (4 كتل نشطة منظّمة لكل وحدة):
//   1. الفهم السريع بلا حشو: بطاقة الآلية في 3 أزمنة (الشرط ← الآلية ← النتيجة) + 3 فخاخ كلاسيكية
//   2. التثبيت النشط (3 د): «أكمل بيانات الوثيقة» (لمس 4 أرقام على مخطّط) + «رتّب المراحل»
//   3. أفكار الباك المتكرّرة (4 أفكار حقيقية مربوطة مباشرة بتمارين الباك في وضع البوصلة)
//   4. اختبار جاهزية الفرض (10 د · /10): سؤال درس + سؤال وثيقة يحدّث التقدّم ويسجّل الأخطاء في errorLog

import { UNITE_PAR_ID } from '../programme';
import { SUJETS_OFFICIELS } from '../sujetsOfficiels';
import { SEQUENCES_BIOLOGIQUES_23H } from '../../utils/session23h';
import { obtenirRappelCours20s } from './boussoleEngine';

export interface EtiquetteSchemaUnite {
  numero: 1 | 2 | 3 | 4;
  zoneIndice: string;
  bonneEtiquette: string;
  choix: [string, string, string];
}

export interface IdeeBacRecurrente {
  id: string;
  titre: string;
  frequence: string;
  sujetId: string;
  exoNum: 1 | 2 | 3;
}

export interface QuestionControle10 {
  id: string;
  type: 'cours' | 'document';
  bareme: 5;
  enonce: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  explication: string;
  piege: string;
}

export interface StudioUnitePack {
  uniteId: string;
  mecanisme3Temps: {
    condition: string;
    mecanisme: string;
    resultat: string;
  };
  pieges3: [string, string, string];
  schemaTitre: string;
  schemaEtiquettes: [
    EtiquetteSchemaUnite,
    EtiquetteSchemaUnite,
    EtiquetteSchemaUnite,
    EtiquetteSchemaUnite,
  ];
  ordreTitre: string;
  ordreEtapes: [string, string, string, string];
  ideesBac: IdeeBacRecurrente[];
  controle10: [QuestionControle10, QuestionControle10];
}

const PACKS_MANUELS_U1_U4: Record<string, StudioUnitePack> = {
  u1: {
    uniteId: 'u1',
    mecanisme3Temps: {
      condition: 'مورّثة على ADN في النواة + ARN بوليميراز + ريبوزومات وARNt منشّط في الهيولى.',
      mecanisme: 'استنساخ السلسلة المستنسخة إلى ARNm ← خروجه للهيولى ← ترجمة الرامزات (AUG إلى رامزة توقّف).',
      resultat: 'إنتاج سلسلة ببتيدية محدّدة العدد والنوع والترتيب للأحماض الأمينية.',
    },
    pieges3: [
      'لا تخلط بين السلسلة المستنسخة (المكمّلة لـ ARNm) وغير المستنسخة (المطابقة لـ ARNm باستبدال T بـ U).',
      'رامزة التوقّف (UAA / UAG / UGA) لا تشفّر لأيّ حمض أميني، لذا عدد الأحماض = عدد الرامزات − 1.',
      'مضاد حيوي مثل ألفا أمانيتين يُثبّط ARN بوليميراز (الاستنساخ) وليس الريبوزوم (الترجمة).',
    ],
    schemaTitre: 'أكمل بيانات مخطّط الترجمة على مستوى الريبوزوم',
    schemaEtiquettes: [
      {
        numero: 1,
        zoneIndice: 'شريط يحمل تتابع الرامزات (AUG...)',
        bonneEtiquette: 'جزيئة ARNm',
        choix: ['جزيئة ARNm', 'سلسلة ADN المستنسخة', 'إنزيم ARN بوليميراز'],
      },
      {
        numero: 2,
        zoneIndice: 'الموقع الذي يستقبل ARNt الحامل للحمض الأميني الجديد',
        bonneEtiquette: 'الموقع A في تحت الوحدة الكبرى',
        choix: ['الموقع A في تحت الوحدة الكبرى', 'الموقع P للانطلاق', 'الثقب النووي'],
      },
      {
        numero: 3,
        zoneIndice: 'جزيئة تحمل رامزة مضادة وحمضًا أمينيًا نوعيًا',
        bonneEtiquette: 'ARNt المنشّط',
        choix: ['ARNt المنشّط', 'ARNr البنيوي', 'حمض أميني حر'],
      },
      {
        numero: 4,
        zoneIndice: 'الرابطة المتشكّلة بين الحمضين الأمينيين في الموقعين P وA',
        bonneEtiquette: 'رابطة ببتيدية',
        choix: ['رابطة ببتيدية', 'جسر ثنائي الكبريت', 'رابطة هيدروجينية'],
      },
    ],
    ordreTitre: 'رتّب المراحل الأربعة لتركيب البروتين',
    ordreEtapes: SEQUENCES_BIOLOGIQUES_23H.u1.etapes,
    ideesBac: [
      { id: 'u1-i1', titre: 'مضاد حيوي يثبّط تنشيط الأحماض الأمينية (ML901)', frequence: 'متكرّرة جدًّا', sujetId: '2023-1', exoNum: 2 },
      { id: 'u1-i2', titre: 'تأثير بروتينات RIP المعطّلة للريبوزوم ضد الأورام', frequence: 'باك 2025', sujetId: '2025-1', exoNum: 1 },
      { id: 'u1-i3', titre: 'طفرة استبدال تؤدّي إلى فقدان الوظيفة أو رامزة توقّف', frequence: 'متكرّرة جدًّا', sujetId: '2023-2', exoNum: 1 },
      { id: 'u1-i4', titre: 'علاقة التسلسل النوكليوتيدي ببنية البروتين (الألبومين)', frequence: 'باك 2026', sujetId: '2026-1', exoNum: 1 },
    ],
    controle10: [
      {
        id: 'u1-c1',
        type: 'cours',
        bareme: 5,
        enonce: 'سلسلة ARNm تحتوي على 102 نوكليوتيدة وتنتهي برامزة توقّف UAA. كم عدد الأحماض الأمينية في السلسلة الببتيدية الناتجة؟',
        options: ['33 حمضًا أمينيًا (لأن رامزة التوقّف لا تُترجم)', '34 حمضًا أمينيًا', '102 حمضًا أمينيًا'],
        bonneIndex: 0,
        explication: '102 ÷ 3 = 34 رامزة، نطرح رامزة التوقّف (UAA) فيبقى 33 حمضًا أمينيًا.',
        piege: 'نسيان طرح رامزة التوقّف يُفقدك النقطة الكاملة في الحساب.',
      },
      {
        id: 'u1-c2',
        type: 'document',
        bareme: 5,
        enonce: 'وثيقة: عند إضافة مادة X، تستمر كمية ARNm في الارتفاع بينما تنعدم كمية البروتينات المدمجة لليوسين المشعّ. ماذا تستنتج؟',
        options: [
          'المادة X تثبّط مرحلة الترجمة ولا تؤثّر على الاستنساخ.',
          'المادة X تثبّط إنزيم ARN بوليميراز في النواة.',
          'المادة X تدمّر المورّثة في الـ ADN.',
        ],
        bonneIndex: 0,
        explication: 'استمرار ارتفاع ARNm يثبت سلامة الاستنساخ، وانعدام دمج اليوسين يثبت توقّف الترجمة.',
        piege: 'لا تحكم بتوقّف الاستنساخ إذا أظهرت الوثيقة استمرار تشكّل ARNm.',
      },
    ],
  },

  u2: {
    uniteId: 'u2',
    mecanisme3Temps: {
      condition: 'سلسلة ببتيدية بتتابع محدّد من الأحماض الأمينية (جذور R حامضية/قاعدية/كارهة للماء/كبريتية).',
      mecanisme: 'تشكّل روابط هيدروجينية (ثانوية α/β) ثم جسور ثنائية الكبريت + روابط شاردية + كارهة للماء (ثالثية/رابعية).',
      resultat: 'بنية فراغية مستقرة تفرض التخصّص الوظيفي؛ تكسير الروابط يُسبّب التميع وفقدان الوظيفة.',
    },
    pieges3: [
      'عند pH < pHi يسلك الحمض الأميني سلوك قاعدة (شحنة +، يهاجر نحو القطب السالب) — لا تعكس القاعدة!',
      'الجسر ثنائي الكبريت (S–S) يتشكّل حصريًا بين جذري حمضين أمينيين من نوع السيستئين (Cys).',
      'البنية الرابعية تتطلّب تجمّع سلسلتين ببتيديتين أو أكثر (تحت وحدات) وليس مجرد انطواء سلسلة واحدة.',
    ],
    schemaTitre: 'أكمل بيانات مستويات البنية الفراغية والروابط',
    schemaEtiquettes: [
      {
        numero: 1,
        zoneIndice: 'الرابطة بين –COOH لحمض أميني و–NH₂ للموالي',
        bonneEtiquette: 'رابطة ببتيدية (بنية أولية)',
        choix: ['رابطة ببتيدية (بنية أولية)', 'رابطة شاردية', 'جسر ثنائي الكبريت'],
      },
      {
        numero: 2,
        zoneIndice: 'الرابطة المثبّتة للحلزون α والوريقة المطوية β',
        bonneEtiquette: 'روابط هيدروجينية (CO…NH)',
        choix: ['روابط هيدروجينية (CO…NH)', 'جسور ثنائية الكبريت', 'روابط كارهة للماء'],
      },
      {
        numero: 3,
        zoneIndice: 'الرابطة التساهمية القوية بين جذري السيستئين',
        bonneEtiquette: 'جسر ثنائي الكبريت (S–S)',
        choix: ['جسر ثنائي الكبريت (S–S)', 'رابطة شاردية (COO⁻…NH₃⁺)', 'رابطة ببتيدية'],
      },
      {
        numero: 4,
        zoneIndice: 'تجمّع عدّة تحت وحدات (سلاسل ببتيدية) بوظيفة موحّدة',
        bonneEtiquette: 'البنية الرابعية',
        choix: ['البنية الرابعية', 'البنية الثالثية', 'البنية الثانوية'],
      },
    ],
    ordreTitre: 'رتّب مراحل اكتساب البروتين لبنيته الوظيفية',
    ordreEtapes: SEQUENCES_BIOLOGIQUES_23H.u2.etapes,
    ideesBac: [
      { id: 'u2-i1', titre: 'تأكسد السيستئين 34 وانكسار الجسور الكبريتية في الألبومين', frequence: 'باك 2026', sujetId: '2026-1', exoNum: 1 },
      { id: 'u2-i2', titre: 'الهجرة الكهربائية للأحماض الأمينية والسمّ PcTx1 (Arg27→Leu)', frequence: 'باك 2026', sujetId: '2026-2', exoNum: 2 },
      { id: 'u2-i3', titre: 'طفرة تغيّر حمضًا أمينيًا في الموقع الفعّال لـ P53 (التدخين)', frequence: 'باك 2024', sujetId: '2024-1', exoNum: 3 },
      { id: 'u2-i4', titre: 'علاقة الطفرات باستقرار البنية الفراغية والتخصّص الوظيفي', frequence: 'متكرّرة جدًّا', sujetId: '2023-2', exoNum: 1 },
    ],
    controle10: [
      {
        id: 'u2-c1',
        type: 'cours',
        bareme: 5,
        enonce: 'حمض أميني pHi = 6 وُضع في محلول الهجرة الكهربائية عند pH = 2. ما شحنته وإلى أيّ قطب يهاجر؟',
        options: [
          'شحنته موجبة (+) ويهاجر نحو القطب السالب (المهبط).',
          'شحنته سالبة (−) ويهاجر نحو القطب الموجب.',
          'متعادل كهربائيًا ويبقى في المنتصف.',
        ],
        bonneIndex: 0,
        explication: 'بما أنّ pH < pHi فالوسط حامضي: يتأين –NH₂ إلى –NH₃⁺ فيحمل شحنة موجبة ويهاجر للقطب السالب.',
        piege: 'الخطأ الأكثر شيوعًا هو ربط الوسط الحامضي بالشحنة السالبة.',
      },
      {
        id: 'u2-c2',
        type: 'document',
        bareme: 5,
        enonce: 'وثيقة: معالجة بروتين الألبومين بمادة مُكسّرة للجسور ثنائية الكبريت أدّت لفقدان وظيفته رغم بقاء تتابع الأحماض سليمًا. ماذا تستنتج؟',
        options: [
          'تتوقّف وظيفة البروتين على استقرار بنيته الفراغية التي تثبّتها الجسور ثنائية الكبريت.',
          'المادة كسّرت الروابط الببتيدية وهدمت السلسلة الأولية.',
          'البروتين لا يحتاج بنية فراغية لأداء وظيفته.',
        ],
        bonneIndex: 0,
        explication: 'بقاء التتابع الأولي سليمًا مع فقدان الوظيفة يُثبت أنّ البنية الفراغية (المثبّتة بالجسور S–S) هي أساس التخصّص.',
        piege: 'تكسير الروابط الجانبية لا يكسر الروابط الببتيدية في البنية الأولية.',
      },
    ],
  },

  u3: {
    uniteId: 'u3',
    mecanisme3Temps: {
      condition: 'إنزيم ذو موقع فعّال متخصّص + ركيزة نوعية + pH وحرارة مثليين.',
      mecanisme: 'اقتراب الركيزة ← تكامل بنيوي محفّز (موقع التثبيت) ← تشكّل المعقّد ES ← تحفيز التفاعل (موقع التحفيز).',
      resultat: 'إنتاج الناتج P بسرعة قصوى Vmax عند التشبّع، وعودة الإنزيم حرًّا سليمًا.',
    },
    pieges3: [
      'التكامل البنيوي «محفّز» (يتغيّر شكل الموقع الفعّال قليلًا عند اقتراب الركيزة) وليس قفلًا ومفتاحًا صلبًا.',
      'ثبات السرعة Vmax عند تراكيز عالية من الركيزة سببه تشبّع كلّ المواقع الفعّالة وليس توقّف الإنزيم.',
      'درجة الحرارة المرتفعة تُتلف البنية الفراغية (تخريب غير عكسي)، بينما البرودة تُبطئ الحركة فقط (تأثير عكسي).',
    ],
    schemaTitre: 'أكمل بيانات آلية عمل الموقع الفعّال للإنزيم',
    schemaEtiquettes: [
      {
        numero: 1,
        zoneIndice: 'أحماض أمينية تحدّد نوعية ارتباط الركيزة',
        bonneEtiquette: 'موقع التثبيت',
        choix: ['موقع التثبيت', 'موقع التحفيز', 'الغشاء الهيولي'],
      },
      {
        numero: 2,
        zoneIndice: 'أحماض أمينية تتدخّل في كسر/تشكيل روابط الركيزة',
        bonneEtiquette: 'موقع التحفيز',
        choix: ['موقع التحفيز', 'الجسر الكبريتي الخارجي', 'الموقع A'],
      },
      {
        numero: 3,
        zoneIndice: 'الحالة الانتقالية عند ارتباط الإنزيم بالركيزة',
        bonneEtiquette: 'المعقّد إنزيم–ركيزة (ES)',
        choix: ['المعقّد إنزيم–ركيزة (ES)', 'المعقّد المناعي', 'الناتج النهائي P'],
      },
      {
        numero: 4,
        zoneIndice: 'مادة مشابهة للركيزة ترتبط بالموقع الفعّال فتمنع التفاعل',
        bonneEtiquette: 'مثبّط تنافسي',
        choix: ['مثبّط تنافسي', 'مرافق إنزيمي منشّط', 'ركيزة طبيعية'],
      },
    ],
    ordreTitre: 'رتّب المراحل الأربعة للتحفيز الإنزيمي',
    ordreEtapes: SEQUENCES_BIOLOGIQUES_23H.u3.etapes,
    ideesBac: [
      { id: 'u3-i1', titre: 'تنشيط إنزيم SIRT1 بمادة RSV والمرافق NAD⁺', frequence: 'باك 2026', sujetId: '2026-1', exoNum: 2 },
      { id: 'u3-i2', titre: 'طفرة في الموقع الفعّال لإنزيم SOD وتراكم الجذور الحرّة ROS', frequence: 'باك 2025', sujetId: '2025-2', exoNum: 2 },
      { id: 'u3-i3', titre: 'تثبيط تنافسي لإنزيم الأروماتاز بمادة الكيرستين ضد السرطان', frequence: 'باك 2023', sujetId: '2023-1', exoNum: 3 },
      { id: 'u3-i4', titre: 'تثبيط إنزيم التنشيط تيروزين-ARNt سنتيتاز بدواء ML901', frequence: 'باك 2023', sujetId: '2023-1', exoNum: 2 },
    ],
    controle10: [
      {
        id: 'u3-c1',
        type: 'cours',
        bareme: 5,
        enonce: 'لماذا ينخفض نشاط الإنزيم عند تغيير الـ pH بعيدًا عن القيمة المثلى؟',
        options: [
          'تتغيّر الحالة الكهربائية لجذور الأحماض الأمينية في الموقع الفعّال فتختلّ الروابط الشاردية ويصعب تشكّل المعقّد ES.',
          'تنكسر الروابط الببتيدية ويتفكّك الإنزيم إلى أحماض أمينية حرة.',
          'تختفي الركيزة من الوسط التجريبي.',
        ],
        bonneIndex: 0,
        explication: 'الـ pH يؤثّر على تأيّن الجذور (COO⁻ / NH₃⁺) في الموقع الفعّال، فيمنع التكامل البنيوي وتشكّل ES.',
        piege: 'تجنّب القول إنّ تغيّر pH يكسر الروابط الببتيدية.',
      },
      {
        id: 'u3-c2',
        type: 'document',
        bareme: 5,
        enonce: 'وثيقة: عند رفع تركيز الركيزة بشكل مستمر، نلاحظ ارتفاع السرعة الابتدائية ثم ثباتها عند Vmax. ما التفسير الصحيح لثبات السرعة؟',
        options: [
          'تشبّع جميع المواقع الفعّالة لجزيئات الإنزيم بالركيزة.',
          'تلف الإنزيم وتوقّفه عن العمل نهائيًا.',
          'نفاد الركيزة من الوسط.',
        ],
        bonneIndex: 0,
        explication: 'ثبات السرعة عند Vmax يعني أن الإنزيم يعمل بأقصى طاقته لأن كلّ مواقعه الفعّالة مشغولة.',
        piege: 'ثبات السرعة لا يعني توقّف التفاعل! التفاعل مستمر بأقصى سرعة.',
      },
    ],
  },

  u4: {
    uniteId: 'u4',
    mecanisme3Temps: {
      condition: 'دخول مستضد غريب (لاذات) وتقديم محدّداته عبر CMH-I أو CMH-II.',
      mecanisme: 'انتقاء لمّي لـ LB/LT8/LT4 ← إفراز IL-2 من LTh ← تكاثر وتمايز إلى بلاسموسيت أو LTc.',
      resultat: 'إقصاء المستضد بمعقّدات مناعية + بلعمة (خلطية) أو تخريب الخلية المصابة بالبرفورين (خلوية).',
    },
    pieges3: [
      'الخلايا LT4 (بعد تمايزها إلى LTh) ضرورية لتحفيز كلّ من الاستجابة الخلطية (LB) والخلوية (LT8) معًا عبر IL-2.',
      'تدمير فيروس VIH لخلايا LT4 يُوقف إفراز IL-2 فينهار شقّا المناعة النوعية معًا (السيدا).',
      'الجسم المضاد لا يحلّل المستضد بل يُشكّل معه معقّدًا مناعيًا يُبطل مفعوله ويسرّع بلعمته.',
    ],
    schemaTitre: 'أكمل بيانات مراحل الاستجابة المناعية النوعية',
    schemaEtiquettes: [
      {
        numero: 1,
        zoneIndice: 'بروتينات غشائية تعرض البيبتيد المستضدي لـ LT8 أو LT4',
        bonneEtiquette: 'جزيئات CMH (I و II)',
        choix: ['جزيئات CMH (I و II)', 'قنوات Ca²⁺ الفولطية', 'إنزيم ATP سنتاز'],
      },
      {
        numero: 2,
        zoneIndice: 'المبلّغ الكيميائي الذي تفرزه LTh لتحفيز تكاثر LB وLT8',
        bonneEtiquette: 'الأنترلوكين 2 (IL-2)',
        choix: ['الأنترلوكين 2 (IL-2)', 'الأستيل كولين', 'البرفورين'],
      },
      {
        numero: 3,
        zoneIndice: 'الخلية الناتجة عن تمايز LB والمسؤولة عن إفراز الأجسام المضادة',
        bonneEtiquette: 'الخلية البلازمية (بلاسموسيت)',
        choix: ['الخلية البلازمية (بلاسموسيت)', 'الخلية LTc السامّة', 'البلعمية الكبيرة'],
      },
      {
        numero: 4,
        zoneIndice: 'البروتين الذي تفرزه LTc لإحداث ثقوب في غشاء الخلية المصابة',
        bonneEtiquette: 'البرفورين',
        choix: ['البرفورين', 'الأجسام المضادة Ig', 'المستقبل TCR'],
      },
    ],
    ordreTitre: 'رتّب المراحل الأربعة للاستجابة المناعية النوعية',
    ordreEtapes: SEQUENCES_BIOLOGIQUES_23H.u4.etapes,
    ideesBac: [
      { id: 'u4-i1', titre: 'الأجسام المضادة Anti-Aβ وATV-Aβ في علاج الزهايمر', frequence: 'باك 2026', sujetId: '2026-2', exoNum: 3 },
      { id: 'u4-i2', titre: 'نقل الدم A→O وتحويل المستضد A بإنزيم NAGA', frequence: 'باك 2025', sujetId: '2025-2', exoNum: 3 },
      { id: 'u4-i3', titre: 'دورة فيروس VIH داخل LT4 ودواء Zalcitabine', frequence: 'باك 2024', sujetId: '2024-1', exoNum: 1 },
      { id: 'u4-i4', titre: 'كيف تحمي خلايا LTc نفسها من البرفورين؟', frequence: 'باك 2023', sujetId: '2023-2', exoNum: 2 },
    ],
    controle10: [
      {
        id: 'u4-c1',
        type: 'cours',
        bareme: 5,
        enonce: 'ما الدور الحقيقي للمعقّد المناعي (جسم مضاد – مستضد) في الاستجابة الخلطية؟',
        options: [
          'إبطال مفعول المستضد ومنع تكاثره وتسهيل التخلّص منه بالبلعمة.',
          'تحليل المستضد وهضمه مباشرة بواسطة الجسم المضاد وحده.',
          'إحداث ثقوب بالبرفورين في غشاء البكتيريا.',
        ],
        bonneIndex: 0,
        explication: 'الجسم المضاد يرتبط بمحدّد المستضد لإبطال مفعوله، ثم ترتبط البلعمية بجزئه الثابت Fc فتبلعم المعقّد.',
        piege: 'القول إن الجسم المضاد يقتل المستضد مباشرةً خطأ كلاسيكي يُفقد 0.50 ن.',
      },
      {
        id: 'u4-c2',
        type: 'document',
        bareme: 5,
        enonce: 'وثيقة: في وسط يحوي مستضدًا + LB فقط، يكون إنتاج الأجسام المضادة ضعيفًا جدًّا، وعند إضافة LTh يرتفع بقوّة. ماذا تستنتج؟',
        options: [
          'تتطلّب الخلايا LB تعاونًا مناعيًا (تحفيزًا بـ IL-2 من LTh) للتكاثر والتمايز بكفاءة.',
          'الخلايا LTh هي التي تفرز الأجسام المضادة مباشرة.',
          'الخلايا LB لا تستطيع التعرّف على المستضد.',
        ],
        bonneIndex: 0,
        explication: 'التعاون المناعي عبر IL-2 المفرز من LTh ضروري لتضخيم تكاثر وتمايز LB المنتقاة إلى بلاسموسيت.',
        piege: 'الخلايا LTh لا تفرز أجسامًا مضادة بل تفرز الأنترلوكينات المحفّزة.',
      },
    ],
  },
};

export function obtenirStudioUnitePack(uniteId: string): StudioUnitePack {
  const manuel = PACKS_MANUELS_U1_U4[uniteId];
  if (manuel) return manuel;

  const u = UNITE_PAR_ID[uniteId];
  const rappel = obtenirRappelCours20s(uniteId);
  const seq = SEQUENCES_BIOLOGIQUES_23H[uniteId] ?? SEQUENCES_BIOLOGIQUES_23H.u5;

  // استخراج أفكار الباك الحقيقية من المواضيع الرسمية لهذه الوحدة
  const idees: IdeeBacRecurrente[] = [];
  for (const s of SUJETS_OFFICIELS) {
    for (const ex of s.exercices) {
      if (ex.unites.includes(uniteId)) {
        idees.push({
          id: `${uniteId}-${s.id}-${ex.numero}`,
          titre: ex.theme,
          frequence: `باك ${s.annee}`,
          sujetId: s.id,
          exoNum: ex.numero,
        });
      }
      if (idees.length >= 4) break;
    }
    if (idees.length >= 4) break;
  }

  return {
    uniteId,
    mecanisme3Temps: {
      condition: rappel.condition,
      mecanisme: rappel.mecanisme,
      resultat: rappel.resultat,
    },
    pieges3: [
      u?.piegesAr[0] ?? rappel.piegeExpress,
      u?.piegesAr[1] ?? 'لا تفسّر داخل مرحلة التحليل؛ افصل القراءة عن السبب العلمي.',
      'تأكّد من توظيف المصطلحات الوزارية الدقيقة للوحدة في الاستنتاج.',
    ],
    schemaTitre: `أكمل مفاتيح المخطّط الأساسي · ${u?.titre ?? ''}`,
    schemaEtiquettes: [
      {
        numero: 1,
        zoneIndice: 'الخطوة الأولى في الآلية',
        bonneEtiquette: seq.etapes[0].slice(0, 48),
        choix: [seq.etapes[0].slice(0, 48), seq.etapes[2].slice(0, 48), 'غياب الشاهد التجريبي'],
      },
      {
        numero: 2,
        zoneIndice: 'الآلية الوسيطة الأساسية',
        bonneEtiquette: seq.etapes[1].slice(0, 48),
        choix: [seq.etapes[1].slice(0, 48), seq.etapes[3].slice(0, 48), 'ردّ فعل عشوائي'],
      },
      {
        numero: 3,
        zoneIndice: 'التحول الوظيفي المحوري',
        bonneEtiquette: seq.etapes[2].slice(0, 48),
        choix: [seq.etapes[2].slice(0, 48), seq.etapes[0].slice(0, 48), 'توقف النشاط كليًا'],
      },
      {
        numero: 4,
        zoneIndice: 'النتيجة النهائية للآلية',
        bonneEtiquette: seq.etapes[3].slice(0, 48),
        choix: [seq.etapes[3].slice(0, 48), seq.etapes[1].slice(0, 48), 'انعدام الاستجابة'],
      },
    ],
    ordreTitre: seq.titre,
    ordreEtapes: seq.etapes,
    ideesBac: idees,
    controle10: [
      {
        id: `${uniteId}-c1`,
        type: 'cours',
        bareme: 5,
        enonce: `أيّ تسلسل يعبّر بدقّة عن آلية «${u?.titre ?? 'الوحدة'}»؟`,
        options: [rappel.mecanisme, 'حدوث النتيجة قبل توفّر الشرط التجريبي.', 'تغيّر عشوائي لا يعتمد على البنية.'],
        bonneIndex: 0,
        explication: rappel.resultat,
        piege: rappel.piegeExpress,
      },
      {
        id: `${uniteId}-c2`,
        type: 'document',
        bareme: 5,
        enonce: `عند معالجة وثيقة في «${u?.titre ?? 'الوحدة'}»، أيّ قاعدة تحمي نقطتك في الباك؟`,
        options: [
          'استغلال كلّ شكل بتحليل رقمي دقيق ثم استنتاج جزئي قبل الربط.',
          'القفز مباشرة للتفسير مع إهمال القيم والوحدات.',
          'نسخ نصّ الدرس دون الإشارة لمعطيات الوثيقة.',
        ],
        bonneIndex: 0,
        explication: 'الاستغلال المنهجي لكلّ شكل مع ربطه بالمكتسبات يضمن النقطة الكاملة.',
        piege: 'إهمال شكل واحد في السند يُفقدك نصف نقطة الاستدلال.',
      },
    ],
  };
}
