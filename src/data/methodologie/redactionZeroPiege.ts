// الفكرة B (المرحلة 3): المنطق النقي لورشة «محرّر الجملة الوزارية بلا فخاخ»
// يطبّق حيًّا قواعد الأساتذة الخمسة أثناء الكتابة والتعديل:
// (1) أ. محمد البشير: الأعمدة المنفصلة ≠ المنحنى المستمر
// (2) أ. كتفي شريف زينة: ممنوع «يدلّ على» داخل الملاحظة + قاعدة الطبيعي قبل الخلل
// (3) أ. أيوب SVT: الشاهد بالأرقام + دقّة «فقط / جزئيًا» بلا تعميم زائد

import { normaliserArabe } from './analyseProf';
import {
  detecterGeneralisationAbusive,
  scannerPiegesRedaction,
  verifierEquilibreNormalAnormal,
  type AlertePiegeProf,
  type CategorieIdeeBac,
  type TypeDocumentScanner,
} from './moustakchifMethodo';

export interface JetonReparation {
  id: string;
  label: string;
  texteAInserer: string;
}

export interface CasRedactionZeroPiege {
  id: string;
  titreCourt: string;
  unite: string;
  sourceProf: string;
  typeDoc: TypeDocumentScanner;
  consigne: string;
  donneesCle: string;
  /** مسوّدة تلميذ تحتوي فخًا شائعًا يبدأ منها التلميذ ليُصلحها بيده */
  brouillonPiegeInitial: string;
  porteeAttendue?: 'exclusif' | 'partiel';
  exigeEquilibreNormalAnormal?: boolean;
  /** كلمات مفتاحية علمية مطلوبة (يكفي تحقق 2 على الأقل) */
  motsScientifiques: string[];
  /** مؤشّر الشاهد أو المقارنة الرقمية */
  exigeChiffreOuTemoin: boolean;
  /** أزرار إصلاح سريعة (1-tap) لتسهيل الكتابة على الهاتف دون حرق التفكير */
  jetonsAide: JetonReparation[];
  /** الإجابة الوزارية 20/20 الجاهزة للمقارنة */
  modeleMinisteriel: string;
  ideeVault: {
    id: string;
    categorie: CategorieIdeeBac;
    source: string;
    titre: string;
    regle: string;
  };
}

export interface CritereSilencieux {
  id: string;
  label: string;
  ok: boolean;
}

export interface ResultatRedactionZeroPiege {
  criteres: CritereSilencieux[];
  alertes: AlertePiegeProf[];
  scoreSur4: number;
  estValide20: boolean;
  conseilPrincipal: string;
}

export const CLE_REDACTION_ZERO_PIEGE = 'boussole_redaction_zero_piege_v1';

export const CAS_REDACTION_ZERO_PIEGE: CasRedactionZeroPiege[] = [
  {
    id: 'rzp-bachir-barres',
    titreCourt: '1. أعمدة منفصلة (فخّ البشير)',
    unite: 'الوحدة 3 · النشاط الإنزيمي',
    sourceProf: 'أ. محمد البشير',
    typeDoc: 'barres',
    consigne: 'أعد صياغة هذه الفقرة المليئة بفخّ «أفعال المنحنى» لتصبح تحليلًا وزاريًا 20/20 لأعمدة منفصلة.',
    donneesCle: 'الشاهد (دون مثبّط) = 100% · الوسط 2 (+المادة A) = 42% · الوسط 3 (+المادة B) = 0%.',
    brouillonPiegeInitial:
      'يتناقص النشاط الإنزيمي تدريجيًا في العمود 2 ثم ينعدم في العمود 3، مما يدلّ على أنّ المادة A تثبّط الإنزيم كليًا.',
    motsScientifiques: ['النشاط', 'الشاهد', 'مرتفع', 'منخفض', 'جزئي', 'كلي', 'المادة'],
    exigeChiffreOuTemoin: true,
    jetonsAide: [
      {
        id: 'j-b1',
        label: 'مقارنة بالشاهد (100%)',
        texteAInserer: 'في الشاهد (غياب المثبّط) يكون النشاط الإنزيمي أعظميًا (100%)، ',
      },
      {
        id: 'j-b2',
        label: 'قيمة منخفضة (42%)',
        texteAInserer: 'بينما يكون منخفضًا في وجود المادة A (42%) ومنعدمًا في وجود المادة B (0%). ',
      },
      {
        id: 'j-b3',
        label: 'استنتاج دقيق (جزئي/كلي)',
        texteAInserer: 'ومنه نستنتج أنّ المادة A تثبّط النشاط الإنزيمي جزئيًا بينما تثبّطه المادة B كليًا.',
      },
    ],
    modeleMinisteriel:
      'في الشاهد (غياب المثبّط) يكون النشاط الإنزيمي أعظميًا (100%)، بينما يكون منخفضًا مقارنة بالشاهد في وجود المادة A (42%) ومنعدمًا في وجود المادة B (0%). ومنه نستنتج أنّ المادة A تثبّط النشاط الإنزيمي جزئيًا بينما تثبّطه المادة B كليًا.',
    ideeVault: {
      id: 'idee-rzp-bachir-barres',
      categorie: 'pieges',
      source: 'محرّر الجملة · أ. محمد البشير',
      titre: 'إصلاح وصف الأعمدة المنفصلة (صفر «يتناقص» وصفر «يدلّ على»)',
      regle: 'استبدل أفعال المنحنى بـ «أعظمي / منخفض / منعدم مقارنة بالشاهد» وافصل الاستنتاج بـ «ومنه نستنتج».',
    },
  },
  {
    id: 'rzp-courbe-sans-geometrie',
    titreCourt: '2. منحنى بلا «يصعد/ينزل» وبلا «يدلّ على»',
    unite: 'الوحدة 1 · تركيب البروتين',
    sourceProf: 'أ. كتفي شريف زينة',
    typeDoc: 'courbe',
    consigne: 'خلّص هذا التحليل من الوصف الهندسي («المنحنى ينزل») ومن عبارة «يدلّ على» الممنوعة داخل الملاحظة.',
    donneesCle: 'قبل إضافة الريسين (0–5د): نسبة دمج الأحماض الأمينية ترتفع إلى 95%. بعد إضافته (5–15د): تنخفض إلى 8%.',
    brouillonPiegeInitial:
      'نلاحظ أنّ المنحنى يصعد حتى 5د ثم المنحنى ينزل بعد إضافة الريسين، وهذا يدلّ على توقّف الترجمة.',
    motsScientifiques: ['دمج', 'الاحماض', 'الريسين', 'نستنتج', 'الترجمة', 'البروتين'],
    exigeChiffreOuTemoin: true,
    jetonsAide: [
      {
        id: 'j-c1',
        label: 'وصف الظاهرة قبل الريسين',
        texteAInserer: 'في غياب الريسين (الشاهد 0–5د) ترتفع نسبة دمج الأحماض الأمينية لتبلغ 95%، ',
      },
      {
        id: 'j-c2',
        label: 'تغيّر الظاهرة بعد الإضافة',
        texteAInserer: 'وبعد إضافة الريسين (5–15د) تنخفض نسبة دمج الأحماض الأمينية بسرعة حتى 8%. ',
      },
      {
        id: 'j-c3',
        label: 'استنتاج مفصول',
        texteAInserer: 'ومنه نستنتج أنّ مادة الريسين تثبّط عملية الترجمة (تركيب البروتين).',
      },
    ],
    modeleMinisteriel:
      'في غياب الريسين (الشاهد، 0–5د) ترتفع نسبة دمج الأحماض الأمينية لتبلغ 95%، وبعد إضافة الريسين (5–15د) تنخفض هذه النسبة لتصل إلى 8%. ومنه نستنتج أنّ مادة الريسين تثبّط عملية الترجمة (تركيب البروتين).',
    ideeVault: {
      id: 'idee-rzp-courbe-clean',
      categorie: 'documents',
      source: 'محرّر الجملة · أ. كتفي زينة',
      titre: 'صف الظاهرة البيولوجية بالأرقام لا الخطّ الهندسي',
      regle: 'استبدل «المنحنى يصعد/ينزل» بـ «ترتفع/تنخفض نسبة [الظاهرة] من X إلى Y»، ثم افصل سطرًا لـ «ومنه نستنتج».',
    },
  },
  {
    id: 'rzp-ayoub-faqat',
    titreCourt: '3. كاشف «فقط / كليًا» مقابل «جزئيًا»',
    unite: 'الوحدة 4 · الدفاع عن الذات',
    sourceProf: 'أ. أيوب SVT',
    typeDoc: 'tableau',
    consigne: 'أصلح التعميم الخاطئ في هذا الاستنتاج بالالتزام الحرفي بشرط الوثيقة («التركيز المنخفض» مقابل «المرتفع»).',
    donneesCle: 'مصل شاهد = 100% تكاثر فيروسي · تركيز 1µM من الدواء = 55% · تركيز 10µM من الدواء = 15%.',
    brouillonPiegeInitial:
      'في وجود الدواء ينخفض التكاثر الفيروسي، إذن الدواء يوقف التكاثر الفيروسي كليًا ودائمًا.',
    porteeAttendue: 'partiel',
    motsScientifiques: ['الشاهد', 'التكاثر', 'الدواء', 'جزئيا', 'التركيز', 'نستنتج'],
    exigeChiffreOuTemoin: true,
    jetonsAide: [
      {
        id: 'j-a1',
        label: 'مرجع الشاهد 100%',
        texteAInserer: 'مقارنة بالشاهد (100% تكاثر فيروسي)، ينخفض التكاثر الفيروسي إلى 55% عند تركيز 1µM وإلى 15% عند 10µM. ',
      },
      {
        id: 'j-a2',
        label: 'استنتاج دقيق بلا تعميم',
        texteAInserer: 'ومنه نستنتج أنّ الدواء يخفض التكاثر الفيروسي جزئيًا (دون انعدامه التام) وبشكل يزداد بزيادة التركيز.',
      },
    ],
    modeleMinisteriel:
      'مقارنة بالشاهد (100% تكاثر فيروسي)، ينخفض التكاثر الفيروسي إلى 55% عند تركيز 1µM وإلى 15% عند 10µM دون أن ينعدم. ومنه نستنتج أنّ الدواء يثبّط التكاثر الفيروسي جزئيًا وبشكل متناسب مع التركيز.',
    ideeVault: {
      id: 'idee-rzp-ayoub-faqat',
      categorie: 'pieges',
      source: 'محرّر الجملة · أ. أيوب SVT',
      titre: 'احذر التعميم بكلمة «كليًا / فقط» إذا لم تبلغ القيمة 0%',
      regle: 'ما دام النشاط أو التكاثر أكبر من 0% (مثل 15%) فالتأثير «جزئي»؛ اذكر ذلك صراحةً مع الشرط والتركيز.',
    },
  },
  {
    id: 'rzp-ketfi-normal-anormal',
    titreCourt: '4. توازن الطبيعي قبل الخلل (الجزء III)',
    unite: 'الوحدة 5 · الاتصال العصبي',
    sourceProf: 'أ. كتفي شريف زينة',
    typeDoc: 'structure',
    consigne: 'أكمل هذه الفقرة التركيبية بإضافة «الحالة الطبيعية المرجعية» قبل شرح تأثير السمّ حتى لا تخسر نصف العلامة.',
    donneesCle: 'طبيعيًا: يفرز ACh ← يرتبط بالمستقبلات ← يفكّكه إنزيم AChE فتسترخي العضلة. وجود السمّ: يثبّط AChE ← تشنّج مستمر.',
    brouillonPiegeInitial:
      'يثبّط السمّ إنزيم AChE فيتراكم الأستيل كولين في الشقّ المشبكي مما يسبّب تشنّجًا عضليًا مستمرًا.',
    exigeEquilibreNormalAnormal: true,
    motsScientifiques: ['طبيعي', 'استيل', 'المستقبلات', 'تثبيط', 'تشن', 'السم'],
    exigeChiffreOuTemoin: false,
    jetonsAide: [
      {
        id: 'j-k1',
        label: '① الحالة الطبيعية أولًا',
        texteAInserer: 'في الحالة الطبيعية: يُفرز الأستيل كولين ويرتبط بمستقبلاته الغشائية ثم يفكّكه إنزيم AChE ليعود الليف العضلي لحالة الراحة. ',
      },
      {
        id: 'j-k2',
        label: '② حالة وجود السمّ (الخلل)',
        texteAInserer: 'أما في وجود السمّ: يثبّط إنزيم AChE فيتراكم الأستيل كولين ويستمر زوال الاستقطاب مما يسبّب تشنّجًا عضليًا مستمرًا.',
      },
    ],
    modeleMinisteriel:
      'في الحالة الطبيعية: يُفرز الأستيل كولين (ACh) في الشق المشبكي ويرتبط بمستقبلاته، ثم يفكّكه إنزيم AChE لتعود العضلة للاسترخاء. أما في وجود السمّ: يُثبّط إنزيم AChE فيبقى ACh مثبّتًا ويستمر تواتر كمونات العمل مما يسبّب تشنّجًا عضليًا مستمرًا.',
    ideeVault: {
      id: 'idee-rzp-ketfi-balance',
      categorie: 'texteScientifique',
      source: 'محرّر الجملة · أ. كتفي شريف زينة',
      titre: 'بنية الفقرة التركيبية المضمونة: «في الحالة الطبيعية… أما في وجود الخلل/الدواء…»',
      regle: 'استعمل الرابط المقارن بين فقرتين واضحتين: الحالة الطبيعية أولًا (50% من النقطة) ثم تأثير الخلل أو الدواء.',
    },
  },
];

/** تقييم صامت وفوري لمسوّدة التلميذ حسب قواعد الأساتذة الـ 5 */
export function evaluerRedactionZeroPiege(
  cas: CasRedactionZeroPiege,
  texte: string,
): ResultatRedactionZeroPiege {
  const norm = normaliserArabe(texte);
  const normInitial = normaliserArabe(cas.brouillonPiegeInitial);
  const estNonModifie = norm === normInitial;
  const alertes: AlertePiegeProf[] = [...scannerPiegesRedaction(texte, cas.typeDoc)];

  if (cas.porteeAttendue) {
    const alertePortee = detecterGeneralisationAbusive(texte, cas.porteeAttendue);
    if (alertePortee) alertes.push(alertePortee);
  }

  const aChiffreOuTemoin =
    !estNonModifie &&
    (!cas.exigeChiffreOuTemoin || /(\d|شاهد|مرجع|غياب)/.test(norm));

  const motsTrouves = cas.motsScientifiques.filter((m) => norm.includes(normaliserArabe(m))).length;
  const aTermesScientifiques = !estNonModifie && motsTrouves >= 2 && norm.length >= 45;

  const aStructureConclusionOuEquilibre =
    !estNonModifie &&
    (cas.exigeEquilibreNormalAnormal
      ? verifierEquilibreNormalAnormal(texte).equilibreOk
      : /(نستنتج|ومنه|اذن|الاستنتاج|مقارن|بينما)/.test(norm));

  const sansPiege = !estNonModifie && alertes.length === 0 && norm.length >= 25;

  const criteres: CritereSilencieux[] = [
    {
      id: 'sans-piege',
      label: 'صفر فخاخ وعبارات ممنوعة',
      ok: sansPiege,
    },
    {
      id: 'temoin-chiffres',
      label: cas.exigeChiffreOuTemoin ? 'مرجع الشاهد أو الأرقام' : 'وضوح المصطلحات العلمية',
      ok: aChiffreOuTemoin,
    },
    {
      id: 'termes-sci',
      label: 'دقّة المصطلح العلمي (2+)',
      ok: aTermesScientifiques,
    },
    {
      id: 'structure-cle',
      label: cas.exigeEquilibreNormalAnormal
        ? 'توازن الطبيعي قبل الخلل (أ. كتفي)'
        : 'ربط واستنتاج واضح بلا خلط',
      ok: aStructureConclusionOuEquilibre,
    },
  ];

  const scoreSur4 = criteres.filter((c) => c.ok).length;
  const estValide20 = scoreSur4 === 4;

  let conseilPrincipal: string;
  if (estNonModifie) {
    conseilPrincipal =
      alertes.length > 0
        ? `هذه مسوّدة فخّ قبل التعديل (${alertes[0].titre}) — عدّل النصّ بيدك أو اضغط لبِنات الإصلاح أسفله لتضيء المؤشّرات.`
        : 'هذه المسوّدة تحتاج إلى تعديلك أولًا — أضف الحالة المرجعية أو اضغط لبِنات الإصلاح أسفله.';
  } else if (alertes.length > 0) {
    conseilPrincipal = `${alertes[0].titre} — ${alertes[0].correction}`;
  } else if (cas.exigeEquilibreNormalAnormal && !aStructureConclusionOuEquilibre) {
    conseilPrincipal = verifierEquilibreNormalAnormal(texte).message;
  } else if (!aChiffreOuTemoin) {
    conseilPrincipal = 'أضف قيمة الشاهد أو الأرقام من المعطيات حتى لا يُعتبر التحليل عامًا.';
  } else if (!aTermesScientifiques) {
    conseilPrincipal = 'وسّع الجملة قليلًا بذكر الظاهرة العلمية والمادة المدروسة بدقة.';
  } else if (!aStructureConclusionOuEquilibre) {
    conseilPrincipal = 'أنهِ فقرتك باستنتاج مفصول واضح: «ومنه نستنتج أنّ…».';
  } else {
    conseilPrincipal = '✓ صياغة وزارية 20/20 خالية تمامًا من الفخاخ! حُفظت القاعدة في بنك أفكارك.';
  }

  return {
    criteres,
    alertes,
    scoreSur4,
    estValide20,
    conseilPrincipal,
  };
}

export function chargerRedactionZeroPiegeReussis(): string[] {
  try {
    const brut = localStorage.getItem(CLE_REDACTION_ZERO_PIEGE);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function sauvegarderRedactionZeroPiegeReussis(ids: string[]): void {
  try {
    localStorage.setItem(CLE_REDACTION_ZERO_PIEGE, JSON.stringify(ids));
  } catch {
    // تجاهل أخطاء التخزين
  }
}
