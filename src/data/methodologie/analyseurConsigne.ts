// محلّل أيّ تعليمة بكالوريا فوريًا (X-Ray Engine — المرحلة 1 الدقيقة) — منطق نقي وحتمي 100%
// يفكّك أي تعليمة بكالوريا عبر 6 أبعاد وزارية (ONEC):
// 1) تشريح نصّي بـ 4 عدسات ملوّنة (فعل · استغلال · وثيقة/شكل · قيد/شرط)
// 2) اكتشاف الأفعال الأدائية وترتيب تنفيذها + كشف الأفعال الحِربائية الـ 6 وقاعدة فصل «حلّل ≠ فسّر»
// 3) استخراج نطاق الوثائق والأشكال (الشكل أ، الشكل ب، مكتسباتك) لتوليد خطوات مخصّصة لكل شكل
// 4) استخراج القيود والشروط الدقيقة (بدقّة، بإيجاز، إحدى الفرضيتين، مع التعليل، الوسطين...)
// 5) خريطة العمليات الخفية وتقدير توزيع الـ 0.25 ن + الميزانية الزمنية وموقع التعليمة في 5/7/8
// 6) قائمة تحقّق سريعة (15 ثانية قبل الكتابة) + صيغ 20/20 المضمونة والفخاخ الممنوعة.

import { VERBES_ADAIYA_26, type TypeTache, type VerbeAdaiya } from './kitfiMethodo';

function normaliserArabe(texte: string): string {
  return texte
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ExempleConsigneXray {
  id: string;
  labelCourt: string;
  unite: string;
  consigne: string;
}

export type RoleAnatomieConsigne =
  | 'texte'
  | 'verbe'
  | 'exploitation'
  | 'document'
  | 'contrainte';

export interface SegmentAnatomieConsigne {
  texte: string;
  role: RoleAnatomieConsigne;
  infobulle?: string;
}

export interface ContrainteConsigne {
  id: string;
  label: string;
  reglePapier: string;
}

export interface OperationCacheeConsigne {
  ordre: number;
  titre: string;
  detail: string;
  /** قيمة تقديرية للعلامة (بدون حرف «ن» لتفادي قلب BiDi، يُعرض عبر <BdiLtr> + ن) */
  baremeEstime: string;
}

export interface PositionBacEstimee {
  exerciceLabel: string;
  tempsMin: number;
  tempsMax: number;
}

export interface AnalyseConsigneXray {
  consigneOriginale: string;
  verbesDetectes: VerbeAdaiya[];
  typeTache: TypeTache;
  raisonTypeTache: string;
  alerteCameleon: string | null;
  planFeuilleExamen: string[];
  formulesGaranties: string[];
  piegesAEviter: string[];
  scoreConfiance: 'eleve' | 'moyen' | 'inconnu';
  // ── حقول الدقّة المطوّرة للطريقة الأولى ──
  segmentsAnatomie: SegmentAnatomieConsigne[];
  documentsDetectes: string[];
  figuresDetectees: string[];
  figuresMultiples: boolean;
  mobiliseConnaissances: boolean;
  contraintesDetectees: ContrainteConsigne[];
  operationsCachees: OperationCacheeConsigne[];
  positionBacEstimee: PositionBacEstimee;
  checklistAvantEcrire: string[];
}

interface RegleDetectionVerbe {
  verbeId: string;
  motifs: RegExp[];
}

// أفعال إجرائية إضافية متكرّرة في مواضيع الباك الرسمية (مثِّل، تعرَّف) دون المساس بعدد قائمة الـ 26
const VERBES_COMPLEMENTAIRES_BAC: VerbeAdaiya[] = [
  {
    id: 'v27',
    verbe: 'مثِّل',
    famille: 'synthese',
    typeTache: 'simple',
    roleExact: 'كتابة أو رسم الصيغة الكيميائية أو البنية المطلوبة بدقّة كاملة مع الرموز والروابط والبيانات.',
    formuleInterdite: 'وصف الصيغة بالكلام فقط دون كتابة الرموز والوظائف الكيميائية (NH₂، COOH، الجذر R)',
    formuleGarantie: 'كتابة الصيغة الكيميائية أو البنية المطلوبة بوضوح تام مع تعيين المجموعات الوظيفية والشحنات بدقّة',
    exempleBac: 'مثِّل الصيغة العامة للأحماض الأمينية واذكر الروابط التي تسمح بالانتقال من مستوى بنيوي إلى آخر.',
  },
  {
    id: 'v28',
    verbe: 'تعرَّف',
    famille: 'observation',
    typeTache: 'simple',
    roleExact: 'التعرّف على العناصر أو الأوساط المرموز لها في الوثيقة (أ، ب، 1، 2...) وتسميتها علميًا بدقّة انطلاقًا من قرائن الوثيقة.',
    formuleInterdite: 'تسمية الوسط أو العنصر بشكل وصفي غامض دون المصطلح العلمي الدقيق (مثل «المكان العلوي» بدل الحشوة/الستروما)',
    formuleGarantie: '«الوسط (أ): الحشوة (الستروما) · الوسط (ب): تجويف التيلاكويد» (مطابقة مباشرة لكل رمز مع اسمه العلمي)',
    exempleBac: 'اذكر مختلف مكوّنات غشاء التيلاكويد وتعرَّف على الوسطين (أ) و(ب).',
  },
];

const TOUS_LES_VERBES_DETECTION: VerbeAdaiya[] = [
  ...VERBES_ADAIYA_26,
  ...VERBES_COMPLEMENTAIRES_BAC,
];

// مطابقة الصيغ الصرفية الجزائرية الشائعة لكل فعل بعد normaliserArabe (مع دعم واو/فاء العطف «واذكر، وتعرّف»)
const REGLES_DETECTION_VERBES: RegleDetectionVerbe[] = [
  { verbeId: 'v08', motifs: [/حلل\s+تحليلا\s+مقارنا/, /تحليلا\s+مقارنا/, /تحليل\s+مقارن/] },
  { verbeId: 'v23', motifs: [/رسما?\s+تخطيطيا?\s+وظيفيا?/, /رسم\s+تخطيطي\s+وظيفي/, /مخططا?\s+وظيفيا?/] },
  { verbeId: 'v24', motifs: [/رسما?\s+تخطيطيا?\s+تفسيريا?/, /رسم\s+تخطيطي\s+تفسيري/] },
  { verbeId: 'v25', motifs: [/مخططا?\s+تحصيليا?/, /مخطط\s+تحصيلي/, /مخطط\s+تركيبي/, /(^|\s)في\s+مخطط(\s|$)/] },
  { verbeId: 'v22', motifs: [/نصا?\s+علميا?/, /نص\s+علمي/] },
  { verbeId: 'v20', motifs: [/(^|\s)[وف]?صادق/, /مصادقا/, /ناقش\s+صحه/, /تحقق\s+من\s+(صحه|الفرض)/, /تاكد\s+من\s+صحه/] },
  { verbeId: 'v19', motifs: [/فرضيه/, /فرضيتين/, /فرضيات/] },
  { verbeId: 'v18', motifs: [/مشكلا?\s+علميا?/, /المشكل\s+العلمي/, /اشكاليه/] },
  { verbeId: 'v21', motifs: [/بروتوكولا?/, /تجربه\s+تثبت/, /حلا?\s+علاجيا?/, /مبدا\s+علاجيا?/] },
  { verbeId: 'v27', motifs: [/(^|\s)[وف]?مثل(\s|$)(?!\s*ما\b)/] },
  { verbeId: 'v28', motifs: [/(^|\s)[وف]?تعرف\s+علي/, /(^|\s)[وف]?تعرف(\s|$)/] },
  { verbeId: 'v01', motifs: [/(^|\s)[وف]?سم(\s|$)/, /(^|\s)[وف]?سمي(\s|$)/, /اعط\s+عنوانا/, /عنون/, /البيانات\s+المرقمه/] },
  { verbeId: 'v02', motifs: [/(^|\s)[وف]?حدد(\s|$)/, /(^|\s)[وف]?عين(\s|$)/] },
  { verbeId: 'v03', motifs: [/(^|\s)[وف]?استخرج/] },
  { verbeId: 'v04', motifs: [/(^|\s)[وف]?صف(\s|$)/, /قدم\s+وصفا/] },
  { verbeId: 'v05', motifs: [/(^|\s)[وف]?اذكر/, /(^|\s)[وف]?عدد(\s|$)/, /(^|\s)[وف]?احص(\s|$)/] },
  { verbeId: 'v06', motifs: [/(^|\s)[وف]?حلل(\s|$)/, /قدم\s+تحليلا/] },
  { verbeId: 'v07', motifs: [/(^|\s)[وف]?قارن(\s|$)/] },
  { verbeId: 'v09', motifs: [/(^|\s)[وف]?ميز(\s|$)/, /فرق\s+بين/] },
  { verbeId: 'v10', motifs: [/(^|\s)[وف]?صنف(\s|$)/] },
  { verbeId: 'v11', motifs: [/(^|\s)[وف]?رتب(\s|$)/] },
  { verbeId: 'v12', motifs: [/(^|\s)[وف]?فسر(\s|$)/, /لتفسير/] },
  { verbeId: 'v13', motifs: [/(^|\s)[وف]?علل(\s|$)/, /(^|\s)[وف]?برر(\s|$)/, /مع\s+التعليل/, /مبررا/] },
  { verbeId: 'v14', motifs: [/(^|\s)[وف]?استنتج/, /(^|\s)[وف]?استخلص/, /ماذا\s+تستنتج/] },
  { verbeId: 'v15', motifs: [/(^|\s)[وف]?استدل/, /(^|\s)[وف]?برهن/, /(^|\s)[وف]?اثبت/] },
  { verbeId: 'v16', motifs: [/(^|\s)[وف]?اشرح/] },
  { verbeId: 'v17', motifs: [/(^|\s)[وف]?وضح/, /(^|\s)[وف]?بين(\s|$)/, /مبينا/, /(^|\s)[وف]?ابرز(\s|$)/] },
  { verbeId: 'v26', motifs: [/(^|\s)[وف]?لخص/, /(^|\s)[وف]?حوصل/, /(^|\s)[وف]?ركب(\s|$)/] },
];

const MOTIFS_EXPLOITATION_DOC =
  /(باستغلال|اعتمادا\s+علي|انطلاقا\s+من\s+(الوثيقه|معطيات|الشكل|الاشكال|نتائج)|مستغلا|باستدلال\s+علمي)/;

export const EXEMPLES_CONSIGNES_XRAY: ExempleConsigneXray[] = [
  {
    id: 'ex-1',
    labelCourt: 'صادق على الفرضيات (الجزء II)',
    unite: 'الوحدة 1 · تركيب البروتين',
    consigne: 'باستغلالك لمعطيات الوثيقة (2)، صادق على صحّة إحدى الفرضيتين المقترحتين حول آلية تأثير الريفامبيسين.',
  },
  {
    id: 'ex-2',
    labelCourt: 'سمّ البيانات + حدّد المقرّ',
    unite: 'الوحدة 1 · مهمة مغلقة',
    consigne: 'سمّ البيانات المرقّمة من 1 إلى 6 في الوثيقة (1)، ثمّ حدّد مقرّ حدوث الظاهرة الممثّلة.',
  },
  {
    id: 'ex-3',
    labelCourt: 'حلّل تحليلاً مقارنًا',
    unite: 'الوحدة 3 · الإنزيمات',
    consigne: 'قدّم تحليلاً مقارنًا لمنحنيَي نشاط الإنزيم في غياب ووجود الدواء المثبّط، ثمّ استنتج نوع التثبيط.',
  },
  {
    id: 'ex-4',
    labelCourt: 'حدّد (فعل حِربائي!)',
    unite: 'الوحدة 4 · فخّ الباك',
    consigne: 'باستغلالك لمعطيات أشكال الوثيقة (2)، حدّد بدقّة آلية تفلّت الخلايا السرطانية من الجهاز المناعي.',
  },
  {
    id: 'ex-5',
    labelCourt: 'اقترح فرضية (على شكل جديد)',
    unite: 'الوحدة 1 · فخّ جنتاميسين',
    consigne: 'اعتمادًا على معطيات الشكل (ب) من الوثيقة (1)، اقترح فرضية تفسّر بها سبب توقّف الترجمة.',
  },
  {
    id: 'ex-6',
    labelCourt: 'اكتب نصًّا علميًا (التمرين 1)',
    unite: 'الوحدة 2 · البنية والوظيفة',
    consigne: 'انطلاقًا من مكتسباتك ومعطيات الوثيقة، اكتب نصًّا علميًا تبيّن فيه العلاقة بين البنية الفراغية والتخصّص الوظيفي للبروتين.',
  },
  {
    id: 'ex-7',
    labelCourt: 'مخطّط تحصيلي (الجزء III)',
    unite: 'الوحدة 5 · الاتصال العصبي',
    consigne: 'انطلاقًا مما توصّلت إليه ومكتسباتك، أنجز مخطّطًا تحصيليًا يوضّح آلية تأثير غاز السارين على النقل المشبكي.',
  },
  {
    id: 'ex-8',
    labelCourt: 'قارن ثمّ فسّر',
    unite: 'الوحدة 2 · طفرة CFTR',
    consigne: 'قارن بين البنية الفراغية لبروتين CFTR العادي والطافر، ثمّ فسّر سبب ظهور أعراض المرض.',
  },
];

// ── محرّك التقطيع الدقيق بـ 4 عدسات ملوّنة (يحافظ على 100% من الحروف والتشكيل) ──
const DIAC = '[\\u064B-\\u065F\\u0670]*';

function arFlex(mot: string): string {
  return mot
    .split('')
    .map((ch) => {
      if (ch === 'ا' || ch === 'أ' || ch === 'إ' || ch === 'آ') return `[اأإآ]${DIAC}`;
      if (ch === 'ه' || ch === 'ة') return `[هة]${DIAC}`;
      if (ch === 'ي' || ch === 'ى') return `[يى]${DIAC}`;
      if (ch === ' ') return '\\s+';
      return `${ch}${DIAC}`;
    })
    .join('');
}

interface RegleAnatomie {
  role: Exclude<RoleAnatomieConsigne, 'texte'>;
  infobulle: string;
  regex: RegExp;
}

const REGLES_ANATOMIE_4_LENTILLES: RegleAnatomie[] = [
  // العدسة 1: عبارات الاستغلال المركّب
  {
    role: 'exploitation',
    infobulle: 'إشارة استغلال إلزامي — تحوّل التعليمة إلى مهمة مركّبة',
    regex: new RegExp(
      `(${arFlex('باستغلالك')}(?:\\s+${arFlex('لمعطيات')})?|${arFlex('باستغلال')}(?:\\s+${arFlex('معطيات')})?|${arFlex('اعتمادا على')}(?:\\s+${arFlex('معطيات')})?|${arFlex('انطلاقا مما توصلت اليه')}|${arFlex('انطلاقا من')}(?:\\s+${arFlex('معطيات')})?|${arFlex('مستغلا')}|${arFlex('باستدلال علمي')})`,
      'g',
    ),
  },
  // العدسة 2: الأفعال الأدائية (العبارات الطويلة أولًا ثم المفردة)
  {
    role: 'verbe',
    infobulle: 'فعل أدائي — يحدّد العملية المطلوبة على ورقة الإجابة',
    regex: new RegExp(
      `(${arFlex('حلل تحليلا مقارنا')}|${arFlex('قدم تحليلا مقارنا')}|${arFlex('تحليلا مقارنا')}|${arFlex('اكتب نصا علميا')}|${arFlex('نصا علميا')}|${arFlex('نص علمي')}|${arFlex('رسما تخطيطيا وظيفيا')}|${arFlex('رسما تخطيطيا تفسيريا')}|${arFlex('مخططا تحصيليا')}|${arFlex('مخططا وظيفيا')}|${arFlex('انجز مخططا')}|${arFlex('مخطط تحصيلي')}|${arFlex('اقترح فرضيتين')}|${arFlex('اقترح فرضيات')}|${arFlex('اقترح فرضية')}|${arFlex('ناقش صحة')}|${arFlex('تحقق من صحة')}|${arFlex('ماذا تستنتج')}|${arFlex('قدم تحليلا')}|${arFlex('قدم وصفا')})`,
      'g',
    ),
  },
  {
    role: 'verbe',
    infobulle: 'فعل أدائي — يحدّد العملية المطلوبة على ورقة الإجابة',
    regex: new RegExp(
      `(?:^|(?<=[\\s،.:(«]))([وف]${DIAC})?(${arFlex('صادق')}|${arFlex('حلل')}|${arFlex('فسر')}|${arFlex('قارن')}|${arFlex('استنتج')}|${arFlex('استخلص')}|${arFlex('استدل')}|${arFlex('برهن')}|${arFlex('اثبت')}|${arFlex('اشرح')}|${arFlex('وضح')}|${arFlex('بين')}|${arFlex('ابرز')}|${arFlex('علل')}|${arFlex('برر')}|${arFlex('حدد')}|${arFlex('عين')}|${arFlex('استخرج')}|${arFlex('صف')}|${arFlex('اذكر')}|${arFlex('سمي')}|${arFlex('سم')}|${arFlex('ميز')}|${arFlex('صنف')}|${arFlex('رتب')}|${arFlex('لخص')}|${arFlex('حوصل')}|${arFlex('مثل')}|${arFlex('تعرف')}|${arFlex('اقترح')})(?=$|[\\s،.:)»])`,
      'g',
    ),
  },
  // العدسة 3: نطاق الوثائق والأشكال والمكتسبات (مع دعم صيغة الـ و للـ مثل «للوثيقة / للشكلين»)
  {
    role: 'document',
    infobulle: 'سند أو شكل مستهدف يجب استغلاله بالاسم والرقم',
    regex: new RegExp(
      `(${arFlex('اشكال الوثيقة')}(?:\\s*\\([^)]+\\)|\\s+[0-9٠-٩]+)?|(?:ال|لل)${arFlex('وثيقتين')}(?:\\s*\\([^)]+\\)\\s*و\\s*\\([^)]+\\))?|(?:ال|لل)${arFlex('وثيقة')}(?:\\s*\\([^)]+\\)|\\s+[0-9٠-٩]+)?|(?:ال|لل)${arFlex('شكلين')}(?:\\s*\\([^)]+\\)\\s*و\\s*\\([^)]+\\))?|(?:ال|لل)${arFlex('شكل')}(?:\\s*\\([^)]+\\)|\\s+[أبجد])?|${arFlex('منحنيي')}|(?:ال|لل)${arFlex('منحنيين')}|(?:ال|لل)${arFlex('منحنى')}|(?:ال|لل)${arFlex('جدول')}|${arFlex('مكتسباتك')})`,
      'g',
    ),
  },
  // العدسة 4: القيود والشروط الدقيقة
  {
    role: 'contrainte',
    infobulle: 'قيد أو شرط دقيق — إهماله يسقط جزءًا من العلامة',
    regex: new RegExp(
      `(${arFlex('احدى الفرضيتين')}|${arFlex('الفرضيتين المقترحتين')}|${arFlex('الفرضيات المقترحة')}|${arFlex('بدقة')}|${arFlex('بايجاز')}|${arFlex('مع التعليل')}|${arFlex('مبررا')}|${arFlex('فقط')}|${arFlex('العلاقة بين')}|${arFlex('في غياب ووجود')}|${arFlex('الوسطين')}(?:\\s*\\([^)]+\\)\\s*و\\s*\\([^)]+\\))?|${arFlex('المرقمة')}(?:\\s+${arFlex('من')}\\s+[0-9٠-٩]+\\s+${arFlex('الى')}\\s+[0-9٠-٩]+)?|${arFlex('مدعما برسم')}|${arFlex('مدعما بمعادلات')})`,
      'g',
    ),
  },
];

export function segmenterAnatomieConsigne(consigne: string): SegmentAnatomieConsigne[] {
  if (!consigne) return [];
  const spans: { start: number; end: number; role: Exclude<RoleAnatomieConsigne, 'texte'>; infobulle: string }[] = [];

  for (const regle of REGLES_ANATOMIE_4_LENTILLES) {
    regle.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regle.regex.exec(consigne)) !== null) {
      const start = m.index;
      const end = m.index + m[0].length;
      if (end <= start) break;
      const chevauche = spans.some((s) => !(end <= s.start || start >= s.end));
      if (!chevauche) {
        spans.push({ start, end, role: regle.role, infobulle: regle.infobulle });
      }
    }
  }

  if (spans.length === 0) {
    return [{ texte: consigne, role: 'texte' }];
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: SegmentAnatomieConsigne[] = [];
  let cursor = 0;
  for (const sp of spans) {
    if (sp.start > cursor) {
      segments.push({ texte: consigne.slice(cursor, sp.start), role: 'texte' });
    }
    segments.push({
      texte: consigne.slice(sp.start, sp.end),
      role: sp.role,
      infobulle: sp.infobulle,
    });
    cursor = sp.end;
  }
  if (cursor < consigne.length) {
    segments.push({ texte: consigne.slice(cursor), role: 'texte' });
  }

  return segments;
}

function extrairePorteeDocuments(consigne: string, norm: string): {
  documentsDetectes: string[];
  figuresDetectees: string[];
  figuresMultiples: boolean;
  mobiliseConnaissances: boolean;
} {
  const docs = new Set<string>();
  const figs = new Set<string>();

  const docNumMatches = consigne.matchAll(/(?:ال|لل)وثيق[ةه]\s*(?:\(\s*([0-9٠-٩]+)\s*\)|([0-9٠-٩]+))/g);
  for (const m of docNumMatches) {
    const num = m[1] || m[2];
    if (num) docs.add(`الوثيقة (${num})`);
  }
  if (/(?:ال|لل)وثيقتين/.test(norm)) {
    docs.add('الوثيقتين');
  } else if (/اشكال\s+(?:ال|لل)وثيقه/.test(norm) && docs.size === 0) {
    docs.add('أشكال الوثيقة');
  } else if (/(?:ال|لل)وثيقه/.test(norm) && docs.size === 0) {
    docs.add('الوثيقة');
  }

  const figSingle = consigne.matchAll(/(?:ال|لل)شكل\s*(?:\(\s*([أبجد1-4])\s*\)|([أبجد]))/g);
  for (const m of figSingle) {
    const code = m[1] || m[2];
    if (code) figs.add(`الشكل (${code})`);
  }
  const figPair = consigne.match(/(?:ال|لل)شكلين\s*\(\s*([أبجد])\s*\)\s*و\s*\(\s*([أبجد])\s*\)/);
  if (figPair) {
    figs.add(`الشكل (${figPair[1]})`);
    figs.add(`الشكل (${figPair[2]})`);
  }

  if (/منحنيي|(?:ال|لل)منحنيين/.test(norm)) docs.add('منحنيان مقارنان');
  else if (/منحني/.test(norm)) docs.add('منحنى');
  if (/جدول/.test(norm)) docs.add('جدول نتائج');
  if (/اعمده/.test(norm)) docs.add('أعمدة بيانية');

  const mobiliseConnaissances = /مكتسباتك|معارفك/.test(norm);
  if (mobiliseConnaissances) {
    docs.add('مكتسباتك المعرفية');
  }

  const figuresMultiples =
    figs.size >= 2 ||
    /اشكال\s+(?:ال|لل)وثيقه|(?:ال|لل)شكلين|(?:ال|لل)وثيقتين|منحنيي|(?:ال|لل)منحنيين/.test(norm);

  return {
    documentsDetectes: Array.from(docs),
    figuresDetectees: Array.from(figs),
    figuresMultiples,
    mobiliseConnaissances,
  };
}

function extraireContraintes(
  norm: string,
  idsTrouves: string[],
  mobiliseConnaissances: boolean,
  aDoc: boolean,
): ContrainteConsigne[] {
  const res: ContrainteConsigne[] = [];
  const push = (id: string, label: string, reglePapier: string) => {
    if (!res.some((c) => c.id === id)) res.push({ id, label, reglePapier });
  };

  if (/احدي\s+الفرضيتين|الفرضيتين|الفرضيات\s+المقترحه/.test(norm)) {
    push(
      'hyp-choice',
      'حسم صريح للفرضيات',
      'سمّ الفرضية المؤكَّدة بالرقم وانفِ الأخرى صراحةً («وهذا يؤكّد الفرضية… وينفي…»).',
    );
  }
  if (/بدقه/.test(norm)) {
    push(
      'precision',
      'قيد «بدقّة»',
      'اذكر الأرقام والوحدات والمصطلحات الوزارية الدقيقة؛ الكلام العام يُسقط 0.25ن.',
    );
  }
  if (/بايجاز/.test(norm)) {
    push(
      'concision',
      'قيد «بإيجاز»',
      'جواب مركّز في جملتين إلى ثلاث بلا حشو ولا إعادة لسياق التمرين.',
    );
  }
  if (/مع\s+التعليل|مبررا|علل/.test(norm)) {
    push(
      'justification',
      'تعليل إلزامي',
      'أرفق كلّ حكم بدليله العلمي المباشر من الوثيقة أو آلية الدرس («لأنّ…»).',
    );
  }
  if (/العلاقه\s+بين|حدد\s+العلاقه/.test(norm)) {
    push(
      'relation',
      'ربط بين متغيّرين / ظاهرتين',
      'اذكر بوضوح كيف يؤثّر العنصر الأول على الثاني مع ذكر الآلية الرابطة.',
    );
  }
  if (/في\s+غياب\s+ووجود/.test(norm)) {
    push(
      'temoin',
      'مقارنة إلزامية بالشاهد',
      'ابدأ بحالة «غياب الدواء/المادة» كشاهد مرجعي ثمّ قارن بها حالة «الوجود».',
    );
  }
  if (/البيانات\s+المرقمه|من\s+\d+\s+الي\s+\d+/.test(norm)) {
    push(
      'numerotation',
      'قائمة بيانات مرقّمة',
      'نظّم الإجابة بترقيم مطابق تمامًا لأرقام الوثيقة دون قفز أي رقم.',
    );
  }
  if (/الوسطين/.test(norm)) {
    push(
      'milieux',
      'تسمية الوسطين بدقّة',
      'طابق كلّ رمز (أ، ب) بمصطلحه العلمي الدقيق (مثل الحشوة/تجويف التيلاكويد).',
    );
  }
  if (idsTrouves.includes('v06') && idsTrouves.includes('v12')) {
    push(
      'separation-hf',
      'فصل التحليل عن التفسير',
      'اكتب فقرة التحليل أولًا (وصف بالأرقام بلا «لأنّ») ثمّ فقرة التفسير مستقلة («يعود ذلك إلى…»).',
    );
  }
  if (mobiliseConnaissances && aDoc) {
    push(
      'mix-doc-cours',
      'دمج الوثيقة + المكتسبات',
      'لا تكتفِ بسرد الدرس؛ وظّف معطيات الوثيقة كمقدّمات وادمجها مع معارفك.',
    );
  }

  return res;
}

function detecterPositionBac(
  idsTrouves: string[],
  estComplexe: boolean,
  figuresMultiples: boolean,
): PositionBacEstimee {
  if (idsTrouves.includes('v22')) {
    return { exerciceLabel: 'التمرين 1 (5ن) · نصّ علمي مهيكل', tempsMin: 20, tempsMax: 25 };
  }
  if (idsTrouves.includes('v25') || idsTrouves.includes('v23') || idsTrouves.includes('v24')) {
    return { exerciceLabel: 'الجزء III · مخطّط / رسم تركيبي', tempsMin: 10, tempsMax: 15 };
  }
  if (idsTrouves.includes('v20')) {
    return { exerciceLabel: 'التمرين 3 (الجزء II · 8ن) · المصادقة', tempsMin: 18, tempsMax: 25 };
  }
  if (idsTrouves.includes('v19')) {
    return { exerciceLabel: 'التمرين 3 (الجزء I) · طرح الفرضية', tempsMin: 8, tempsMax: 12 };
  }
  if (estComplexe) {
    return {
      exerciceLabel: figuresMultiples
        ? 'التمرين 2 أو 3 (مسعى علمي متعدد الأشكال)'
        : 'التمرين 2 أو 3 (استدلال علمي بوثيقة)',
      tempsMin: figuresMultiples ? 15 : 10,
      tempsMax: figuresMultiples ? 22 : 16,
    };
  }
  if (idsTrouves.length >= 2) {
    return { exerciceLabel: 'تعليمة مزدوجة مباشرة (الجزء I)', tempsMin: 6, tempsMax: 10 };
  }
  return { exerciceLabel: 'تعليمة مباشرة مغلقة', tempsMin: 3, tempsMax: 6 };
}

function construireOperationsCachees(
  idsTrouves: string[],
  verbesDetectes: VerbeAdaiya[],
  estComplexe: boolean,
  figuresDetectees: string[],
  figuresMultiples: boolean,
  aExploitationDoc: boolean,
): OperationCacheeConsigne[] {
  const ops: OperationCacheeConsigne[] = [];
  const add = (titre: string, detail: string, baremeEstime: string) => {
    ops.push({ ordre: ops.length + 1, titre, detail, baremeEstime });
  };

  if (idsTrouves.includes('v22')) {
    add(
      'المقدّمة + المشكل العلمي',
      'تمهيد قصير من السياق + سؤال واضح ينتهي بعلامة استفهام (؟) — اترك بياضًا.',
      '0.50',
    );
    add(
      'العرض المنظّم بالآليات والروابط',
      'أفكار علمية دقيقة مرتّبة سببيًا (بلا حشو خارج المطلوب) مع توظيف المصطلحات الوزارية.',
      '2.00',
    );
    add(
      'الخاتمة المركّزة',
      'إجابة مباشرة ومختصرة عن المشكل العلمي المطروح في المقدّمة.',
      '0.50',
    );
    return ops;
  }

  if (idsTrouves.includes('v25')) {
    add(
      'مسار الحالة الطبيعية (المرجع)',
      'إطارات نصّية قصيرة مترابطة بأسهم منطقية (←) توضّح الآلية السليمة.',
      '0.75',
    );
    add(
      'مسار الخلل / الدواء ونقطة التثبيط',
      'أبرز محطة التوقّف أو الخلل برمز صريح (⊥ أو ✕) والنتيجة الظاهرة.',
      '0.75',
    );
    add(
      'الإطار والعنوان الدقيق',
      'ارسم إطارًا بالمسطرة واكتب أسفله: «مخطّط تحصيلي يوضّح…».',
      '0.25',
    );
    return ops;
  }

  if (idsTrouves.includes('v23') || idsTrouves.includes('v24')) {
    add(
      'أشكال هندسية مبسّطة وواضحة',
      'رسم الجزيئات والعضيات المتدخّلة بوضوح دون تزيين زائد.',
      '0.75',
    );
    add(
      idsTrouves.includes('v23') ? 'الترقيم الزمني والأسهم والمفتاح' : 'التفاصيل الجزيئية المفسّرة',
      idsTrouves.includes('v23')
        ? 'ترقيم المراحل (1 ← 2 ← 3) + أسهم اتجاه + مفتاح للرموز.'
        : 'إبراز التكامل البنيوي والشحنات والروابط الكيميائية المفسّرة للظاهرة.',
      '0.50',
    );
    add(
      'البيانات الأفقية والعنوان أسفل الرسم',
      'خطوط بيانات متوازية أفقية غير متقاطعة + عنوان كامل أسفل الرسم.',
      '0.25',
    );
    return ops;
  }

  if (idsTrouves.includes('v06') && idsTrouves.includes('v12')) {
    add(
      'التحليل الوصفي بالأرقام (بلا «لأنّ»)',
      'تقديم الوثيقة + تفكيك التغيّرات بالمجالات والقيم والوحدات (ومقارنة الشاهد).',
      '0.50',
    );
    add(
      'الاستنتاج الجزئي',
      'خروج بفكرة علمية مباشرة من التحليل («ومنه نستنتج أنّ…»).',
      '0.25',
    );
    add(
      'التفسير في فقرة مستقلة',
      'ربط الملاحظة بسببها وآليتها العلمية باستعمال «يعود ذلك إلى / لأنّ…».',
      '0.75',
    );
    return ops;
  }

  if (idsTrouves.includes('v19') && !idsTrouves.includes('v20') && aExploitationDoc) {
    const cibleFig = figuresDetectees[0] ?? 'الشكل المذكور';
    add(
      `استغلال ${cibleFig} أوّلًا`,
      'قراءة منظّمة بالأرقام/الملاحظات + استنتاج جزئي يمهّد للفرضية (تجنّب القفز المباشر!).',
      '0.50',
    );
    add(
      'صياغة الفرضية بدقّة علمية',
      'جملة علمية تصريحية سببية قابلة للاختبار تربط العامل بالآلية (بلا «ربّما» أو «أظنّ»، مثل: «يعمل… على… ممّا يؤدّي إلى…»).',
      '0.50',
    );
    return ops;
  }

  if (estComplexe) {
    if (figuresDetectees.length >= 2) {
      figuresDetectees.slice(0, 3).forEach((fig, idx) => {
        add(
          `استغلال ${fig} + استنتاج جزئي ${idx + 1}`,
          `اكتب عنوانًا صريحًا «استغلال ${fig}:» ← قراءة بالأرقام/المقارنة بالشاهد ← استنتاج جزئي ${idx + 1}.`,
          '0.75',
        );
      });
    } else if (figuresMultiples) {
      add(
        'استغلال الشكل (أ) على حدة + استنتاج جزئي 1',
        'تقديم الشكل ← تفكيك بالأرقام/المقارنة بالشاهد ← استنتاج جزئي 1 (بلا «يدلّ على» داخل التحليل).',
        '0.75',
      );
      add(
        'استغلال الشكل (ب) / بقية الأشكال + استنتاج جزئي 2',
        'تكرار المنهجية نفسها لكل شكل متبقٍّ في الوثيقة مع استنتاج جزئي مستقل.',
        '0.75',
      );
    } else {
      const cibleFig = figuresDetectees[0] ?? 'الوثيقة';
      add(
        `استغلال ${cibleFig} + استنتاج جزئي`,
        'تقديم السند ← قراءة دقيقة بالأرقام والوحدات مقارنة بالشاهد ← استنتاج علمي مباشر.',
        '0.75',
      );
    }

    if (idsTrouves.includes('v20')) {
      add(
        'الربط والتركيب',
        'دمج الاستنتاجات الجزئية في سلسلة سببية واحدة تجيب عن المشكل العلمي.',
        '0.50',
      );
      add(
        'المصادقة الصريحة على الفرضية',
        'اختم حرفيًا بـ: «وهذا يؤكّد صحّة الفرضية (…) وينفي الفرضية (…) لأنّ…».',
        '0.50',
      );
    } else {
      add(
        'الربط والتركيب النهائي',
        'دمج الاستنتاجات الجزئية مع مكتسباتك في سلسلة سببية دقيقة تجيب على شطري التعليمة.',
        '0.50',
      );
    }
    return ops;
  }

  if (idsTrouves.includes('v08')) {
    add(
      'تقديم الوثيقة',
      'تحديد الظاهرة المدروسة والمتغيّرين والشروط التجريبية (غياب/وجود).',
      '0.25',
    );
    add(
      'التفكيك المقارن بالأرقام',
      'قراءة متوازية للشروط مع الشاهد باستعمال روابط المقارنة («بينما / في حين / مقابل»).',
      '0.75',
    );
    add(
      'الاستنتاج المباشر',
      'فكرة علمية جديدة غير معادة («ومنه نستنتج أنّ…»).',
      '0.25',
    );
    return ops;
  }

  if (verbesDetectes.length > 0) {
    verbesDetectes.forEach((v) => {
      add(`تطبيق فعل «${v.verbe}»`, v.roleExact, verbesDetectes.length === 1 ? '0.50' : '0.25');
    });
  }

  return ops;
}

function construireChecklistAvantEcrire(
  idsTrouves: string[],
  estComplexe: boolean,
  figuresMultiples: boolean,
  contraintes: ContrainteConsigne[],
): string[] {
  const liste: string[] = [];

  if (idsTrouves.includes('v22')) {
    return [
      'هل تركت بياضًا واضحًا قبل المقدّمة والعرض والخاتمة؟',
      'هل انتهت المقدّمة بسؤال علمي واضح (؟) وأجابت عنه الخاتمة؟',
      'هل حذفت كلّ فكرة خارج شطر التعليمة المحدّد؟',
    ];
  }

  if (idsTrouves.includes('v23') || idsTrouves.includes('v24') || idsTrouves.includes('v25')) {
    return [
      'هل وضعت عنوانًا دقيقًا أسفل الرسم/المخطّط (+0.25ن مضمونة)؟',
      'هل الأسهم والبيانات أفقية وواضحة ومرفقة بمفتاح للرموز؟',
      'هل أبرزت نقطة التثبيط/الخلل مقارنة بالحالة الطبيعية؟',
    ];
  }

  if (estComplexe) {
    liste.push(
      figuresMultiples
        ? 'هل سأفكّك كلّ شكل على حدة بعنوان واضح قبل الربط بينهما؟'
        : 'هل بدأت باستغلال الوثيقة بالأرقام والشاهد قبل القفز للجواب؟',
    );
    liste.push(
      idsTrouves.includes('v20')
        ? 'هل سأكتب جملة المصادقة الصريحة (تأكيد فرضية + نفي الأخرى) في الختام؟'
        : 'هل سأختم كلّ استغلال باستنتاج جزئي واضح قبل التركيب؟',
    );
  } else if (idsTrouves.includes('v06') || idsTrouves.includes('v08')) {
    liste.push('هل خَلا التحليل تمامًا من «لأنّ» ومن «وهذا يدلّ على»؟');
    liste.push('هل ذكرت القيم العددية والوحدات والتجربة الشاهدة؟');
  } else {
    liste.push('هل إجابتي مباشرة على قدر الفعل المطلوب دون حشو؟');
    liste.push('هل استعملت المصطلحات العلمية الوزارية الدقيقة؟');
  }

  if (contraintes.length > 0) {
    liste.push(`هل احترمت القيد الحاسم: «${contraintes[0].label}»؟`);
  } else {
    liste.push('هل راجعت كلّ شطر في التعليمة حتى لا أسقط 0.25ن سهوًا؟');
  }

  return liste.slice(0, 3);
}

export function analyserConsigneBac(consigne: string): AnalyseConsigneXray {
  const propre = consigne.trim();
  const norm = normaliserArabe(propre);

  if (!norm) {
    return {
      consigneOriginale: '',
      verbesDetectes: [],
      typeTache: 'simple',
      raisonTypeTache: 'اكتب أو اختر تعليمة بكالوريا في الأعلى لتفكيكها فوريًا.',
      alerteCameleon: null,
      planFeuilleExamen: [],
      formulesGaranties: [],
      piegesAEviter: [],
      scoreConfiance: 'inconnu',
      segmentsAnatomie: [],
      documentsDetectes: [],
      figuresDetectees: [],
      figuresMultiples: false,
      mobiliseConnaissances: false,
      contraintesDetectees: [],
      operationsCachees: [],
      positionBacEstimee: { exerciceLabel: 'في انتظار التعليمة', tempsMin: 0, tempsMax: 0 },
      checklistAvantEcrire: [],
    };
  }

  const trouvesAvecPos: { id: string; pos: number }[] = [];
  for (const regle of REGLES_DETECTION_VERBES) {
    let meilleurPos = -1;
    for (const m of regle.motifs) {
      const match = m.exec(norm);
      if (match && (meilleurPos === -1 || match.index < meilleurPos)) {
        meilleurPos = match.index;
      }
    }
    if (meilleurPos === -1) continue;
    const idsDeja = trouvesAvecPos.map((x) => x.id);
    if ((regle.verbeId === 'v06' || regle.verbeId === 'v07') && idsDeja.includes('v08')) continue;
    if (regle.verbeId === 'v25' && idsDeja.includes('v23')) continue;
    if (regle.verbeId === 'v19' && idsDeja.includes('v20') && !/اقترح|قدم\s+فرض/.test(norm)) continue;
    if (!idsDeja.includes(regle.verbeId)) {
      trouvesAvecPos.push({ id: regle.verbeId, pos: meilleurPos });
    }
  }

  trouvesAvecPos.sort((a, b) => a.pos - b.pos);
  const prioritaire = trouvesAvecPos.findIndex(
    (x) => x.id === 'v22' || x.id === 'v23' || x.id === 'v24' || x.id === 'v25' || x.id === 'v20',
  );
  if (prioritaire > 0) {
    const [p] = trouvesAvecPos.splice(prioritaire, 1);
    trouvesAvecPos.unshift(p);
  }
  const idsTrouves = trouvesAvecPos.map((x) => x.id);

  const verbesDetectes = idsTrouves
    .map((id) => TOUS_LES_VERBES_DETECTION.find((v) => v.id === id))
    .filter((v): v is VerbeAdaiya => Boolean(v));

  const aExploitationDoc = MOTIFS_EXPLOITATION_DOC.test(norm);
  const aVerbeComplexe = verbesDetectes.some((v) => v.typeTache === 'complexe');

  const estComplexe = aVerbeComplexe || aExploitationDoc;
  const typeTache: TypeTache = estComplexe ? 'complexe' : 'simple';

  const {
    documentsDetectes,
    figuresDetectees,
    figuresMultiples,
    mobiliseConnaissances,
  } = extrairePorteeDocuments(propre, norm);
  const contraintesDetectees = extraireContraintes(
    norm,
    idsTrouves,
    mobiliseConnaissances,
    documentsDetectes.some((d) => d !== 'مكتسباتك المعرفية') || figuresDetectees.length > 0,
  );
  const segmentsAnatomie = segmenterAnatomieConsigne(propre);

  let raisonTypeTache = '';
  if (estComplexe && aExploitationDoc) {
    raisonTypeTache = figuresMultiples
      ? 'تعليمة مفتوحة متعددة الأشكال: وجود عبارة الاستغلال مع أكثر من شكل يفرض تفكيك كلّ شكل على حدة (تحليل بالأرقام + استنتاج جزئي) ثمّ الربط والتركيب.'
      : 'تعليمة مفتوحة (مهمة مركّبة): وجود عبارة «باستغلالك / اعتمادًا على / انطلاقًا من الوثيقة» يفرض عليك تفكيك الوثيقة أولًا (تحليل بالأرقام + استنتاج جزئي) قبل التركيب والإجابة النهائية.';
  } else if (estComplexe) {
    raisonTypeTache =
      'تعليمة مفتوحة (مهمة مركّبة): الفعل الأدائي المطلوب يستدعي بناء مسعى منطقي متسلسل (استغلال ← استنتاجات ← تركيب / مصادقة) وليس جوابًا مباشرًا في سطر واحد.';
  } else if (verbesDetectes.length > 0) {
    raisonTypeTache =
      'تعليمة مغلقة (مهمة بسيطة): الإجراء محدّد وصريح — أجب مباشرة وفق خطوات الفعل دون إطالة أو حشو خارج المطلوب.';
  } else {
    raisonTypeTache =
      'لم يُرصد فعل أدائي صريح من القائمة الـ 26 — تحقّق من بداية التعليمة (هل تحتوي على: حلّل، فسّر، قارن، اشرح، صادق، نص علمي، مخطّط؟).';
  }

  let alerteCameleon: string | null = null;
  if (idsTrouves.includes('v06') && idsTrouves.includes('v12')) {
    alerteCameleon =
      'تنبيه الفصل الصارم («حلّل ثمّ فسّر»): لا تدمج «لأنّ» ولا «يدلّ على» داخل فقرة التحليل أبدًا! افصل الورقة لفقرتين: (1) التحليل بالأرقام والاستنتاج، ثمّ (2) التفسير بالآلية العلمية.';
  } else if (idsTrouves.includes('v02') && /حدد\s+العلاقه/.test(norm)) {
    alerteCameleon =
      'تنبيه دقيق («حدّد العلاقة»): بخلاف «العلاقة الوصفية» داخل فعل «حلّل»، فإنّ التعليمة المستقلة «حدّد العلاقة» تطلب ربطًا سببيًا علميًا صريحًا بين العنصرين وليس مجرّد وصف تزايد/تناقص.';
  } else if (aExploitationDoc && idsTrouves.includes('v02')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («حدّد»): عادةً «حدّد» مهمة بسيطة، لكن اقترانه بـ «باستغلالك / أشكال الوثيقة» قلَبه إلى مهمة مركّبة ← استغلّ كلّ شكل أولًا ثمّ استنتج ثمّ حدّد!';
  } else if (aExploitationDoc && idsTrouves.includes('v19') && !idsTrouves.includes('v20')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («اقترح فرضية»): إذا كان الشكل المذكور في التعليمة جديدًا ولم يُستغلّ في السؤال السابق، يجب تحليله واستنتاج المعلومة منه أوّلًا قبل صياغة الفرضية (مثل باك 2022)!';
  } else if (aExploitationDoc && idsTrouves.includes('v17') && !idsTrouves.includes('v22')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («بيّن / وضّح / أبرز»): مع عبارة «باستغلالك للوثيقة» ينقلب من شرح مباشر إلى استدلال كامل (استغلال الوثيقة ← استنتاجات ← تبيان الآلية).';
  } else if (idsTrouves.includes('v15')) {
    alerteCameleon =
      'تنبيه مسعى مخفي («استدلّ / أثبت / برهن»): هذا الفعل يخفي دائمًا 3 خطوات إجبارية على الورقة: استغلال المعطيات بالأرقام ← استنتاجات جزئية ← البرهنة والربط.';
  } else if (idsTrouves.includes('v16') && !aExploitationDoc && verbesDetectes.length === 1) {
    alerteCameleon =
      'تنبيه فعل حِربائي («اشرح»): إذا كان «اشرح» في الجزء III دون وثيقة جديدة فهي مهمة استرجاع/تركيب مباشر؛ أما مع وثيقة فهو مهمة مركّبة تستوجب الاستغلال أولًا.';
  }

  const operationsCachees = construireOperationsCachees(
    idsTrouves,
    verbesDetectes,
    estComplexe,
    figuresDetectees,
    figuresMultiples,
    aExploitationDoc,
  );
  const positionBacEstimee = detecterPositionBac(idsTrouves, estComplexe, figuresMultiples);
  const checklistAvantEcrire = construireChecklistAvantEcrire(
    idsTrouves,
    estComplexe,
    figuresMultiples,
    contraintesDetectees,
  );

  const planFeuilleExamen = operationsCachees.map(
    (op) => `${op.ordre}. ${op.titre}: ${op.detail}`,
  );

  const formulesGaranties = verbesDetectes.map((v) => `${v.verbe}: ${v.formuleGarantie}`);
  const piegesAEviter = verbesDetectes.map((v) => `${v.verbe}: ${v.formuleInterdite}`);

  return {
    consigneOriginale: propre,
    verbesDetectes,
    typeTache,
    raisonTypeTache,
    alerteCameleon,
    planFeuilleExamen,
    formulesGaranties,
    piegesAEviter,
    scoreConfiance: verbesDetectes.length > 0 ? 'eleve' : aExploitationDoc ? 'moyen' : 'inconnu',
    segmentsAnatomie,
    documentsDetectes,
    figuresDetectees,
    figuresMultiples,
    mobiliseConnaissances,
    contraintesDetectees,
    operationsCachees,
    positionBacEstimee,
    checklistAvantEcrire,
  };
}
