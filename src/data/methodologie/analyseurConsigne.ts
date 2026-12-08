// محلّل أيّ تعليمة بكالوريا فوريًا (X-Ray Engine) — منطق نقي وحتمي 100%
// يحلّل التعليمة المكتوبة أو الملصقة بالعربية، يكتشف الفعل/الأفعال من الـ 26 فعلًا،
// يحسم «مهمة بسيطة (مغلقة) أم مهمة مركّبة (مفتوحة)»، وينشئ خطّة ورقة الإجابة الجاهزة فورًا.

import { VERBES_ADAIYA_26, type TypeTache, type VerbeAdaiya } from './kitfiMethodo';
import { normaliserArabe } from './analyseProf';

export interface ExempleConsigneXray {
  id: string;
  labelCourt: string;
  unite: string;
  consigne: string;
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
  { verbeId: 'v13', motifs: [/(^|\s)[وف]?علل(\s|$)/, /(^|\s)[وف]?برر(\s|$)/] },
  { verbeId: 'v14', motifs: [/(^|\s)[وف]?استنتج/, /(^|\s)[وف]?استخلص/, /ماذا\s+تستنتج/] },
  { verbeId: 'v15', motifs: [/(^|\s)[وف]?استدل/, /(^|\s)[وف]?برهن/, /(^|\s)[وف]?اثبت/] },
  { verbeId: 'v16', motifs: [/(^|\s)[وف]?اشرح/] },
  { verbeId: 'v17', motifs: [/(^|\s)[وف]?وضح/, /(^|\s)[وف]?بين(\s|$)/, /مبينا/, /(^|\s)[وف]?ابرز(\s|$)/] },
  { verbeId: 'v26', motifs: [/(^|\s)[وف]?لخص/, /(^|\s)[وف]?حوصل/, /(^|\s)[وف]?ركب(\s|$)/] },
];

const MOTIFS_EXPLOITATION_DOC =
  /(باستغلال|اعتمادا\s+علي|انطلاقا\s+من\s+(الوثيقه|معطيات|الشكل)|مستغلا|باستدلال\s+علمي)/;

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
    };
  }

  // 1) اكتشاف الأفعال المطابقة وترتيبها حسب موضع ظهورها في التعليمة
  //    مع تجنّب تكرار v06/v07 إذا وُجد v08 «تحليل مقارن»، وتجنّب تكرار v16/v17 مع «نصّ علمي» (v22)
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
    if ((regle.verbeId === 'v23' || regle.verbeId === 'v24' || regle.verbeId === 'v25') && regle.verbeId === 'v25' && idsDeja.includes('v23')) continue;
    if (!idsDeja.includes(regle.verbeId)) {
      trouvesAvecPos.push({ id: regle.verbeId, pos: meilleurPos });
    }
  }

  trouvesAvecPos.sort((a, b) => a.pos - b.pos);
  // إذا احتوت التعليمة على «نصّ علمي» (v22) أو «مخطّط» (v23/v25)، نقدّم نوع الإنجاز المطلوب كفعل رئيسي أوّل
  const prioritaire = trouvesAvecPos.findIndex((x) =>
    x.id === 'v22' || x.id === 'v23' || x.id === 'v24' || x.id === 'v25' || x.id === 'v20'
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

  // 2) الحسم: مهمة بسيطة (مغلقة) أم مركّبة (مفتوحة)؟
  const estComplexe = aVerbeComplexe || aExploitationDoc;
  const typeTache: TypeTache = estComplexe ? 'complexe' : 'simple';

  let raisonTypeTache = '';
  if (estComplexe && aExploitationDoc) {
    raisonTypeTache =
      'تعليمة مفتوحة (مهمة مركّبة): وجود عبارة «باستغلالك / اعتمادًا على / انطلاقًا من الوثيقة» يفرض عليك تفكيك كل شكل من الوثيقة أولًا (تحليل + استنتاج جزئي) قبل التركيب والإجابة النهائية.';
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

  // 3) كشف الأفعال الحِربائية (قاعدة كتاب أ. كتفي: فعل يبدو بسيطًا لكنه انقلب مركّبًا!)
  let alerteCameleon: string | null = null;
  if (aExploitationDoc && idsTrouves.includes('v02')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («حدّد»): عادةً «حدّد» مهمة بسيطة، لكن اقترانه بـ «باستغلالك / أشكال الوثيقة» قلَبه إلى مهمة مركّبة ← استغلّ الوثيقة أولًا ثم حدّد!';
  } else if (aExploitationDoc && idsTrouves.includes('v19')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («اقترح فرضية»): إذا كان الشكل المذكور في التعليمة جديدًا ولم يُستغلّ في السؤال السابق، يجب تحليله واستنتاج المعلومة منه أوّلًا قبل صياغة الفرضية (مثل باك 2022)!';
  } else if (idsTrouves.includes('v16') && !aExploitationDoc && verbesDetectes.length === 1) {
    alerteCameleon =
      'تنبيه فعل حِربائي («اشرح»): إذا كان «اشرح» في الجزء III دون وثيقة جديدة فهي مهمة استرجاع/تركيب مباشر؛ أما مع وثيقة فهو مهمة مركّبة تستوجب الاستغلال أولًا.';
  }

  // 4) توليد خطّة ورقة الإجابة الجاهزة خطوة بخطوة
  const planFeuilleExamen: string[] = [];
  if (idsTrouves.includes('v22')) {
    planFeuilleExamen.push(
      '1. المقدّمة (اترك بياضًا): تمهيد علمي مختصر من السياق + طرح المشكل العلمي بصيغة «كيف / ما هي...؟».',
      '2. العرض (اترك بياضًا): أفكار منتقاة ومرتّبة منطقيًا بفقرات وروابط سببية دون حشو خارج التعليمة.',
      '3. الخاتمة (اترك بياضًا): إجابة مركّزة وواضحة عن المشكل العلمي المطروح في المقدّمة.',
    );
  } else if (idsTrouves.includes('v25')) {
    planFeuilleExamen.push(
      '1. عمود الحالة الطبيعية (المرجع): إطارات نصّية قصيرة مترابطة بأسهم منطقية (↑ / ←).',
      '2. عمود حالة الخلل أو الدواء: أبرز محطة التثبيط برمز واضح (⊥ أو ✕) والنتيجة النهائية.',
      '3. العنوان والإطار العام: ارسم إطارًا بالمسطرة واكتب في الأسفل «مخطّط تحصيلي يوضّح...» (+0.25ن).',
    );
  } else if (idsTrouves.includes('v23') || idsTrouves.includes('v24')) {
    planFeuilleExamen.push(
      '1. أشكال هندسية واضحة ومبسّطة للعضيات أو الجزيئات المتدخّلة.',
      idsTrouves.includes('v23')
        ? '2. ترقيم إلزامي للتسلسل الزمني للخطوات (1 ← 2 ← 3) + أسهم + مفتاح للرموز.'
        : '2. إبراز التفاصيل الجزيئية المفسّرة (التكامل البنيوي، الشحنات، الروابط) دون اشتراط ترقيم زمني.',
      '3. بيانات أفقية بخط واضح + عنوان دقيق أسفل الرسم (+0.25ن).',
    );
  } else if (estComplexe) {
    planFeuilleExamen.push(
      '1. استغلال كلّ شكل على حدة: اكتب عنوانًا واضحًا «استغلال الشكل (أ):» ← تعريف + تفكيك بالأرقام + علاقة + استنتاج جزئي 1.',
      '2. تكرار الاستغلال لبقية الأشكال (ب، ج إن وُجدت) مع استخراج استنتاج جزئي من كلّ شكل.',
      idsTrouves.includes('v20')
        ? '3. التركيب والمصادقة: ادمج الاستنتاجات ثم اختم حرفيًا بـ «وهذا يؤكّد صحّة الفرضية (…) وينفي الفرضية (…) لأنّ…».'
        : '3. التركيب والربط: ادمج الاستنتاجات الجزئية في سلسلة سببية متماسكة تجيب بدقّة على شطري التعليمة.',
    );
  } else if (verbesDetectes.length > 0) {
    verbesDetectes.forEach((v, idx) => {
      planFeuilleExamen.push(`${idx + 1}. تطبيق فعل «${v.verbe}»: ${v.roleExact}`);
    });
  }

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
  };
}
