// سجلّ أصول شاشة التقدّم «مستواي» (رحلة المستكشف نحو 20/20) — صفر SVG، صور PNG مضغوطة
// مع دعم تلقائي لفيديوهات الحلقات الصامتة (.webm / .mp4) فور إضافتها داخل public/assets/progress/ranks/.

export type RankId =
  | 'rank-1-debutant'
  | 'rank-2-explorateur'
  | 'rank-3-analyste'
  | 'rank-4-expert'
  | 'rank-5-champion';

export interface MetaRangExplorateur {
  id: RankId;
  numero: 1 | 2 | 3 | 4 | 5;
  nomAr: string;
  /** وصف البوصلة المتطوّرة الموافق للرتبة */
  compassLabelAr: string;
  /** عتبة النشاطات المنجزة للوصول إلى الرتبة (مكاسب صغيرة قابلة للتحقيق الليلة) */
  seuilActivites: number;
  /** عتبة XP البديلة (إن تجاوز التلميذ العتبة عبر الدروس/الجسور) */
  seuilXp: number;
  image: string;
  alt: string;
}

export const RANGS_EXPLORATEUR: MetaRangExplorateur[] = [
  {
    id: 'rank-1-debutant',
    numero: 1,
    nomAr: 'مبتدئ',
    compassLabelAr: 'البوصلة الحديدية',
    seuilActivites: 0,
    seuilXp: 0,
    image: '/assets/progress/ranks/rank-1-debutant.webp',
    alt: 'البوصلة الحديدية العلمية — رتبة مبتدئ',
  },
  {
    id: 'rank-2-explorateur',
    numero: 2,
    nomAr: 'مكتشف',
    compassLabelAr: 'البوصلة الفضية',
    seuilActivites: 5,
    seuilXp: 150,
    image: '/assets/progress/ranks/rank-2-explorateur.webp',
    alt: 'البوصلة الفضية المتوهّجة بزمرد خفيف — رتبة مكتشف',
  },
  {
    id: 'rank-3-analyste',
    numero: 3,
    nomAr: 'محلّل',
    compassLabelAr: 'بوصلة المحلّل',
    seuilActivites: 15,
    seuilXp: 600,
    image: '/assets/progress/ranks/rank-3-analyste.webp',
    alt: 'بوصلة المحلّل بنقوش ADN وقرص قياس علمي — رتبة محلّل',
  },
  {
    id: 'rank-4-expert',
    numero: 4,
    nomAr: 'خبير',
    compassLabelAr: 'بوصلة الخبير',
    seuilActivites: 35,
    seuilXp: 1800,
    image: '/assets/progress/ranks/rank-4-expert.webp',
    alt: 'بوصلة الخبير البرونزية بقلب زمردي مشعّ — رتبة خبير',
  },
  {
    id: 'rank-5-champion',
    numero: 5,
    nomAr: 'بطل 20/20',
    compassLabelAr: 'البوصلة الذهبية 20/20',
    seuilActivites: 70,
    seuilXp: 4000,
    image: '/assets/progress/ranks/rank-5-champion.webp',
    alt: 'البوصلة الذهبية الحلقية بقلب حلزون ADN المضيء — رتبة بطل 20/20',
  },
];

export const ICONES_PROGRES = {
  compass: '/assets/progress/icons/icon-compass.webp',
  flame: '/assets/progress/icons/icon-flame.webp',
  shield: '/assets/progress/icons/icon-shield.webp',
  trophy: '/assets/progress/icons/icon-trophy.webp',
} as const;

export const BANNIERES_DOMAINES: Record<string, { image: string; alt: string }> = {
  d1: {
    image: '/assets/progress/domains/domain-1-proteines.webp',
    alt: 'رسم علمي مضيء لبنية البروتينات وADN',
  },
  d2: {
    image: '/assets/progress/domains/domain-2-energie.webp',
    alt: 'رسم علمي مضيء للصانعة الخضراء وتدفّق طاقة ATP',
  },
  d3: {
    image: '/assets/progress/domains/domain-3-tectonique.webp',
    alt: 'رسم علمي مضيء للصفائح التكتونية وتيّارات الحمل في الرداء',
  },
};

export interface EtatProgressionRang {
  rangActuel: MetaRangExplorateur;
  rangSuivant: MetaRangExplorateur | null;
  /** نسبة التقدّم السلسة نحو الرتبة القادمة (0–100) */
  pctVersSuivant: number;
  /** عدد الأنشطة المتبقّية لفتح الرتبة التالية (0 عند أعلى رتبة) */
  activitesRestantes: number;
  /** جملة الهدف المصغّر القابل للتحقيق الليلة */
  objectifCourt: string;
}

/**
 * يحسب رتبة المستكشف الحالية وهدفه المصغّر القادم (بدل نسبة 0% محبطة).
 * يتقدّم التلميذ بالأنشطة المنجزة (تمارين، فخاخ، ورشات، امتحانات) أو بـ XP أيهما أعلى.
 */
export function calculerProgressionRang(
  activitesTotal: number,
  xp: number,
): EtatProgressionRang {
  const act = Math.max(0, Math.floor(activitesTotal));
  const pts = Math.max(0, Math.floor(xp));

  let idx = 0;
  for (let i = 0; i < RANGS_EXPLORATEUR.length; i++) {
    const r = RANGS_EXPLORATEUR[i];
    if (act >= r.seuilActivites || pts >= r.seuilXp) {
      idx = i;
    }
  }

  const rangActuel = RANGS_EXPLORATEUR[idx];
  const rangSuivant = RANGS_EXPLORATEUR[idx + 1] ?? null;

  if (!rangSuivant) {
    return {
      rangActuel,
      rangSuivant: null,
      pctVersSuivant: 100,
      activitesRestantes: 0,
      objectifCourt: 'بلغت القمّة — حافظ على زخمك نحو 20/20 في الباك',
    };
  }

  const plageAct = Math.max(1, rangSuivant.seuilActivites - rangActuel.seuilActivites);
  const ratioAct = Math.min(1, Math.max(0, (act - rangActuel.seuilActivites) / plageAct));
  const plageXp = Math.max(1, rangSuivant.seuilXp - rangActuel.seuilXp);
  const ratioXp = Math.min(1, Math.max(0, (pts - rangActuel.seuilXp) / plageXp));

  const pctBrut = Math.round(Math.max(ratioAct, ratioXp) * 100);
  // نبضة بصرية دنيا (8%) حتى يرى التلميذ أنّ الرحلة انطلقت بالفعل
  const pctVersSuivant = Math.min(99, Math.max(act > 0 || pts > 0 ? 14 : 8, pctBrut));
  const activitesRestantes = Math.max(1, rangSuivant.seuilActivites - act);

  const labelUnite =
    activitesRestantes === 1
      ? 'نشاط واحد'
      : activitesRestantes === 2
        ? 'نشاطان'
        : activitesRestantes <= 10
          ? `${activitesRestantes} أنشطة`
          : `${activitesRestantes} نشاطًا`;

  return {
    rangActuel,
    rangSuivant,
    pctVersSuivant,
    activitesRestantes,
    objectifCourt: `باقي ${labelUnite} للوصول إلى رتبة «${rangSuivant.nomAr}»`,
  };
}

/**
 * يعيد مصادر الفيديو الصامت المتوفّرة فعليًا لرتبة معيّنة (من البناء التلقائي لـ Vite)
 * حتى لا تُرسل أي طلبات 404 قبل إضافة الفيديوهات، وتعمل تلقائيًا فور وضعها في public/assets/progress/ranks/.
 */
export function sourcesVideoRang(id: RankId): { mp4?: string; webm?: string } | null {
  const reg =
    typeof __PROGRESS_RANK_VIDEOS__ !== 'undefined' && __PROGRESS_RANK_VIDEOS__
      ? __PROGRESS_RANK_VIDEOS__
      : {};
  const entry = reg[id];
  if (!entry || (!entry.mp4 && !entry.webm)) return null;
  return entry;
}

/** يقرأ وضع توفير البيانات 4G لحماية باقة التلميذ وإيقاف تشغيل الفيديو تلقائيًا. */
export function estModeEconomieData(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem('kunz_data_saver_4g') === '1';
  } catch {
    return false;
  }
}
