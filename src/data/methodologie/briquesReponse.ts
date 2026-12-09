// الحزام 2 (Belt 2) — تركيب لبنات جواب البكالوريا باللمس (بلا كتابة طويلة على الهاتف!)
// التلميذ ينقر 4–5 لبنات صياغة وزارية بالترتيب الصحيح وسط 2–3 لبنات فخّ مخادعة
// ليبني فقرة 20/20 في 45 ثانية تغطّي المهارات الأربع الكبرى: حلّل · فسّر · صادق · نص علمي.

import type { BucketFuiteId } from '../../utils/radarFuites';

export type CompetenceBrique = 'حلّل' | 'فسّر' | 'صادق' | 'نص علمي';

export interface BriquePhraseBac {
  id: string;
  /** وسم البنية الوظيفية عند النجاح أو العرض (مثل: تعريف الوثيقة، تفكيك بالأرقام، الاستنتاج) */
  role: string;
  texte: string;
  estPiege?: boolean;
  raisonPiege?: string;
  bucketFuite?: BucketFuiteId;
}

export interface DefiBriquesReponse {
  id: string;
  competence: CompetenceBrique;
  uniteLabel: string;
  sourceBac: string;
  consigne: string;
  contexteCourt: string;
  dureeCibleSec: number;
  /** كل اللبنات المعروضة (صحيحة + فخاخ مخادعة، مرتّبة عشوائيًا بثبات حتمي) */
  briques: BriquePhraseBac[];
  /** الترتيب الوزاري الصحيح لمعرّفات اللبنات الصحيحة */
  ordreExact: string[];
  astuceDarja: string;
  reglePapier: string;
}

export interface ResultatValidationBriques {
  valide: boolean;
  nbJustesBienPlacees: number;
  totalAttendu: number;
  piegesChoisis: BriquePhraseBac[];
  ordreInverse: boolean;
  noteSur20: number;
  message: string;
  bucketsTouches: BucketFuiteId[];
}

export const CLE_BRIQUES_V2 = 'boussole_briques_v2_reussis';

export const DEFIS_BRIQUES_REPONSE: DefiBriquesReponse[] = [
  {
    id: 'brq-analyser-enzyme-temp',
    competence: 'حلّل',
    uniteLabel: 'الوحدة 3 · النشاط الإنزيمي',
    sourceBac: 'بكالوريا علوم تجريبية · منحنى درجة الحرارة',
    consigne: 'حلّل منحنى تغيّرات سرعة التفاعل الإنزيمي بدلالة درجة الحرارة (من 0°C إلى 70°C).',
    contexteCourt: 'الشاهد عند 37°C يسجّل سرعة أعظمية 100%، ثمّ تهبط السرعة لتنعدم عند 65°C.',
    dureeCibleSec: 45,
    ordreExact: ['b1', 'b2', 'b3', 'b4'],
    briques: [
      {
        id: 'b2',
        role: 'تفكيك المجال 1 بالأرقام',
        texte: 'من 0°C إلى 37°C: تتزايد سرعة التفاعل الإنزيمي تدريجيًا لتبلغ قيمة أعظمية (100%) عند 37°C.',
      },
      {
        id: 'p1',
        role: 'فخّ تفسير داخل التحليل',
        texte: 'لأنّ الحرارة العالية تخرب الإنزيم ويموت فلا يستطيع العمل مرّة أخرى.',
        estPiege: true,
        raisonPiege: 'فخّ مزدوج! «لأنّ» تدخلك في التفسير داخل التحليل، وعبارة «يموت» مرفوضة وزاريًا.',
        bucketFuite: 'analyse_vs_interpretation',
      },
      {
        id: 'b1',
        role: 'تعريف الوثيقة',
        texte: 'يمثّل المنحنى تغيّرات سرعة التفاعل الإنزيمي (%) بدلالة درجة حرارة الوسط (°C)، حيث نلاحظ:',
      },
      {
        id: 'b4',
        role: 'الاستنتاج الجزئي',
        texte: 'الاستنتاج: يتأثّر النشاط الإنزيمي بدرجة حرارة الوسط، ويكون أعظميًا عند درجة حرارة مثلى (37°C).',
      },
      {
        id: 'p2',
        role: 'فخّ «يدلّ على»',
        texte: 'وهذا يدلّ على أنّ الإنزيم ضعيف جدًا ولا يعمل إلا نادرًا.',
        estPiege: true,
        raisonPiege: 'ممنوع استعمال «يدلّ على» داخل التحليل الوصفي، والصياغة غير علمية.',
        bucketFuite: 'formulation_non_scientifique',
      },
      {
        id: 'b3',
        role: 'تفكيك المجال 2 بالأرقام',
        texte: 'فوق 37°C إلى 65°C: تتناقص سرعة التفاعل الإنزيمي بسرعة حتى تنعدم (0%) عند 65°C.',
      },
    ],
    astuceDarja: 'في «حلّل»: عرّف الوثيقة ← قسّم المجالات بالأرقام والوحدات ← خرج الاستنتاج. إياك تحطّ «لأنّ» أو «يدلّ على»!',
    reglePapier: 'قاعدة التحليل الرباعي: تقديم الوثيقة + قراءة مجالية مرقّمة + استنتاج مستقلّ بلا تفسير.',
  },
  {
    id: 'brq-interpreter-sarin',
    competence: 'فسّر',
    uniteLabel: 'الوحدة 5 · الاتصال العصبي',
    sourceBac: 'نموذج بكالوريا · غاز السارين واللوحة المحركة',
    consigne: 'فسّر سبب استمرار التشنّجات العضلية عند التعرّض لغاز السارين (مثبّط لإنزيم AChE).',
    contexteCourt: 'الوثيقة تُظهر تثبّت السارين في الموقع الفعّال لإنزيم الأستيل كولين إستيراز (AChE).',
    dureeCibleSec: 45,
    ordreExact: ['f1', 'f2', 'f3', 'f4'],
    briques: [
      {
        id: 'f3',
        role: 'النتيجة الغشائية',
        texte: 'فيستمرّ تثبّت الـ ACh على مستقبلاته القنوية بعد المشبكية وتبقى قنوات Na⁺ مفتوحة بتدفّق مستمرّ.',
      },
      {
        id: 'p1',
        role: 'فخّ وصف بلا آلية',
        texte: 'نلاحظ في الوثيقة أنّ العضلة متشنّجة جدًا عند وجود غاز السارين مقارنة بالشاهد.',
        estPiege: true,
        raisonPiege: 'هذا مجرّد وصف ملاحظة! في «فسّر» يجب ذكر الآلية الجزيئية السببية خطوة بخطوة.',
        bucketFuite: 'analyse_vs_interpretation',
      },
      {
        id: 'f1',
        role: 'السبب الجزيئي الأوّل',
        texte: 'يرجع استمرار التشنّجات إلى تثبّت غاز السارين على الموقع الفعّال لإنزيم AChE وتثبيط نشاطه.',
      },
      {
        id: 'f4',
        role: 'الأثر العضلي النهائي',
        texte: 'ممّا يؤدّي إلى تواتر مستمرّ لكمونات عمل بعد مشبكية وتقلّص دائم للعضلة (تشنّج).',
      },
      {
        id: 'p2',
        role: 'فخّ خلط الآلية',
        texte: 'لأنّ غاز السارين يغلق قنوات الكالسيوم Ca²⁺ ويمنع إفراز المبلّغ الكيميائي في الشق المشبكي.',
        estPiege: true,
        raisonPiege: 'منع إفراز ACh يسبّب ارتخاءً وشللًا (مثل البوتوكس)، وليس تشنّجًا مستمرًا!',
        bucketFuite: 'formulation_non_scientifique',
      },
      {
        id: 'f2',
        role: 'الرابط السببي المباشر',
        texte: 'وبالتالي لا يتمّ تفكيك المبلّغ الكيميائي الأستيل كولين (ACh) في الشق المشبكي.',
      },
    ],
    astuceDarja: 'في «فسّر»: امشِ مثل سلسلة الدومينو (تثبيط AChE ← بقاء ACh ← فتح مستمر لـ Na⁺ ← تواتر كمونات عمل ← تشنّج).',
    reglePapier: 'اربط كلّ خطوة بأداة سببية دقيقة: «يرجع إلى… وبالتالي… فيستمرّ… ممّا يؤدّي إلى…».',
  },
  {
    id: 'brq-valider-rifampicine',
    competence: 'صادق',
    uniteLabel: 'الوحدة 1 · تركيب البروتين',
    sourceBac: 'بكالوريا 2019 · المضاد الحيوي الريفامبيسين',
    consigne: 'باستغلالك لمعطيات الشكلين (أ) و(ب)، صادق على الفرضية القائلة إنّ الريفامبيسين يثبّط الاستنساخ.',
    contexteCourt: 'الشكل (أ): انخفاض دمج اليوريدين المشع بنسبة 92%. الشكل (ب): تثبّت الدواء على ARN بوليميراز.',
    dureeCibleSec: 50,
    ordreExact: ['v1', 'v2', 'v3', 'v4'],
    briques: [
      {
        id: 'v2',
        role: 'استغلال الشكل (ب)',
        texte: 'من الشكل (ب): يتثبّت الريفامبيسين نوعيًا على إنزيم ARN بوليميراز البكتيري فيمنع استطالة سلسلة ARNm.',
      },
      {
        id: 'p1',
        role: 'فخّ القفز للمصادقة مباشرة',
        texte: 'نعم، الفرضية الأولى صحيحة 100% لأنّ الريفامبيسين دواء معروف يوقف الاستنساخ.',
        estPiege: true,
        raisonPiege: 'المصادقة المباشرة من الحفظ دون استغلال الشكلين تُفقدك 75% من علامة المهمّة المركّبة!',
        bucketFuite: 'verbes_action',
      },
      {
        id: 'v1',
        role: 'استغلال الشكل (أ) بالأرقام',
        texte: 'من الشكل (أ): في وجود الريفامبيسين ينخفض دمج اليوريدين المشع بنسبة 92% مقارنة بالشاهد ← استنتاج 1: يثبّط تركيب ARNm.',
      },
      {
        id: 'v4',
        role: 'حكم المصادقة الصريح',
        texte: 'ومنه نُصادق على صحّة الفرضية القائلة إنّ الريفامبيسين يثبّط مرحلة الاستنساخ.',
      },
      {
        id: 'p2',
        role: 'فخّ نسيان الشاهد والوحدة',
        texte: 'نلاحظ في الوثيقة نقصًا كبيرًا في الإشعاع بدون الحاجة لذكر النسب المئوية أو الشاهد.',
        estPiege: true,
        raisonPiege: 'إهمال القيم المرقّمة (92%) والمقارنة مع الشاهد يضيّع مؤشّر 0.50ن في سلم التصحيح.',
        bucketFuite: 'temoin_et_chiffres',
      },
      {
        id: 'v3',
        role: 'الربط والتركيب',
        texte: 'التركيب: تثبّت الدواء على ARN بوليميراز يعيق بلمرة النيكليوتيدات الريبية فيتوقّف تركيب ARNm وتنعدم الترجمة.',
      },
    ],
    astuceDarja: 'في «صادق» (مهمّة مركّبة!): استغلّ الشكل أ ← استغلّ الشكل ب ← ركّب ← اختم بجملة «ومنه نُصادق على صحّة الفرضية».',
    reglePapier: 'لا تكتب «الفرضية صحيحة» في السطر الأول أبدًا؛ دعها الخاتمة المنطقية بعد استغلال كلّ الأشكال.',
  },
  {
    id: 'brq-texte-structure-fonction',
    competence: 'نص علمي',
    uniteLabel: 'الوحدة 2 · العلاقة بين البنية والوظيفة',
    sourceBac: 'التمرين الأول (5 نقاط) · البنية الفراغية والتخصّص',
    consigne: 'اكتب نصًّا علميًا تبيّن فيه كيف تكتسب البروتينات بنية فراغية محدّدة تضمن تخصّصها الوظيفي.',
    contexteCourt: 'يجب احترام الهيكلة الثلاثية: مقدّمة + مشكل علمي (؟) ← عرض منظّم سببيًا ← خاتمة حوصلية.',
    dureeCibleSec: 50,
    ordreExact: ['t1', 't2', 't3', 't4', 't5'],
    briques: [
      {
        id: 't2',
        role: 'طرح المشكل العلمي (؟)',
        texte: 'فكيف تكتسب السلسلة الببتيدية بنيتها الفراغية المحدّدة؟ وكيف تضمن هذه البنية التخصّص الوظيفي للبروتين؟',
      },
      {
        id: 'p1',
        role: 'فخّ نسيان الاستفهام في المقدّمة',
        texte: 'في هذا النصّ سنتحدّث اليوم عن البروتينات المهمّة جدًا في جسم الإنسان بكلّ اختصار.',
        estPiege: true,
        raisonPiege: 'مقدّمة إنشائية خالية من المشكل العلمي (؟) تُسقط علامة المقدّمة (0.50ن إلى 0.75ن).',
        bucketFuite: 'lacunes_texte_scientifique',
      },
      {
        id: 't1',
        role: 'تمهيد المقدّمة',
        texte: 'تؤدّي البروتينات وظائف حيوية متنوّعة ونوعية في العضوية، وترتبط كلّ وظيفة ببنية فراغية دقيقة.',
      },
      {
        id: 't4',
        role: 'العرض · استقرار البنية والوظيفة',
        texte: 'تسمح هذه الروابط بانطواء السلسلة في بنية فراغية مستقرّة تُكسب البروتين موقعًا وظيفيًا يتكامل بنيويًا مع هدفه.',
      },
      {
        id: 't3',
        role: 'العرض · المورّثة والروابط',
        texte: 'تحدّد المورّثة عدد ونوع وترتيب الأحماض الأمينية، فتنـشأ بين جذورها روابط كيميائية (شاردية، هيدروجينية، جسور ثنائية الكبريت، كارهة للماء).',
      },
      {
        id: 'p2',
        role: 'فخّ حشو خارج الموضوع',
        texte: 'وتجدر الإشارة إلى أنّ الانقسام المنصّف والتركيب الضوئي يحدثان في الصانعة الخضراء ليلًا ونهارًا.',
        estPiege: true,
        raisonPiege: 'حشو خارج الموضوع يُفقدك علامة الانسجام والربط المنطقي في النصّ العلمي.',
        bucketFuite: 'lacunes_texte_scientifique',
      },
      {
        id: 't5',
        role: 'الخاتمة الحوصلية',
        texte: 'ومنه نستنتج أنّ التخصّص الوظيفي للبروتين مرهون ببنيته الفراغية المحدّدة وراثيًا، وأيّ تغيّر فيها يُفقده وظيفته.',
      },
    ],
    astuceDarja: 'النصّ العلمي بـ 5 نقاط مضمونة إذا مشيت بالترتيب: تمهيد ← مشكل بـ (؟) ← عرض متسلسل بالمصطلحات ← خاتمة تجيب عن المشكل.',
    reglePapier: 'احفظ هيكل الـ 5 نقاط: [مقدّمة + مشكل (؟)] + [عرض منظّم بالروابط] + [خاتمة مختصرة ومباشرة].',
  },
];

export function chargerBriquesV2Reussis(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const brut = localStorage.getItem(CLE_BRIQUES_V2);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function sauvegarderBriquesV2Reussis(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CLE_BRIQUES_V2, JSON.stringify(ids));
  } catch {
    // تجاهل
  }
}

/** تتحقّق من ترتيب اللبنات المختارة وتكتشف لبنات الفخّ وخلل الترتيب بدقّة حتمية. */
export function validerAssemblageBriques(
  defi: DefiBriquesReponse,
  idsChoisis: string[],
): ResultatValidationBriques {
  const mapBriques = new Map(defi.briques.map((b) => [b.id, b]));
  const piegesChoisis: BriquePhraseBac[] = [];
  const propresChoisis: string[] = [];
  const bucketsSet = new Set<BucketFuiteId>();

  for (const id of idsChoisis) {
    const b = mapBriques.get(id);
    if (!b) continue;
    if (b.estPiege) {
      piegesChoisis.push(b);
      if (b.bucketFuite) bucketsSet.add(b.bucketFuite);
    } else {
      propresChoisis.push(id);
    }
  }

  let nbJustesBienPlacees = 0;
  for (let i = 0; i < defi.ordreExact.length; i++) {
    if (propresChoisis[i] === defi.ordreExact[i]) {
      nbJustesBienPlacees += 1;
    }
  }

  const totalAttendu = defi.ordreExact.length;
  const tousPresents =
    propresChoisis.length === totalAttendu &&
    defi.ordreExact.every((id) => propresChoisis.includes(id));
  const ordreInverse = tousPresents && nbJustesBienPlacees < totalAttendu;

  if (ordreInverse) {
    bucketsSet.add(
      defi.competence === 'نص علمي' ? 'lacunes_texte_scientifique' : 'analyse_vs_interpretation',
    );
  }

  const valide =
    piegesChoisis.length === 0 &&
    propresChoisis.length === totalAttendu &&
    nbJustesBienPlacees === totalAttendu;

  // حساب تقديري محفّز على 20 (بدون إقصاء)
  const ratioJustes = totalAttendu > 0 ? nbJustesBienPlacees / totalAttendu : 0;
  const penalitePieges = piegesChoisis.length * 4;
  const noteBrute = Math.max(4, Math.min(20, Math.round((ratioJustes * 20 - penalitePieges) * 2) / 2));
  const noteSur20 = valide ? 20 : noteBrute;

  let message = '';
  if (valide) {
    message = 'فقرة 20/20 وزارية! ركّبتَ كلّ اللبنات بالترتيب المنهجي وتجنّبتَ كلّ الفخاخ.';
  } else if (piegesChoisis.length > 0) {
    message = `انتبه: تسلّلت ${piegesChoisis.length} لبنة فخّ داخل فقرتك — احذف اللبنات الملوّنة بالأحمر وأعد الفحص.`;
  } else if (propresChoisis.length < totalAttendu) {
    message = `تحتاج ${totalAttendu - propresChoisis.length} لبنة علمية إضافية لإكمال بنية «${defi.competence}».`;
  } else {
    message = 'اللبنات العلمية كلها صحيحة، لكن الترتيب المنهجي معكوس — ابدأ بتقديم الوثيقة/السبب ثم تدرّج نحو الاستنتاج.';
  }

  return {
    valide,
    nbJustesBienPlacees,
    totalAttendu,
    piegesChoisis,
    ordreInverse,
    noteSur20,
    message,
    bucketsTouches: Array.from(bucketsSet),
  };
}
