// محرّك «منهجية البوصلة» داخل مواضيع البكالوريا الرسمية — منطق نقي وحتمي 100%
// يربط كل تعليمة في مواضيع الباك (30 موضوعًا) بخطوات منهجية البوصلة الأربع:
//   1) فكّ التعليمة (X-Ray: الفعل الأدائي + مهمة بسيطة/مركّبة + تنبيه الفعل الحِربائي + خطّة الورقة)
//   2) استخرج الدليل والصيغ المضمونة (السند + الصيغة التي تضمن النقطة + الفخّ الممنوع)
//   3) ابنِ الجواب بقالب جاهز للتحرير + فحص منهجي فوري للمسوّدة
//   4) صحّح كأستاذ (عناصر الإجابة الرسمية خطوة بخطوة)

import { analyserConsigneBac, type AnalyseConsigneXray } from '../data/methodologie/analyseurConsigne';
import { attenduDe } from '../data/methodologie/attenduVerbes';
import { normaliserArabe } from '../data/methodologie/analyseProf';

export interface GuideBoussoleConsigne {
  verbePrincipal: string;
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
        '• استغلال الوثيقة (الشكل أ): نلاحظ أن ... وهذا يدلّ على ... ← استنتاج 1: ...',
        '• الربط والتركيب: بدمج المعطيات نجد أن ...',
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
        '• الاستنتاج: يدلّ هذا الفرق على أن ...',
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
 * يبني بطاقة «منهجية البوصلة» الكاملة لأي تعليمة بكالوريا من المواضيع الـ 30.
 */
export function preparerBoussoleConsigne(
  verbe: string,
  texteConsigne: string,
): GuideBoussoleConsigne {
  const entree = `${verbe} ${texteConsigne}`.trim();
  const analyseXray = analyserConsigneBac(entree);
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
            `أجب بدقّة على المطلوب في فعل «${verbe}».`,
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
        : ['اربط كل ملاحظة باستنتاج واضح باستعمال: «نلاحظ… يدلّ على… ومنه نستنتج…».'];

  const piegesAEviter =
    analyseXray.piegesAEviter.length > 0
      ? analyseXray.piegesAEviter
      : ficheVerbe?.checklist[2]
        ? [`انتبه عند «${verbe}»: ${ficheVerbe.checklist[2]}`]
        : ['تجنّب السرد الإنشائي العام دون أرقام أو دليل من الوثيقة.'];

  const { modele, estTexteScientifique, estSchemaOuPlan } = construireModeleRedaction(
    verbe,
    analyseXray,
  );

  return {
    verbePrincipal: analyseXray.verbesDetectes[0]?.verbe ?? verbe,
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
  };
}

/**
 * فاحص منهجية البوصلة الفوري للمسوّدة المكتوبة:
 * يعطي التلميذ إشارات حقيقية حول بنية جوابه (وليس نقطة وهمية).
 */
export function evaluerBrouillonBoussole(
  texte: string,
  guide: GuideBoussoleConsigne,
): DiagnosticBrouillon {
  const propre = texte.trim();
  const norm = normaliserArabe(propre);
  const mots = propre ? propre.split(/\s+/).filter(Boolean).length : 0;

  const criteres: CritereBrouillon[] = [];

  if (guide.estTexteScientifique) {
    const aIntroEtProbleme = propre.includes('؟') || /المشكل|كيف|ما هي/.test(norm);
    const aDeveloppement = mots >= 25;
    const aConclusion = /خاتمه|ومنه|نستنتج|خلاصه|اذن/.test(norm);
    criteres.push(
      { id: 'probleme', label: 'طرح المشكل العلمي في المقدّمة (؟)', ok: aIntroEtProbleme },
      { id: 'corps', label: 'عرض علمي مرتّب ومفصّل', ok: aDeveloppement },
      { id: 'conclusion', label: 'خاتمة تجيب عن المشكل العلمي', ok: aConclusion },
    );
  } else if (guide.estSchemaOuPlan) {
    const aFleches = /←|->|=>|ثم|يؤدي|ينتج/.test(propre);
    const aTitre = /عنوان|مخطط|رسم/.test(norm);
    criteres.push(
      { id: 'etapes', label: 'ترتيب واضح للعناصر والأسهم', ok: aFleches || mots >= 12 },
      { id: 'titre', label: 'تحديد عنوان المخطّط أو الرسم (+0.25ن)', ok: aTitre },
    );
  } else if (guide.typeTache === 'complexe') {
    const aObservation = /نلاحظ|يمثل|تمثل|يبين|تظهر|عند|في غياب|في وجود|ارتفاع|انخفاض|ثبات|تزايد|تناقص/.test(norm);
    const aConclusionPartielle = /نستنتج|يدل|استنتاج|يؤكد|ينفي|ومنه|اذن/.test(norm);
    const aLienCausal = /لان|بسبب|مما يؤدي|نتيجه|وبالتالي|يعود الي/.test(norm);
    criteres.push(
      { id: 'obs', label: 'استغلال معطيات الوثيقة (ملاحظة / مقارنة)', ok: aObservation },
      { id: 'concl', label: 'استنتاج جزئي أو مصادقة صريحة', ok: aConclusionPartielle },
      { id: 'lien', label: 'ربط سببي ومنطقي في التركيب', ok: aLienCausal },
    );
  } else {
    const aContenu = mots >= 5;
    const aConnecteur = /نلاحظ|نستنتج|يدل|لان|بسبب|يعود|مما|حيث|بينما|يتمثل/.test(norm);
    criteres.push(
      { id: 'reponse', label: 'صياغة إجابة واضحة ومباشرة', ok: aContenu },
      { id: 'precision', label: 'استعمال رابط علمي دقيق', ok: aConnecteur },
    );
  }

  const scoreCriteres = criteres.filter((c) => c.ok).length;
  const totalCriteres = criteres.length;

  let conseilCourt = 'ابدأ بالمسوّدة أو اضغط «أدرج قالب البوصلة» لتتدرّب على الهيكلة الصحيحة.';
  if (propre.length > 0) {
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
  };
}
