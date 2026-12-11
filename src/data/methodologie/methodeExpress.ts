// المنهجية السريعة (90 ثانية) — صفر دروس طويلة، 100% منعكسات باك:
// 1) 5 قوالب إجابة جاهزة (تغطّي ~95% من نقاط شبكة ONEC، <= 40 كلمة لكل قالب)
// 2) تحدّي «صحّح ورقة زميلك (90 ثانية)» من 3 بطاقات باللمس فقط، يعيد استغلال COPIES_CORRECTEUR
// 3) ربط فوري (Just-in-Time) بين أيّ فعل أدائي في موضوع الباك والقالب الموافق له

import {
  COPIES_CORRECTEUR,
  type ClauseCopie,
  type CopieCorrecteur,
  type TypeFauteCopie,
} from './laboReponse';

export type MouleBacId =
  | 'analyse'
  | 'interpretation'
  | 'complexe'
  | 'texte_scientifique'
  | 'demarche';

export interface MouleBac {
  id: MouleBacId;
  titre: string;
  sousTitre: string;
  badge: string;
  /** 3 خطوات مختصرة جدًّا يبحث عنها المصحّح */
  etapes: [string, string, string];
  /** سطر الفخّ الأحمر (0.50 ن) */
  piegeRouge: string;
  verbesCles: readonly string[];
}

export const MOULES_BAC_5: readonly MouleBac[] = [
  {
    id: 'analyse',
    titre: 'التحليل',
    sousTitre: 'تعريف الوثيقة ← تفكيك القيم ← استنتاج',
    badge: 'الوثائق',
    etapes: [
      'عرّف بالوثيقة (تغيّر المتغيّر بدلالة الشرط التجريبي).',
      'فكّك القيم والمجالات بدقّة مع ذكر الأرقام والوحدات.',
      'أنهِ بجملة استنتاج موجزة تبرز الدلالة المباشرة.',
    ],
    piegeRouge: 'لا تفسّر أبدًا داخل التحليل ولا تُسقط معلومات من الدرس.',
    verbesCles: ['حلّل', 'حلل', 'تحليل', 'قارن', 'صف', 'استخرج'],
  },
  {
    id: 'interpretation',
    titre: 'التفسير',
    sousTitre: 'الظاهرة ← السبب العلمي (يعود ذلك إلى...)',
    badge: 'الآلية',
    etapes: [
      'اذكر الظاهرة الملاحَظة باختصار شديد.',
      'اربطها بالسبب العلمي: «يعود ذلك إلى / لأنّ...».',
      'وظّف المصطلحات الوزارية الدقيقة (إنزيم، قناة، روابط...).',
    ],
    piegeRouge: 'لا تُعد قراءة المنحنى؛ التفسير يجيب عن «لماذا» لا «ماذا».',
    verbesCles: ['فسّر', 'فسر', 'تفسير', 'علّل', 'علل', 'برّر'],
  },
  {
    id: 'complexe',
    titre: 'المهمّة المركّبة (بيّن / اشرح / ناقش)',
    sousTitre: 'استغلال كلّ شكل + استنتاج جزئي ← ربط للإجابة',
    badge: 'الأكثر ورودًا',
    etapes: [
      'استغلّ كلّ شكل لوحده (تحليل/مقارنة + استنتاج جزئي).',
      'اربط الاستنتاجات الجزئية للإجابة المباشرة على التعليمة.',
      'تأكّد من عدم إهمال أيّ شكل أو جدول في السند.',
    ],
    piegeRouge: 'لا تقفز للجواب النهائي قبل استغلال كلّ شكل على حدة.',
    verbesCles: ['بيّن', 'بين', 'اشرح', 'ناقش', 'وضّح', 'وضح', 'أثبت', 'برهن', 'استدل'],
  },
  {
    id: 'texte_scientifique',
    titre: 'النصّ العلمي (ت1 · 5 ن)',
    sousTitre: 'مقدّمة + مشكل ← عرض بكلمات مفتاحية ← خاتمة',
    badge: '5 ن',
    etapes: [
      'مقدّمة تمهّد للموضوع وتنتهي بطرح المشكل العلمي (؟).',
      'عرض منظّم ومنطقي يضمّ الكلمات المفتاحية المسطّرة.',
      'خاتمة موجزة تجيب مباشرة على المشكل المطروح.',
    ],
    piegeRouge: 'لا تكتب فقرة سردية بلا مشكل علمي ولا تترك العرض بلا ترابط.',
    verbesCles: ['نص علمي', 'نصًا علميًا', 'نصا علميا', 'اكتب نص', 'لخّص'],
  },
  {
    id: 'demarche',
    titre: 'المسعى العلمي (ت3 · 8 ن)',
    sousTitre: 'فرضية وجيهة ← مصادقة بالوثائق ← تركيب',
    badge: '8 ن',
    etapes: [
      'اقترح فرضية تفسيرية وجيهة منسجمة مع معطيات الجزء 1.',
      'صادق عليها في الجزء 2 بتأكيدها أو نفيها بأدلّة الوثائق.',
      'أنجز التركيب النهائي (نصّ أو مخطّط وظيفي شامل).',
    ],
    piegeRouge: 'لا تقترح فرضية تناقض إحدى وثائق الجزء الأوّل.',
    verbesCles: ['فرضية', 'اقترح', 'صادق', 'تحقّق', 'مسعى', 'ركّب', 'خطّط', 'مخطّط'],
  },
];

export function trouverMoulePourVerbe(verbe?: string, texte?: string): MouleBac {
  const source = `${verbe ?? ''} ${texte ?? ''}`;
  // أولوية قصوى للنص العلمي والمسعى العلمي حين يردان صراحة في التعليمة
  if (/نص[ًَّا]*\s*علمي|المشكل\s*العلمي/.test(source)) {
    return MOULES_BAC_5[3];
  }
  if (/فرضي|صادق|المسعى|مخطّط|مخطط\s*تحصيلي|تركيب/.test(source)) {
    return MOULES_BAC_5[4];
  }
  if (/بيّن|بين\b|اشرح|ناقش|وضّح|وضح|أثبت|برهن|باستغلال/.test(source)) {
    return MOULES_BAC_5[2];
  }
  if (/فسّر|فسر|علّل|علل|برّر/.test(source)) {
    return MOULES_BAC_5[1];
  }
  if (/حلّل|حلل|قارن|صف\b|استخرج|حدّد/.test(source)) {
    return MOULES_BAC_5[0];
  }
  // الافتراضي في الباك عند التعليمة المركّبة المفتوحة
  return MOULES_BAC_5[2];
}

// ───────────────────────────────────────────────────────────────────────────
// تحدّي «صحّح ورقة زميلك (90 ثانية)» — 3 بطاقات سريعة باللمس فقط
// ───────────────────────────────────────────────────────────────────────────

export interface CarteCopie90s {
  id: string;
  uniteId: string;
  uniteLabel: string;
  consigne: string;
  /** إجابة تلميذ قصيرة (سطران–3 أسطر): جملة سليمة + جملة بها خلل ONEC */
  phraseSaine: string;
  phraseFautive: string;
  /** أين ضاعت 0.50 ن في هذه الإجابة؟ (3 خيارات قصيرة) */
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  /** تصحيح المصحّح الفوري في سطر واحد */
  correctionCourte: string;
  regleMemo: string;
}

const CHOIX_PAR_FAUTE: Record<TypeFauteCopie, string> = {
  paraphrase: 'حشو عامّ وإعادة سرد بلا أرقام ولا استغلال دقيق للوثيقة',
  parachutage: 'إسقاط معلومات محفوظة من الدرس خارج حدود السند والتعليمة',
  anthropomorphisme: 'تعبير غير علمي (مجاز أو صياغة عامّية) يرفضه المصحّح',
  echelle: 'استنتاج متسرّع أو تعميم خاطئ غير مثبت بنتائج التجربة',
};

const DISTRACTEURS_SUPP: readonly string[] = [
  'كتب الاستنتاج في سطر مستقلّ بعد استغلال الوثيقة',
  'استعمل القيم الرقمية والوحدات الظاهرة على المنحنى',
  'ذكر عنوان الوثيقة والشروط التجريبية قبل التحليل',
];

const TYPES_FAUTES: readonly TypeFauteCopie[] = [
  'paraphrase',
  'parachutage',
  'anthropomorphisme',
  'echelle',
];

function choisirFauteEtSaine(
  copie: CopieCorrecteur,
  decalage: number,
): { saine: ClauseCopie; fautive: ClauseCopie; typeFaute: TypeFauteCopie } {
  const saines = copie.clauses.filter((c) => !c.fautive);
  const fautives = copie.clauses.filter((c) => c.fautive && c.type);
  const saine = saines[decalage % Math.max(1, saines.length)] ?? copie.clauses[0];
  const fautive = fautives[decalage % Math.max(1, fautives.length)] ?? copie.clauses[0];
  const typeFaute: TypeFauteCopie = fautive.type ?? 'paraphrase';
  return { saine, fautive, typeFaute };
}

function construireOptions3(
  typeFaute: TypeFauteCopie,
  seed: number,
): { options: [string, string, string]; bonneIndex: 0 | 1 | 2 } {
  const bonne = CHOIX_PAR_FAUTE[typeFaute];
  const autresTypes = TYPES_FAUTES.filter((t) => t !== typeFaute);
  const dist1 = CHOIX_PAR_FAUTE[autresTypes[seed % autresTypes.length]];
  const dist2 = DISTRACTEURS_SUPP[seed % DISTRACTEURS_SUPP.length];

  const pos = (seed % 3) as 0 | 1 | 2;
  if (pos === 0) return { options: [bonne, dist1, dist2], bonneIndex: 0 };
  if (pos === 1) return { options: [dist1, bonne, dist2], bonneIndex: 1 };
  return { options: [dist1, dist2, bonne], bonneIndex: 2 };
}

/**
 * يبني جولة «صحّح ورقة زميلك (90 ثانية)» من 3 بطاقات باللمس فقط،
 * انطلاقًا من قاعدة COPIES_CORRECTEUR الحالية (صفر محتوى مكرّر).
 */
export function construireDefiCopie90s(options?: {
  uniteId?: string;
  tour?: number;
}): CarteCopie90s[] {
  const tour = Math.max(0, options?.tour ?? 0);
  const pool = [...COPIES_CORRECTEUR];
  if (pool.length === 0) return [];

  const selection: CopieCorrecteur[] = [];
  if (options?.uniteId && tour === 0) {
    const cible = pool.find((c) => c.uniteId === options.uniteId);
    if (cible) selection.push(cible);
  }

  const depart = (tour * 3) % pool.length;
  for (let i = 0; i < pool.length && selection.length < 3; i++) {
    const candidat = pool[(depart + i) % pool.length];
    if (!selection.some((s) => s.id === candidat.id)) {
      selection.push(candidat);
    }
  }

  return selection.slice(0, 3).map((copie, idx) => {
    const seed = tour * 7 + idx * 5 + copie.id.length;
    const { saine, fautive, typeFaute } = choisirFauteEtSaine(copie, tour + idx);
    const { options: opts, bonneIndex } = construireOptions3(typeFaute, seed);

    return {
      id: `${copie.id}:${fautive.id}:t${tour}`,
      uniteId: copie.uniteId,
      uniteLabel: copie.uniteLabel,
      consigne: copie.consigne,
      phraseSaine: saine.texte,
      phraseFautive: fautive.texte,
      options: opts,
      bonneIndex,
      correctionCourte: fautive.diagnostic ?? copie.leconCle,
      regleMemo: copie.leconCle,
    };
  });
}

export function compterMotsMoule(moule: MouleBac): number {
  const texte = [...moule.etapes, moule.piegeRouge].join(' ').trim();
  return texte.split(/\s+/).filter(Boolean).length;
}
