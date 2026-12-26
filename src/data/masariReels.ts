// src/data/masariReels.ts — المنطق الخالص والهوية البصرية لخريطة «مساري» التفاعلية (Reels S-Curve)
// خالٍ تماماً من React أو DOM ليكون قابلاً للاختبار الكامل عبر node:test.

import { UNITE_PAR_ID, cleItem, type ItemChemin } from './programme';
import { QCM_LECONS } from './qcmLecons';
import { itemFait } from '../utils/moteur';
import type { Etat } from '../types';

export type NodeKind = 'dna' | 'leaf' | 'earth';
export type NodeVisualState = 'dead' | 'alive' | 'golden';
export type AwakeClass =
  | 'awake-0'
  | 'awake-1'
  | 'awake-2'
  | 'awake-3'
  | 'awake-4'
  | 'awake-5'
  | 'awake-golden';

export interface MasariDomaineMeta {
  id: 'd1' | 'd2' | 'd3';
  court: string;
  sousTitre: string;
  nodeKind: NodeKind;
  accent: string;
  vineColor: string;
  glowRgba: string;
}

export interface MasariUniteMeta {
  id: string;
  bannerBg: string;
  bannerLip: string;
  artSvgId: 'u1' | 'u2' | 'u3' | 'u4' | 'u5' | 'u6' | 'u7' | 'u8' | 'u9' | 'u10' | 'u11';
  artAlt: string;
}

export interface PointSCurve {
  xPct: number;
  yPct: number;
  xSvg: number;
  ySvg: number;
}

export interface BloomAnchor {
  x: number;
  y: number;
  delayMs: number;
}

export interface GeometrieSCurve {
  viewBoxW: number;
  viewBoxH: number;
  stageHeightPx: number;
  points: PointSCurve[];
  pathD: string;
  blooms: BloomAnchor[];
}

export interface QuizOr {
  question: string;
  options: string[];
  correctIndex: number;
  explication: string;
}

export interface StatutNoeudMasari {
  cle: string;
  state: NodeVisualState;
  enCours: boolean;
  estFocal: boolean;
  estJalon: boolean;
}

/** التناسق اللوني للمجالات الـ 3 مع نظام التصميم الأساسي (صنوبر #225342 · ورقة #4e9c2e · عسل #b07d22). */
export const MASARI_DOMAINES: Record<'d1' | 'd2' | 'd3', MasariDomaineMeta> = {
  d1: {
    id: 'd1',
    court: 'البروتينات',
    sousTitre: '5 وحدات',
    nodeKind: 'dna',
    accent: '#225342',
    vineColor: '#2d7a5e',
    glowRgba: 'rgba(34, 83, 66, 0.13)',
  },
  d2: {
    id: 'd2',
    court: 'الطاقة',
    sousTitre: '3 وحدات',
    nodeKind: 'leaf',
    accent: '#4e9c2e',
    vineColor: '#4e9c2e',
    glowRgba: 'rgba(78, 156, 46, 0.14)',
  },
  d3: {
    id: 'd3',
    court: 'التكتونية',
    sousTitre: '3 وحدات',
    nodeKind: 'earth',
    accent: '#236b84',
    vineColor: '#287a96',
    glowRgba: 'rgba(35, 107, 132, 0.14)',
  },
};

/** الهوية البصرية لكل وحدة من الوحدات الإحدى عشرة. */
export const MASARI_UNITES: Record<string, MasariUniteMeta> = {
  u1: {
    id: 'u1',
    bannerBg: 'linear-gradient(135deg, #225342 0%, #16352a 100%)',
    bannerLip: '#0e241c',
    artSvgId: 'u1',
    artAlt: 'تمثيل علمي لجزيئي ADN و ARNm أثناء الاستنساخ',
  },
  u2: {
    id: 'u2',
    bannerBg: 'linear-gradient(135deg, #1b5c58 0%, #113b3a 100%)',
    bannerLip: '#0a2626',
    artSvgId: 'u2',
    artAlt: 'تمثيل علمي للبنية الفراغية للبروتين وحلزونات ألفا ووريقات بيتا',
  },
  u3: {
    id: 'u3',
    bannerBg: 'linear-gradient(135deg, #2a6332 0%, #1a4020 100%)',
    bannerLip: '#102914',
    artSvgId: 'u3',
    artAlt: 'تمثيل علمي للإنزيم والموقع الفعال والركيزة',
  },
  u4: {
    id: 'u4',
    bannerBg: 'linear-gradient(135deg, #1e5f68 0%, #123c44 100%)',
    bannerLip: '#0b252b',
    artSvgId: 'u4',
    artAlt: 'تمثيل علمي للجسم المضاد والمستضدات المناعية',
  },
  u5: {
    id: 'u5',
    bannerBg: 'linear-gradient(135deg, #254e63 0%, #163140 100%)',
    bannerLip: '#0d1e28',
    artSvgId: 'u5',
    artAlt: 'تمثيل علمي للعصبون والمشبك والرسالة العصبية',
  },
  u6: {
    id: 'u6',
    bannerBg: 'linear-gradient(135deg, #357526 0%, #214d18 100%)',
    bannerLip: '#14330e',
    artSvgId: 'u6',
    artAlt: 'تمثيل علمي للصانعة الخضراء والتيلاكوئيدات',
  },
  u7: {
    id: 'u7',
    bannerBg: 'linear-gradient(135deg, #2c6654 0%, #1b4337 100%)',
    bannerLip: '#102b23',
    artSvgId: 'u7',
    artAlt: 'تمثيل علمي للميتوكندري والأعراف الداخلية وجزيئات ATP',
  },
  u8: {
    id: 'u8',
    bannerBg: 'linear-gradient(135deg, #5d6c24 0%, #3d4816 100%)',
    bannerLip: '#272f0d',
    artSvgId: 'u8',
    artAlt: 'مجسّم ثلاثي الأبعاد لدورة الطاقة والمادة وتكامل التحوّلات الطاقوية',
  },
  u9: {
    id: 'u9',
    bannerBg: 'linear-gradient(135deg, #6e4527 0%, #482b17 100%)',
    bannerLip: '#2f1b0d',
    artSvgId: 'u9',
    artAlt: 'مجسّم ثلاثي الأبعاد للنشاط التكتوني والبركان وتباعد الصفائح',
  },
  u10: {
    id: 'u10',
    bannerBg: 'linear-gradient(135deg, #1d576e 0%, #12394a 100%)',
    bannerLip: '#0a232e',
    artSvgId: 'u10',
    artAlt: 'مجسّم ثلاثي الأبعاد لمقطع طبقات الكرة الأرضية ونواتها',
  },
  u11: {
    id: 'u11',
    bannerBg: 'linear-gradient(135deg, #2a5c54 0%, #183a35 100%)',
    bannerLip: '#0e2421',
    artSvgId: 'u11',
    artAlt: 'مجسّم ثلاثي الأبعاد لتصادم الصفائح وتشكّل السلاسل الجبلية',
  },
};

export const CITATIONS_MASCOTTE: string[] = [
  'كل درس تُحييه يقرّبك خطوة حقيقية من علامة امتياز في البكالوريا!',
  'أكمل الدرس ثم خُض «تحدي الباك السريع» لتُتوّج المحطة بالذهب!',
  'المعلومة الوراثية تبدأ في النواة وتُترجَم في الهيولى — ركّز على المصطلحات!',
  'خطوة صغيرة ثابتة كل يوم تصنع فرقاً كبيراً يوم الامتحان!',
  'أحسنت! واصل المسار وستُزهر الوحدة كاملة بالألوان!',
  'عند الانتهاء من دروس الوحدة، ينتظرك «جسر الوحدة» لترسيخ الفهم الشامل!',
];

/**
 * جميع محطات الوحدة على المسار المنحني:
 * المتطلبات السابقة + الدروس الرسمية + محطة «جسر الوحدة» في الختام.
 */
export function itemsUniteComplets(uniteId: string): ItemChemin[] {
  const u = UNITE_PAR_ID[uniteId];
  if (!u) return [];
  return [
    ...(u.prerequis ?? []).map((id) => ({ type: 'lecon' as const, id })),
    ...u.lessonIds.map((id) => ({ type: 'lecon' as const, id })),
    { type: 'jalon' as const, uniteId: u.id },
  ];
}

/**
 * اشتقاق الحالة البصرية الدقيقة لكل محطة انطلاقاً من الحالة الحقيقية `Etat`.
 */
export function calculerEtatNoeud(
  etat: Etat,
  item: ItemChemin,
  cleFocal: string | null,
): StatutNoeudMasari {
  const cle = cleItem(item);
  const estJalon = item.type === 'jalon';
  const fait = itemFait(etat, item);
  const estOr = Boolean(etat.noeudsOr?.[cle]);
  const enCours =
    !fait && item.type === 'lecon' && etat.progression[item.id]?.statut === 'en_cours';

  let state: NodeVisualState = 'dead';
  if (fait && estOr) {
    state = 'golden';
  } else if (fait) {
    state = 'alive';
  }

  return {
    cle,
    state,
    enCours,
    estFocal: !fait && cle === cleFocal,
    estJalon,
  };
}

/**
 * تطبيع نسبة إحياء الوحدة (مهما كان عدد محطاتها بين 3 و 10) إلى 7 درجات إحياء متدرّجة.
 */
export function calculerNiveauEveil(
  vivants: number,
  dores: number,
  total: number,
): AwakeClass {
  if (total <= 0 || vivants <= 0) return 'awake-0';
  if (dores >= total) return 'awake-golden';
  if (vivants >= total) return 'awake-5';
  const ratio = vivants / total;
  if (ratio < 0.25) return 'awake-1';
  if (ratio < 0.5) return 'awake-2';
  if (ratio < 0.75) return 'awake-3';
  return 'awake-4';
}

/**
 * حساب هندسة مسار S-Curve الديناميكي لأي عدد N من المحطات (من 3 إلى 10+).
 * يترك فراغاً نظيفاً في الأعلى-اليسار لمجسّم الوحدة 3D، وفي الأسفل-اليمين لشخصية المستكشف.
 */
export function calculerGeometrieSCurve(count: number): GeometrieSCurve {
  const n = Math.max(1, count);
  const viewBoxW = 400;
  const padTopPx = 86;
  const padBottomPx = 76;
  const stepPx = 122;
  // ارتفاع مريح يتكيّف مع عدد المحطات حتى لا تتداخل العناوين أو شارة «ابدأ» أبداً
  const stageHeightPx = Math.max(460, padTopPx + padBottomPx + Math.max(1, n - 1) * stepPx);
  const viewBoxH = stageHeightPx;

  const pattern5 = [66, 72, 48, 28, 44];
  const usableH = Math.max(180, stageHeightPx - padTopPx - padBottomPx);

  const points: PointSCurve[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const ySvg = Math.round(padTopPx + t * usableH);
    const yPct = Number(((ySvg / viewBoxH) * 100).toFixed(2));

    let xPct: number;
    if (n === 5) {
      xPct = pattern5[i];
    } else if (n === 3) {
      xPct = [67, 36, 46][i];
    } else if (n === 4) {
      xPct = [67, 56, 30, 45][i];
    } else {
      // موجة جيبية متناغمة تتقدّم بنعومة بين اليمين والوسط واليسار دون تكدّس عمودي
      const phase = i * Math.PI * 0.58;
      const wave = Math.cos(phase);
      xPct = Math.round(49 + wave * 19);
      if (i === 0 && xPct < 62) {
        xPct = 66;
      }
      if (i === n - 1 && xPct > 48) {
        xPct = 44;
      }
    }

    const xSvg = Math.round((xPct / 100) * viewBoxW);
    points.push({ xPct, yPct, xSvg, ySvg });
  }

  let pathD = `M ${points[0].xSvg} ${points[0].ySvg}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const midY = Math.round((a.ySvg + b.ySvg) / 2);
    pathD += ` C ${a.xSvg} ${midY}, ${b.xSvg} ${midY}, ${b.xSvg} ${b.ySvg}`;
  }

  // 8 نقاط تزيين (نجوم جزيئية / أزهار / بلورات) موزّعة على جانبي المسار المنحني
  const blooms: BloomAnchor[] = [];
  const bloomCount = 8;
  for (let b = 0; b < bloomCount; b++) {
    const frac = (b + 0.5) / bloomCount;
    const segFloat = frac * Math.max(1, points.length - 1);
    const idx = Math.min(points.length - 2, Math.floor(segFloat));
    const localT = segFloat - idx;
    const p0 = points[idx];
    const p1 = points[Math.min(points.length - 1, idx + 1)];
    const baseX = p0.xSvg + (p1.xSvg - p0.xSvg) * localT;
    const baseY = p0.ySvg + (p1.ySvg - p0.ySvg) * localT;
    const side = b % 2 === 0 ? 1 : -1;
    const x = Math.max(24, Math.min(viewBoxW - 24, Math.round(baseX + side * 40)));
    const y = Math.max(24, Math.min(viewBoxH - 24, Math.round(baseY)));
    blooms.push({ x, y, delayMs: b * 65 });
  }

  return {
    viewBoxW,
    viewBoxH,
    stageHeightPx,
    points,
    pathD,
    blooms,
  };
}

/** دالة هاش حتمية صغيرة لخلط اختيارات السؤال الذهبي بدون عشوائية غير مستقرة. */
function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function construireQuizMelange(
  seedKey: string,
  question: string,
  options: string[],
  explication: string,
): QuizOr {
  const indexed = options.map((texte, idx) => ({ texte, estVrai: idx === 0 }));
  // Fisher-Yates حتمي انطلاقاً من مفتاح المحطة
  let seed = hashStr(seedKey);
  for (let i = indexed.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = tmp;
  }
  const correctIndex = indexed.findIndex((o) => o.estVrai);
  return {
    question,
    options: indexed.map((o) => o.texte),
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    explication,
  };
}

/** أسئلة تركيبية أصيلة لجسور الوحدات الـ 11 (عندما يفتح التلميذ التحدي الذهبي لمحطة جسر الوحدة). */
const QUIZ_JALONS_OR: Record<
  string,
  { question: string; options: string[]; explication: string }
> = {
  u1: {
    question: 'ما التسلسل الصحيح لتحويل المعلومة الوراثية إلى بروتين وظيفي عند حقيقيات النواة؟',
    options: [
      'استنساخ ADN إلى ARNm في النواة ← هجرة ARNm إلى الهيولى ← ترجمة على الريبوزوم',
      'خروج الـ ADN مباشرة إلى الهيولى ← ارتباطه بالريبوزوم ← تركيب البروتين',
      'ترجمة الـ ADN في النواة ← نقل البروتين عبر الـ ARNt إلى الشبكة المحببة',
      'تركيب الـ ARNm في الريبوزوم ← نقله إلى النواة لربط الأحماض الأمينية',
    ],
    explication:
      'الـ ADN يبقى محفوظاً داخل النواة، بينما ينقل الـ ARNm نسخة المعلومة إلى الهيولى حيث تتم الترجمة.',
  },
  u2: {
    question: 'ما العامل الأساسي الذي يحدّد البنية الفراغية النهائية والوظيفة البيولوجية لأي بروتين؟',
    options: [
      'عدد ونوع وترتيب الأحماض الأمينية في السلسلة الببتيدية وما ينشأ بين جذورها من روابط',
      'حجم الخلية ودرجة إضاءة الوسط الخارجي فقط',
      'عدد جزيئات الـ ARNm التي استُهلكت بعد انتهاء الترجمة',
      'وجود روابط ببتيدية فقط دون أي روابط هيدروجينية أو جسور ثنائية الكبريت',
    ],
    explication:
      'التسلسل الأولي للأحماض الأمينية يفرض تموضع الروابط المثبّتة للبنية، وبذلك يتحدّد الشكل الفراغي فالوظيفة.',
  },
  u3: {
    question: 'كيف يفسّر نموذج التكامل المحفّز النوعية المزدوجة للإنزيم وسرعة التفاعل؟',
    options: [
      'يرتبط الموقع الفعال نوعياً بالركيزة ويتغيّر شكله قليلاً ليصبح متكاملاً وملائماً للتحفيز دون أن يُستهلك الإنزيم',
      'يُستهلك الإنزيم كلياً أثناء التفاعل ليتحوّل إلى ناتج جديد',
      'يغيّر الإنزيم بنيته الأولية بتكسير الروابط الببتيدية عند كل تفاعل',
      'يعمل الموقع الفعال على أي جزيئة في الخلية بغض النظر عن شكلها الفراغي',
    ],
    explication:
      'التكامل البنيوي المحفّز بين الركيزة والموقع الفعال (تثبيت + تحفيز) يفسّر النوعية المزدوجة دون استهلاك الإنزيم.',
  },
  u4: {
    question: 'كيف يتم التمييز بين الذات واللاذات وتنسيق الاستجابة المناعية النوعية؟',
    options: [
      'بفضل جزيئات CMH على أغشية الخلايا وتعاون الخلايا LT4 التي تفرز الأنترلوكين IL-2 لتحفيز تكاثر وتمايز LB و LT8',
      'تقوم الأجسام المضادة بتخريب الفيروسات داخل الخلايا المصابة مباشرة',
      'تنشط الخلايا LB و LT8 تلقائياً دون أي تدخّل من البالعات أو الـ LT4',
      'الاستجابة الخلطية تتدخّل ضد الخلايا السرطانية عبر إفراز البرفورين',
    ],
    explication:
      'الخلايا LT4 المحسّسة تفرز IL-2 لتنسيق وتضخيم الاستجابة الخلطية (LB → أجسام مضادة) والخلوية (LT8 → LTc).',
  },
  u5: {
    question: 'كيف تنتقل الرسالة العصبية عبر مشبك كيميائي وكيف يدمج العصبون البعد مشبكي الرسائل؟',
    options: [
      'بإفراز مبلّغ كيميائي في الشق المشبكي يغيّر نفاذية الشوارد، ثم يجمع العصبون الكمونات المنبّهة والمثبّطة (PPSE/PPSI)',
      'بانتقال التيار الكهربائي مباشرة عبر الفراغ المشبكي دون أي مبلّغ كيميائي',
      'بتحوّل كمون الراحة دائماً إلى كمون عمل مهما كانت قيمة التجميع الجبري',
      'بفتح قنوات الكالسيوم في الغشاء بعد المشبكي قبل وصول الرسالة العصبية',
    ],
    explication:
      'المشبك الكيميائي يحوّل الإشارة الكهربائية إلى كيميائية ثم كهربائية، والعصبون يدمج كل الـ PPSE و PPSI مقارنة بعتبة التنبيه.',
  },
  u6: {
    question: 'ما العلاقة التكاملية بين المرحلة الكيميوضوئية والمرحلة الكيميوحيوية في الصانعة الخضراء؟',
    options: [
      'توفر الكيميوضوئية (في التيلاكويد) O₂ من أكسدة الماء وATP وNADPH, H⁺ لتثبيت CO₂ في حلقة كالفن (بالحشوة) وتعيد لها ADP+Pi وNADP⁺',
      'ينطلق غاز الأكسجين O₂ من تفكّك CO₂ أثناء حلقة كالفن في الظلام',
      'تحدث المرحلتان داخل غشاء الميتوكوندري بمعزل عن الضوء',
      'تستمر حلقة كالفن إلى ما لا نهاية في الظلام دون الحاجة إلى نواتج الكيميوضوئية',
    ],
    explication:
      'الأكسجين مصدره أكسدة الماء ضوئيًا في التيلاكويد، ونواتجها (ATP وNADPH, H⁺) ضرورية لإرجاع CO₂ في الحشوة.',
  },
  u7: {
    question: 'أين يحدث التحلّل السكري وأين تتشكّل الحصيلة العظمى من ATP أثناء التنفّس الخلوي الهوائي؟',
    options: [
      'يبدأ التحلّل السكري في الهيولى (2 ATP صافية دون O₂)، وتتشكّل الحصيلة العظمى في أعراف الميتوكوندري بالفسفرة التأكسدية عبر الكرية المذنّبة',
      'يُنتَج أكثر من 30 ATP مباشرةً في الهيولى أثناء التحلّل السكري وحده',
      'التخمّر الكحولي يعطي مردودًا طاقويًا أكبر من التنفّس الهوائي',
      'تجري السلسلة التنفسية داخل النواة بفضل إنزيم ARN بوليميراز',
    ],
    explication:
      'التحلّل السكري هيولي لا يشترط O₂ (2 ATP صافية)، بينما أكسدة النواقل عبر السلسلة التنفسية بالأعراف تُولّد تدرّج H⁺ ومعظم الـ ATP.',
  },
  u8: {
    question: 'ما الفارق الجوهري بين مصير المادة ومصير الطاقة خلال التكامل بين التركيب الضوئي والتنفّس؟',
    options: [
      'المادة (CO₂، H₂O، O₂، الغلوكوز) تدور في حلقة مغلقة، بينما الطاقة تتدفّق في اتجاه واحد (ضوء ← ATP ← عمل خلوي وحرارة متبدّدة)',
      'دورة الطاقة مغلقة ومستقلة تمامًا عن دورة المادة في الكائنات الحية',
      'تستعمل الخلايا النباتية التركيب الضوئي فقط ولا تقوم بالتنفّس الخلوي نهارًا',
      'الحرارة المتبدّدة من التنفّس تعود مباشرة إلى الصانعة لبناء الغلوكوز دون ضوء',
    ],
    explication:
      'تتجدّد المادة بين الصانعة والميتوكوندري في دورة مغلقة، أمّا الطاقة فتتدفق خطيًا وتحتاج لإمداد شمسي مستمر يعوّض الحرارة المتبدّدة.',
  },
  u9: {
    question: 'ما الطبيعة الفيزيائية للأستينوسفير وما المحرّك الأساسي لحركة الصفائح التكتونية؟',
    options: [
      'الأستينوسفير صلب لدن (ليس ماغما سائلة) وتنقل تيارات الحمل الحراري في الوشاح الحرارة الداخلية مع بناء قشرة عند الظهرة وهدمها في الغوص',
      'الأستينوسفير طبقة من الماغما السائلة بالكامل تطفو فوقها الصفائح وتنجرف بالرياح',
      'تتشكل قشرة محيطية جديدة في الخنادق وتُهدم عند الظهرات وسط المحيطية',
      'تزداد مساحة سطح الأرض باستمرار لعدم وجود مناطق غوص توازن الظهرات',
    ],
    explication:
      'تيارات الحمل الحراري البطيئة في الوشاح اللدن وثقل اللوح الغائص تحرّك الصفائح: بناء واتّساع في الظهرة وغوص في الخنادق.',
  },
  u10: {
    question: 'كيف أثبت الجيوفيزيائيون أن النواة الخارجية للأرض في حالة سائلة رغم تعذّر الحفر إليها؟',
    options: [
      'من خلال اختفاء الموجات الزلزالية المستعرضة S وتباطؤ P عند انقطاع غوتنبرغ (2900 كم) لأن الموجات S لا تنتشر في الأوساط السائلة',
      'بفضل تسارع الموجات S المفاجئ عند عمق 2900 كم',
      'لأن الموجات الأولية P تختفي كليًا عند غوتنبرغ ولا تعبر باطن الأرض أبدًا',
      'لأن انخفاض الحرارة نحو المركز هو الذي أذاب النواة الخارجية',
    ],
    explication:
      'انقطاع غوتنبرغ يُظهر توقّف الموجات S تمامًا وتباطؤ الموجات P، وهو الدليل القاطع على الطبيعة السائلة للنواة الخارجية.',
  },
  u11: {
    question: 'ما مصدر الماغما في مناطق الغوص وما الشواهد الجيولوجية للتصادم القاري في السلاسل الجبلية؟',
    options: [
      'تحرير H₂O من اللوح الغائص يُميه بيريدوتيت البرنس الطافي فينصهر جزئيًا؛ والتصادم يخلّف طيّات وفوالق معكوسة وأفيوليت ومغماتيت',
      'ينصهر اللوح المحيطي الغائِص جافًا بفعل احتكاكه، ويدلّ الفالق العادي على التصادم',
      'غياب تام لأي صخور بازلتية (أفيوليت) أو رواسب بحرية في أعالي سلاسل التصادم',
      'انصهار كامل وفوري لكل القشرة القارية عند السطح دون تضاعف في السمك',
    ],
    explication:
      'الماء المحرّر من القشرة الغائصة يخفض نقطة انصهار بيريدوتيت البرنس الطافي، بينما يترك التصادم طيّات وفوالق معكوسة وأفيوليت ومغماتيت.',
  },
};

/**
 * استرجاع سؤال «تحدي الباك السريع» لكل محطة (درس أو جسر وحدة) من بنك QCM_LECONS الرسمي
 * مع خلط حتمي للاختيارات.
 */
export function obtenirQuizOr(item: ItemChemin): QuizOr {
  const cle = cleItem(item);

  if (item.type === 'jalon') {
    const j = QUIZ_JALONS_OR[item.uniteId];
    if (j) {
      return construireQuizMelange(cle, j.question, j.options, j.explication);
    }
    const u = UNITE_PAR_ID[item.uniteId];
    return construireQuizMelange(
      cle,
      u?.questionAr ?? 'ما الفكرة المحورية في هذه الوحدة؟',
      [
        u?.competence ?? 'ربط البنية بالوظيفة وتوظيف المعارف في حل وضعيات علمية.',
        'الاعتماد على الحفظ الآلي دون ربط المعطيات التجريبية بالاستنتاج.',
        'تجاهل آليات التنظيم الخلوي والاكتفاء بالوصف الظاهري فقط.',
      ],
      u?.competence ?? 'إتقان الكفاءة الختامية للوحدة يفتح لك طريق العلامة الكاملة.',
    );
  }

  const qcm = QCM_LECONS[item.id];
  if (qcm) {
    const src = qcm.synthese ?? qcm.rappel;
    return construireQuizMelange(cle, src.question, src.options, src.explication);
  }

  // حارس دفاعي: إن مُرّر معرّف وحدة مباشرة (u1..u11) نرجع سؤال الوحدة نفسها لا سؤالًا وراثيًا ثابتًا
  const jalonDirect = QUIZ_JALONS_OR[item.id];
  if (jalonDirect) {
    return construireQuizMelange(cle, jalonDirect.question, jalonDirect.options, jalonDirect.explication);
  }

  // احتياطي نظيف مرتبط بوحدة المتطلّب أو بالمنهجية العلمية العامة دون تكرار CMH/ABO
  const uniteProprietaire = Object.values(UNITE_PAR_ID).find(
    (u) => u.lessonIds.includes(item.id) || (u.prerequis ?? []).includes(item.id),
  );
  if (uniteProprietaire && QUIZ_JALONS_OR[uniteProprietaire.id]) {
    const j = QUIZ_JALONS_OR[uniteProprietaire.id];
    return construireQuizMelange(cle, j.question, j.options, j.explication);
  }

  return construireQuizMelange(
    cle,
    'ما الخطوة المنهجية الأولى قبل استخراج الاستنتاج العلمي من أيّ وثيقة تجريبية في البكالوريا؟',
    [
      'تحليل معطيات الوثيقة بدقّة بالأرقام والوحدات وربط الشروط التجريبية بالنتائج الملاحَظة',
      'كتابة خلاصة محفوظة مسبقًا دون قراءة محاور الوثيقة أو معطياتها',
      'تجاهل الشاهد التجريبي والاكتفاء بذكر نتيجة واحدة معزولة',
    ],
    'الاستنتاج السليم في البكالوريا يُبنى دائمًا على استغلال دقيق ومقارن لمعطيات الوثيقة والشاهد.',
  );
}
