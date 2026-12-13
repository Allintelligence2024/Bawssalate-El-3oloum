// محرّك «منهجية البوصلة» داخل مواضيع البكالوريا الرسمية — منطق نقي وحتمي 100%
// يربط كل تعليمة في مواضيع الباك (30 موضوعًا) بخطوات منهجية البوصلة الأربع:
//   1) فكّ التعليمة (X-Ray: الفعل الأدائي + مهمة بسيطة/مركّبة + تنبيه الفعل الحِربائي + خطّة الورقة)
//   2) استخرج الدليل والصيغ المضمونة (السند + الصيغة التي تضمن النقطة + الفخّ الممنوع)
//   3) ابنِ الجواب بقالب جاهز للتحرير + فحص منهجي فوري للمسوّدة
//   4) صحّح كأستاذ (عناصر الإجابة الرسمية خطوة بخطوة)

import {
  analyserConsigneBac,
  type AnalyseConsigneXray,
  type ContrainteConsigne,
  type OperationCacheeConsigne,
  type PositionBacEstimee,
  type SegmentAnatomieConsigne,
} from '../data/methodologie/analyseurConsigne';
import { attenduDe } from '../data/methodologie/attenduVerbes';

function normaliserArabe(texte: string): string {
  return texte
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export interface GuideBoussoleConsigne {
  verbePrincipal: string;
  /** شارات الأفعال المكتشفة بترتيبها في التعليمة (مثل ['اذكر', 'تعرَّف'] أو ['مثِّل', 'اذكر']) */
  verbesBadges: string[];
  typeTache: 'simple' | 'complexe';
  libelleTypeTache: string;
  raisonTypeTache: string;
  alerteCameleon: string | null;
  planFeuilleExamen: string[];
  formulesGaranties: string[];
  piegesAEviter: string[];
  modeleRedaction: string;
  estTexteScientifique: boolean;
  estSchemaOuPlan: boolean;
  analyseXray: AnalyseConsigneXray;
  // ── مؤشّرات الدقّة المطوّرة للطريقة الأولى ──
  segmentsAnatomie: SegmentAnatomieConsigne[];
  documentsDetectes: string[];
  figuresDetectees: string[];
  contraintesDetectees: ContrainteConsigne[];
  operationsCachees: OperationCacheeConsigne[];
  positionBacEstimee: PositionBacEstimee;
  checklistAvantEcrire: string[];
}

export interface CritereBrouillon {
  id: string;
  label: string;
  ok: boolean;
}

export interface DiagnosticBrouillon {
  criteres: CritereBrouillon[];
  scoreCriteres: number;
  totalCriteres: number;
  conseilCourt: string;
  /** صحيح عندما يحتوي الحقل على قالب البوصلة دون كتابة حقيقية كافية من التلميذ */
  estGabaritVide: boolean;
  motsEleve: number;
}

function construireModeleRedaction(
  verbe: string,
  analyse: AnalyseConsigneXray,
): { modele: string; estTexteScientifique: boolean; estSchemaOuPlan: boolean } {
  const ids = new Set(analyse.verbesDetectes.map((v) => v.id));
  const normVerbe = normaliserArabe(verbe);

  const estTexteScientifique = ids.has('v22') || normVerbe.includes('نص علمي');
  if (estTexteScientifique) {
    return {
      estTexteScientifique: true,
      estSchemaOuPlan: false,
      modele: [
        'المقدّمة: (تمهيد علمي مختصر من السند)',
        'المشكل العلمي: كيف ...؟',
        '',
        'العرض:',
        '- الفكرة الأولى (الآلية بالترتيب السببي): ...',
        '- الفكرة الثانية (الربط بالمصطلحات العلمية الدقيقة): ...',
        '',
        'الخاتمة: ومنه نستنتج أن ...',
      ].join('\n'),
    };
  }

  const estSchemaOuPlan =
    ids.has('v23') ||
    ids.has('v24') ||
    ids.has('v25') ||
    normVerbe.includes('مخطط') ||
    normVerbe.includes('رسم');
  if (estSchemaOuPlan) {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: true,
      modele: [
        '1. العناصر الأساسية بالترتيب: ... ← ... ← ...',
        '2. نقطة التأثير / الخلل (إن وُجدت): ...',
        '3. العنوان أسفل الرسم/المخطّط: مخطّط وظيفي يوضّح ...',
      ].join('\n'),
    };
  }

  if (ids.has('v20') || normVerbe.includes('صادق') || normVerbe.includes('ناقش')) {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: false,
      modele: [
        '• استغلال الوثيقة (الشكل أ): نلاحظ بالأرقام والمجالات أن ... ← استنتاج جزئي 1: ...',
        '• الربط والتركيب: بدمج الاستنتاجات الجزئية نجد أن ...',
        '• المصادقة: وهذا يؤكّد صحّة الفرضية (...) وينفي الفرضية (...) لأنّ ...',
      ].join('\n'),
    };
  }

  if (ids.has('v19') || normVerbe.includes('فرضيه')) {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: false,
      modele: [
        '• المعطى الممهّد من الوثيقة (إن كان شكلًا جديدًا): ...',
        '• الفرضية المقترحة: ربّما يعمل ... على ... ممّا يؤدّي إلى ...',
      ].join('\n'),
    };
  }

  if (analyse.typeTache === 'complexe') {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: false,
      modele: [
        '• استغلال الشكل (أ): نلاحظ بالأرقام/الاتجاه ... ← استنتاج جزئي 1: ...',
        '• استغلال الشكل (ب) (إن وُجد): ... ← استنتاج جزئي 2: ...',
        '• الربط والتركيب النهائي: ومنه يتبيّن أن ... لأنّ ...',
      ].join('\n'),
    };
  }

  if (ids.has('v06') || ids.has('v08') || normVerbe.includes('حلل')) {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: false,
      modele: [
        '• تقديم الوثيقة: تمثّل الوثيقة تغيّرات ... بدلالة ...',
        '• القراءة بالأرقام والمجالات: نلاحظ من ... إلى ... أن ...',
        '• الاستنتاج: ومنه نستنتج أن ...',
      ].join('\n'),
    };
  }

  if (ids.has('v07') || normVerbe.includes('قارن')) {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: false,
      modele: [
        '• أوجه التشابه: يشترك ... و ... في ...',
        '• أوجه الاختلاف: بينما في ... نلاحظ ... على عكس ...',
        '• الاستنتاج: ومنه نستنتج أن ...',
      ].join('\n'),
    };
  }

  if (ids.has('v12') || ids.has('v13') || normVerbe.includes('فسر') || normVerbe.includes('برر') || normVerbe.includes('علل')) {
    return {
      estTexteScientifique: false,
      estSchemaOuPlan: false,
      modele: [
        '• الملاحظة / الظاهرة: ...',
        '• السبب والآلية العلمية: يعود ذلك إلى أن ... ممّا يؤدّي إلى ...',
      ].join('\n'),
    };
  }

  return {
    estTexteScientifique: false,
    estSchemaOuPlan: false,
    modele: [
      '• الإجابة المباشرة بدقّة علمية: ...',
      '• الدليل أو التعليل المختصر: ...',
    ].join('\n'),
  };
}

/**
 * يستخرج تسمية مختصرة واضحة للفعل الأدائي لعرضها كشارة في الواجهة.
 */
function etiquetteCourteVerbe(verbeComplet: string, id: string): string {
  if (id === 'v05') return 'اذكر';
  if (id === 'v01') return 'سمِّ';
  if (id === 'v02') return 'حدِّد';
  if (id === 'v13') return 'علّل / برّر';
  if (id === 'v17') return 'وضِّح / بيِّن';
  if (id === 'v20') return 'صادق / ناقش';
  if (id === 'v22') return 'نصّ علمي';
  if (id === 'v23') return 'رسم / مخطّط وظيفي';
  if (id === 'v24') return 'رسم تفسيري';
  if (id === 'v25') return 'مخطّط تحصيلي';
  return verbeComplet.split('/')[0].trim();
}

/**
 * يبني بطاقة «منهجية البوصلة» الكاملة لأي تعليمة بكالوريا من المواضيع الـ 30.
 * يحلّل نصّ التعليمة نفسه أولًا حتى لا يطغى وسم `verbe` القديم على الأفعال الحقيقية (مثل مثِّل/اذكر/تعرَّف).
 */
export function preparerBoussoleConsigne(
  verbe: string,
  texteConsigne: string,
): GuideBoussoleConsigne {
  // 1) تحليل نصّ التعليمة مباشرةً دون حقن وسم قديم قد يلوّث النتيجة (مثل وسم «سمِّ» الخاطئ)
  const analyseDirecte = analyserConsigneBac(texteConsigne);
  const analyseXray =
    analyseDirecte.verbesDetectes.length > 0
      ? analyseDirecte
      : analyserConsigneBac(`${verbe} ${texteConsigne}`.trim());

  const ficheVerbe = attenduDe(verbe);

  const planBrut =
    analyseXray.planFeuilleExamen.length > 0
      ? analyseXray.planFeuilleExamen
      : ficheVerbe
        ? [
            `تطبيق فعل «${verbe}»: ${ficheVerbe.attendu}`,
            'استعمل المصطلحات العلمية الدقيقة واربطها بمعطيات السند.',
          ]
        : [
            `أجب بدقّة على المطلوب في التعليمة.`,
            'اربط جوابك بمعطيات الوثيقة وبالآلية العلمية من الدرس.',
          ];

  const planFeuilleExamen = planBrut
    .map((ligne) => ligne.replace(/^\s*[\d٠-٩]+\s*[.\-ـ)]\s*/, '').trim())
    .filter((ligne) => ligne.length > 0);

  const formulesGaranties =
    analyseXray.formulesGaranties.length > 0
      ? analyseXray.formulesGaranties
      : ficheVerbe?.checklist[0]
        ? [`${verbe}: ${ficheVerbe.checklist[0]} — ${ficheVerbe.checklist[1]}`]
        : ['اربط كل ملاحظة مرقّمة باستنتاج واضح باستعمال: «نلاحظ بالأرقام… ومنه نستنتج…».'];

  const piegesAEviter =
    analyseXray.piegesAEviter.length > 0
      ? analyseXray.piegesAEviter
      : ficheVerbe?.checklist[2]
        ? [`انتبه عند «${verbe}»: ${ficheVerbe.checklist[2]}`]
        : ['تجنّب السرد الإنشائي العام دون أرقام أو دليل من الوثيقة.'];

  const { modele, estTexteScientifique, estSchemaOuPlan } = construireModeleRedaction(
    analyseXray.verbesDetectes[0]?.verbe ?? verbe,
    analyseXray,
  );

  const verbesBadges =
    analyseXray.verbesDetectes.length > 0
      ? Array.from(
          new Set(
            analyseXray.verbesDetectes
              .slice(0, 3)
              .map((v) => etiquetteCourteVerbe(v.verbe, v.id)),
          ),
        )
      : [verbe];

  const verbePrincipal =
    analyseXray.verbesDetectes.length > 1
      ? verbesBadges.slice(0, 2).join(' + ')
      : analyseXray.verbesDetectes[0]?.verbe ?? verbe;

  return {
    verbePrincipal,
    verbesBadges,
    typeTache: analyseXray.typeTache,
    libelleTypeTache:
      analyseXray.typeTache === 'complexe'
        ? 'مهمة مركّبة (استغلال ← استنتاج ← تركيب)'
        : 'مهمة بسيطة (إجابة دقيقة ومباشرة)',
    raisonTypeTache: analyseXray.raisonTypeTache,
    alerteCameleon: analyseXray.alerteCameleon,
    planFeuilleExamen,
    formulesGaranties,
    piegesAEviter,
    modeleRedaction: modele,
    estTexteScientifique,
    estSchemaOuPlan,
    analyseXray,
    segmentsAnatomie: analyseXray.segmentsAnatomie,
    documentsDetectes: analyseXray.documentsDetectes,
    figuresDetectees: analyseXray.figuresDetectees,
    contraintesDetectees: analyseXray.contraintesDetectees,
    operationsCachees: analyseXray.operationsCachees,
    positionBacEstimee: analyseXray.positionBacEstimee,
    checklistAvantEcrire: analyseXray.checklistAvantEcrire,
  };
}

/**
 * يزيل نصوص قالب البوصلة الفارغ وعلامات الحذف (...) قبل عدّ كلمات التلميذ
 * حتى لا تتحوّل الشارات إلى الأخضر بمجرّد الضغط على «أدرج قالب البوصلة».
 */
export function extraireContenuEleveBoussole(texte: string, modeleRedaction: string): {
  texteEleve: string;
  motsEleve: number;
  contientGabarit: boolean;
} {
  const lignesModele = new Set(
    modeleRedaction
      .split('\n')
      .map((l) => normaliserArabe(l.trim()))
      .filter(Boolean),
  );

  // أجزاء القوالب المعروفة التي تُطرح إذا تركها التلميذ كما هي
  const morceauxModele = modeleRedaction
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .flatMap((l) =>
      l
        .split(/\.\.\.|…|\(\.\.\.\)/)
        .map((seg) => seg.trim())
        .filter((seg) => seg.length >= 4),
    );

  let contientGabarit = false;
  const lignesEleve: string[] = [];

  for (const ligneBrute of texte.split('\n')) {
    const trimmed = ligneBrute.trim();
    if (!trimmed) continue;
    const normLigne = normaliserArabe(trimmed);
    if (lignesModele.has(normLigne)) {
      contientGabarit = true;
      continue;
    }

    let reste = trimmed;
    for (const seg of morceauxModele) {
      if (reste.includes(seg)) {
        contientGabarit = true;
        reste = reste.split(seg).join(' ');
      }
    }
    // إزالة النقاط وعلامات الترقيم والرموز الفارغة من النصّ المتبقّي
    reste = reste
      .replace(/\.{2,}|…|\(\s*\)|[•\-–—:،؛؟?!←→]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (reste) lignesEleve.push(reste);
  }

  const texteEleve = lignesEleve.join(' ').trim();
  const motsEleve = texteEleve ? texteEleve.split(/\s+/).filter((w) => w.length >= 2).length : 0;
  return { texteEleve, motsEleve, contientGabarit };
}

/**
 * فاحص منهجية البوصلة الفوري للمسوّدة المكتوبة:
 * يعطي التلميذ إشارات حقيقية حول بنية جوابه (وليس نقطة وهمية ولا إيجابيات كاذبة للقالب الفارغ).
 */
export function evaluerBrouillonBoussole(
  texte: string,
  guide: GuideBoussoleConsigne,
): DiagnosticBrouillon {
  const propre = texte.trim();
  const { texteEleve, motsEleve, contientGabarit } = extraireContenuEleveBoussole(
    propre,
    guide.modeleRedaction,
  );
  const estGabaritVide = propre.length > 0 && contientGabarit && motsEleve < 5;

  const norm = normaliserArabe(estGabaritVide ? '' : propre);
  const normEleve = normaliserArabe(texteEleve);

  const criteres: CritereBrouillon[] = [];

  if (guide.estTexteScientifique) {
    const aIntroEtProbleme =
      !estGabaritVide &&
      motsEleve >= 5 &&
      (propre.includes('؟') || /المشكل|كيف|ما هي/.test(normEleve));
    const aDeveloppement = !estGabaritVide && motsEleve >= 20;
    const aConclusion =
      !estGabaritVide &&
      motsEleve >= 10 &&
      /خاتمه|ومنه|نستنتج|خلاصه|اذن/.test(norm) &&
      // يجب أن يكون بعد كلمة الخاتمة/الاستنتاج كلام حقيقي للتلميذ
      /(?:خاتمه|ومنه|نستنتج|خلاصه|اذن)[^.\n]*\S{3,}/.test(normEleve.length > 0 ? norm : '');
    criteres.push(
      { id: 'probleme', label: 'طرح المشكل العلمي في المقدّمة (؟)', ok: aIntroEtProbleme },
      { id: 'corps', label: 'عرض علمي مرتّب ومفصّل', ok: aDeveloppement },
      { id: 'conclusion', label: 'خاتمة تجيب عن المشكل العلمي', ok: aConclusion },
    );
  } else if (guide.estSchemaOuPlan) {
    const aFleches = !estGabaritVide && motsEleve >= 5 && /←|->|=>|ثم|يؤدي|ينتج/.test(propre);
    const aTitre = !estGabaritVide && motsEleve >= 5 && /عنوان|مخطط|رسم/.test(norm);
    criteres.push(
      { id: 'etapes', label: 'ترتيب واضح للعناصر والأسهم', ok: aFleches || motsEleve >= 12 },
      { id: 'titre', label: 'تحديد عنوان المخطّط أو الرسم (+0.25ن)', ok: aTitre },
    );
  } else if (guide.typeTache === 'complexe') {
    const base = !estGabaritVide && motsEleve >= 5;
    const aObservation =
      base &&
      /نلاحظ|يمثل|تمثل|يبين|تظهر|عند|في غياب|في وجود|ارتفاع|انخفاض|ثبات|تزايد|تناقص/.test(norm);
    const aConclusionPartielle =
      base && /نستنتج|يدل|استنتاج|يؤكد|ينفي|ومنه|اذن/.test(norm);
    const aLienCausal =
      base && /لان|بسبب|مما يؤدي|نتيجه|وبالتالي|يعود الي/.test(norm);
    criteres.push(
      { id: 'obs', label: 'استغلال معطيات الوثيقة (ملاحظة / مقارنة)', ok: aObservation },
      { id: 'concl', label: 'استنتاج جزئي أو مصادقة صريحة', ok: aConclusionPartielle },
      { id: 'lien', label: 'ربط سببي ومنطقي في التركيب', ok: aLienCausal },
    );
  } else {
    const aContenu = !estGabaritVide && motsEleve >= 5;
    const aConnecteur =
      aContenu &&
      /نلاحظ|نستنتج|يدل|لان|بسبب|يعود|مما|حيث|بينما|يتمثل|تتمثل|يتكون|تتكون|اذ|وهي|وهو/.test(
        normEleve || norm,
      );
    criteres.push(
      { id: 'reponse', label: 'صياغة إجابة واضحة ومباشرة', ok: aContenu },
      { id: 'precision', label: 'استعمال رابط علمي دقيق', ok: aConnecteur },
    );
  }

  const scoreCriteres = criteres.filter((c) => c.ok).length;
  const totalCriteres = criteres.length;

  let conseilCourt = 'ابدأ بالمسوّدة أو اضغط «أدرج قالب البوصلة» لتتدرّب على الهيكلة الصحيحة.';
  if (estGabaritVide) {
    conseilCourt = 'قالب مُدرج — استبدل النقاط (...) بإجابتك العلمية (5 كلمات على الأقل) ليبدأ الفحص.';
  } else if (propre.length > 0) {
    if (scoreCriteres === totalCriteres) {
      conseilCourt = 'بنية منهجية البوصلة متوفّرة — قارن الآن بعناصر التصحيح الرسمي لتدقيق المصطلحات.';
    } else {
      const manquant = criteres.find((c) => !c.ok);
      conseilCourt = manquant
        ? `خطوة تقرّبك من العلامة الكاملة: أضف «${manquant.label}».`
        : 'أكمل صياغة الفكرة ثم قارنها بعناصر التصحيح الرسمي.';
    }
  }

  return {
    criteres,
    scoreCriteres,
    totalCriteres,
    conseilCourt,
    estGabaritVide,
    motsEleve,
  };
}
