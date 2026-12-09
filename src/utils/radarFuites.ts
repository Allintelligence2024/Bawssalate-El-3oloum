// رادار تسرب النقاط (Point-Leak Radar) — منطق نقي وحتمي 100% ومحفوظ محليًّا دون إنترنت.
// يصنّف كل هفوة أو فخّ يقع فيه التلميذ داخل التطبيق ضمن 6 خانات أخطاء وزارية (ONEC)
// ليُظهر له بدقّة كم نقطة تتسرّب منه في كلّ موضوع بكالوريا، ويقوده بضغطة واحدة لإصلاح التسرب الأول في 3 دقائق.

export type BucketFuiteId =
  | 'verbes_action'
  | 'analyse_vs_interpretation'
  | 'temoin_et_chiffres'
  | 'formulation_non_scientifique'
  | 'lacunes_texte_scientifique'
  | 'temps_et_precipitation';

export interface MetaBucketFuite {
  id: BucketFuiteId;
  titre: string;
  titreCourt: string;
  description: string;
  /** متوسّط الخسارة المقدّرة على سلم /20 لكل موضوع عند تكرار هذا الخطأ */
  perteParSujetBase: number;
  /** الحدّ الأقصى للمساهمة في الخسارة المقدّرة لهذا الخطأ وحده */
  plafondPerte: number;
  /** المسار المنهجي والورشة المستهدفة لإصلاح التسرب في 3 دقائق */
  pisteCible: 'etape1' | 'etape2' | 'etape3' | 'etape4';
  vueCible: string;
  ctaReparation: string;
}

export interface EntreeFuite {
  bucketId: BucketFuiteId;
  source: string;
  detail?: string;
  dateIso: string;
}

export interface StockageRadarFuites {
  version: 1;
  /** عدد الأخطاء غير المعالجة لكل خانة */
  compteurs: Record<BucketFuiteId, number>;
  /** عدد الإنجازات/الإصلاحات لكل خانة (يخفّض تسرب النقاط تدريجيًّا عند التدريب) */
  reparations: Record<BucketFuiteId, number>;
  /** آخر 40 حادثة للمراجعة السريعة */
  historique: EntreeFuite[];
}

export interface ResumeBucketFuite {
  meta: MetaBucketFuite;
  occurrences: number;
  reparations: number;
  poidsActif: number;
  perteEstimee: number;
}

export interface DiagnosticRadarFuites {
  estDebutant: boolean;
  totalFuitesActives: number;
  perteEstimeeSur20: number;
  /** الخانتان الأكثر استنزافًا للنقاط */
  topFuites: ResumeBucketFuite[];
  /** كل الخانات الستّ مرتّبة تنازليًّا حسب الخسارة */
  toutesLesFuites: ResumeBucketFuite[];
  /** جملة الرادار المباشرة (بالعربية الواضحة) */
  messageRadar: string;
  /** الخانة الأولى المطلوب إصلاحها الآن في 3 دقائق */
  ciblePrincipale: MetaBucketFuite;
}

export const CLE_RADAR_FUITES = 'kunz_radar_fuites_v1';
export const EVENT_RADAR_FUITES_MAJ = 'kunz:radar-fuites-maj';

export const BUCKETS_FUITES_ONEC: Record<BucketFuiteId, MetaBucketFuite> = {
  verbes_action: {
    id: 'verbes_action',
    titre: 'خلط الأفعال الأدائية',
    titreCourt: 'خلط الأفعال',
    description: 'الخلط بين المهمّة البسيطة والمركّبة أو بين أفعال متقاربة (حدّد، استخرج، بيّن، صادق).',
    perteParSujetBase: 0.5,
    plafondPerte: 1.5,
    pisteCible: 'etape1',
    vueCible: 'taches',
    ctaReparation: 'أصلح خلط الأفعال الآن — 3 دقائق ←',
  },
  analyse_vs_interpretation: {
    id: 'analyse_vs_interpretation',
    titre: 'خلط التحليل والتفسير',
    titreCourt: 'التحليل ≠ التفسير',
    description: 'إقحام «لأنّ» أو «يدلّ على» داخل التحليل أو القفز للشرح قبل تفكيك الوثيقة واستنتاجها.',
    perteParSujetBase: 0.75,
    plafondPerte: 2.0,
    pisteCible: 'etape2',
    vueCible: 'briques',
    ctaReparation: 'أصلح التحليل والتفسير الآن — 3 دقائق ←',
  },
  temoin_et_chiffres: {
    id: 'temoin_et_chiffres',
    titre: 'نسيان الشاهد والأرقام',
    titreCourt: 'الشاهد والأرقام',
    description: 'وصف المنحنى أو الجدول دون ذكر القيم والوحدات أو إهمال المقارنة مع التجربة الشاهدة.',
    perteParSujetBase: 0.5,
    plafondPerte: 1.5,
    pisteCible: 'etape2',
    vueCible: 'radarDoc',
    ctaReparation: 'أصلح قراءة الشاهد والأرقام — 3 دقائق ←',
  },
  formulation_non_scientifique: {
    id: 'formulation_non_scientifique',
    titre: 'صياغة غير علمية',
    titreCourt: 'الصياغة العلمية',
    description: 'استعمال عبارات مرفوضة وزاريًا مثل «الإنزيم يموت» أو «يخرب» بدل «يفقد بنيته الفراغية».',
    perteParSujetBase: 0.5,
    plafondPerte: 1.5,
    pisteCible: 'etape3',
    vueCible: 'redactionZeroPiege',
    ctaReparation: 'أصلح الصياغة الوزارية الآن — 3 دقائق ←',
  },
  lacunes_texte_scientifique: {
    id: 'lacunes_texte_scientifique',
    titre: 'ثغرات النص العلمي',
    titreCourt: 'النص العلمي',
    description: 'نسيان طرح المشكل العلمي بصيغة استفهام أو إهمال الخاتمة أو فقدان التسلسل السببي للعرض.',
    perteParSujetBase: 0.75,
    plafondPerte: 1.75,
    pisteCible: 'etape3',
    vueCible: 'briques',
    ctaReparation: 'أصلح هيكلة النص العلمي — 3 دقائق ←',
  },
  temps_et_precipitation: {
    id: 'temps_et_precipitation',
    titre: 'تسرّع وإدارة الوقت',
    titreCourt: 'التسرّع والوقت',
    description: 'الوقوع في كلمات التعميم المطلقة (دائمًا/وحده) أو إهمال مراجعة كل مؤشّر 0.25 ن قبل التسليم.',
    perteParSujetBase: 0.5,
    plafondPerte: 1.25,
    pisteCible: 'etape4',
    vueCible: 'rayonsX',
    ctaReparation: 'درّب عين المصحّح 0.25ن — 3 دقائق ←',
  },
};

export const ORDRE_BUCKETS: BucketFuiteId[] = [
  'analyse_vs_interpretation',
  'verbes_action',
  'temoin_et_chiffres',
  'formulation_non_scientifique',
  'lacunes_texte_scientifique',
  'temps_et_precipitation',
];

export function creerStockageRadarVide(): StockageRadarFuites {
  return {
    version: 1,
    compteurs: {
      verbes_action: 0,
      analyse_vs_interpretation: 0,
      temoin_et_chiffres: 0,
      formulation_non_scientifique: 0,
      lacunes_texte_scientifique: 0,
      temps_et_precipitation: 0,
    },
    reparations: {
      verbes_action: 0,
      analyse_vs_interpretation: 0,
      temoin_et_chiffres: 0,
      formulation_non_scientifique: 0,
      lacunes_texte_scientifique: 0,
      temps_et_precipitation: 0,
    },
    historique: [],
  };
}

export function chargerRadarFuites(): StockageRadarFuites {
  if (typeof window === 'undefined') return creerStockageRadarVide();
  try {
    const brut = localStorage.getItem(CLE_RADAR_FUITES);
    if (!brut) return creerStockageRadarVide();
    const parsed = JSON.parse(brut) as Partial<StockageRadarFuites>;
    const vide = creerStockageRadarVide();
    return {
      version: 1,
      compteurs: { ...vide.compteurs, ...(parsed.compteurs ?? {}) },
      reparations: { ...vide.reparations, ...(parsed.reparations ?? {}) },
      historique: Array.isArray(parsed.historique) ? parsed.historique.slice(-40) : [],
    };
  } catch {
    return creerStockageRadarVide();
  }
}

export function sauvegarderRadarFuites(store: StockageRadarFuites): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CLE_RADAR_FUITES, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(EVENT_RADAR_FUITES_MAJ));
  } catch {
    // تجاهل أخطاء الحصة بصمت
  }
}

/** دالة نقية لإضافة تسرب في سجل الرادار (قابلة للاختبار مباشرة دون localStorage). */
export function ajouterFuiteDansStore(
  store: StockageRadarFuites,
  bucketId: BucketFuiteId,
  source: string,
  detail?: string,
  dateIso = new Date().toISOString(),
): StockageRadarFuites {
  return {
    version: 1,
    compteurs: {
      ...store.compteurs,
      [bucketId]: (store.compteurs[bucketId] ?? 0) + 1,
    },
    reparations: { ...store.reparations },
    historique: [
      ...store.historique,
      { bucketId, source, ...(detail ? { detail } : {}), dateIso },
    ].slice(-40),
  };
}

/** دالة نقية لتسجيل إصلاح ناجح يقلّل تسرب النقاط في الخانة المستهدفة. */
export function ajouterReparationDansStore(
  store: StockageRadarFuites,
  bucketId: BucketFuiteId,
): StockageRadarFuites {
  return {
    version: 1,
    compteurs: { ...store.compteurs },
    reparations: {
      ...store.reparations,
      [bucketId]: (store.reparations[bucketId] ?? 0) + 1,
    },
    historique: store.historique,
  };
}

/** تسجيل تسرب جديد وحفظه فورًا في localStorage. */
export function enregistrerFuite(
  bucketId: BucketFuiteId,
  source: string,
  detail?: string,
): StockageRadarFuites {
  const courant = chargerRadarFuites();
  const suivant = ajouterFuiteDansStore(courant, bucketId, source, detail);
  sauvegarderRadarFuites(suivant);
  return suivant;
}

/** تسجيل نجاح في ورشة إصلاح لتخفيض وزن التسرب حيًّا. */
export function enregistrerReparationFuite(bucketId: BucketFuiteId): StockageRadarFuites {
  const courant = chargerRadarFuites();
  const suivant = ajouterReparationDansStore(courant, bucketId);
  sauvegarderRadarFuites(suivant);
  return suivant;
}

/** يصنّف أيّ تعليمة أو خطأ نصّي في إحدى الخانات الستّ الوزارية. */
export function classerErreurEnBucket(contexte: string, texte = ''): BucketFuiteId {
  const full = `${contexte} ${texte}`;
  if (/نص علمي|مقدمة|خاتمة|مشكل علمي|المشكل/.test(full)) {
    return 'lacunes_texte_scientifique';
  }
  if (/حلل|تحليل|تفسير|فسر|يدل على|لأن|الاستنتاج/.test(full)) {
    return 'analyse_vs_interpretation';
  }
  if (/شاهد|أرقام|وحدة|منحنى|جدول|أعمدة|تجربة شاهدة/.test(full)) {
    return 'temoin_et_chiffres';
  }
  if (/يموت|يتخرب|يخدم|صياغة|مصطلح|بنية فراغية|معقد/.test(full)) {
    return 'formulation_non_scientifique';
  }
  if (/صادق|قارن|استخرج|حدد|سم|فعل|تعليمة|مهمة/.test(full)) {
    return 'verbes_action';
  }
  return 'temps_et_precipitation';
}

/** يحسب التقرير الكامل لرادار تسرب النقاط: الخسارة المقدّرة على 20، أهم سببين، ورسالة الإصلاح. */
export function calculerRadarFuites(store: StockageRadarFuites): DiagnosticRadarFuites {
  const resumes: ResumeBucketFuite[] = ORDRE_BUCKETS.map((id) => {
    const meta = BUCKETS_FUITES_ONEC[id];
    const occurrences = Math.max(0, store.compteurs[id] ?? 0);
    const reparations = Math.max(0, store.reparations[id] ?? 0);
    // كل إصلاحين متقنين يخفّضان أثر خطأ واحد (دون محو السجلّ فجأة)
    const poidsActif = Math.max(0, occurrences - Math.floor(reparations / 2));
    const perteBrute =
      poidsActif === 0
        ? 0
        : Math.min(
            meta.plafondPerte,
            meta.perteParSujetBase + (poidsActif - 1) * 0.25,
          );
    const perteEstimee = Math.round(perteBrute * 4) / 4; // تقريب لأقرب 0.25 ن
    return {
      meta,
      occurrences,
      reparations,
      poidsActif,
      perteEstimee,
    };
  });

  const tries = [...resumes].sort((a, b) => {
    if (b.perteEstimee !== a.perteEstimee) return b.perteEstimee - a.perteEstimee;
    return b.occurrences - a.occurrences;
  });

  const actives = tries.filter((r) => r.poidsActif > 0);
  const totalFuitesActives = actives.reduce((acc, r) => acc + r.poidsActif, 0);
  const perteTotaleBrute = actives.reduce((acc, r) => acc + r.perteEstimee, 0);
  const perteEstimeeSur20 = Math.min(6, Math.round(perteTotaleBrute * 4) / 4);

  if (actives.length === 0) {
    return {
      estDebutant: true,
      totalFuitesActives: 0,
      perteEstimeeSur20: 0,
      topFuites: [],
      toutesLesFuites: tries,
      messageRadar:
        'رادارك جاهز: ابدأ جلسة 3 دقائق أو ركّب لبنات جواب باك لنكشف بدقّة أين تتسرّب نقاطك على الورقة.',
      ciblePrincipale: BUCKETS_FUITES_ONEC.analyse_vs_interpretation,
    };
  }

  const topFuites = actives.slice(0, 2);
  const perteStr = perteEstimeeSur20.toFixed(2);
  const messageRadar =
    topFuites.length >= 2
      ? `أنت تخسر تقريبًا ${perteStr} ن في كل موضوع بسبب «${topFuites[0].meta.titre}» و «${topFuites[1].meta.titre}».`
      : `أنت تخسر تقريبًا ${perteStr} ن في كل موضوع بسبب «${topFuites[0].meta.titre}».`;

  return {
    estDebutant: false,
    totalFuitesActives,
    perteEstimeeSur20,
    topFuites,
    toutesLesFuites: tries,
    messageRadar,
    ciblePrincipale: topFuites[0].meta,
  };
}
