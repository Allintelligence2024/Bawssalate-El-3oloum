// حفظ محلي فوري لتأشيرات سلّم التنقيط الرسمي (0.25 ن) والعلامات المحسوبة (/20) في localStorage.
// المفتاح مسجّل في `storageRegistry.ts` (`boussole_bac_bareme_v1`) ليُصدَّر ويُستعاد ويُمسح تلقائيًّا مع النسخة الاحتياطية.

export const CLE_STOCKAGE_BAREME_BAC = 'boussole_bac_bareme_v1';

/** ثوابت خفيفة لعدّاد المواضيع الكاملة (يتحقّق اختبار bacCompletude.node-test من مطابقتها الدائمة). */
export const NB_SUJETS_BAC_COMPLETS = 30;
export const ANNEES_BAC_COMPLETES_PLAGE = '2013–2026';

export interface EnregistrementBaremeSujet {
  /** بنود 0.25 ن المؤشّرة لكلّ تعليمة (`e1p0c0` → `['e1p0c0:k0', ...]`) */
  coches: Record<string, string[]>;
  /** العلامة المحسوبة حاليًّا على 20 */
  noteSur20: number;
  /** السلّم الأقصى (عادة 20) */
  maxSur20: number;
  /** عدد الأسئلة المقيّمة */
  questionsEvaluees: number;
  /** مجموع الأسئلة في الموضوع */
  totalQuestions: number;
  /** آخر تحديث ISO */
  majLe: string;
}

export type CarteBaremeBac = Record<string, EnregistrementBaremeSujet>;

export function lireTousBaremesBac(): CarteBaremeBac {
  if (typeof localStorage === 'undefined') return {};
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE_BAREME_BAC);
    if (!brut) return {};
    const parsed: unknown = JSON.parse(brut);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as CarteBaremeBac;
  } catch {
    return {};
  }
}

export function lireBaremeSujet(sujetId: string): EnregistrementBaremeSujet | null {
  const carte = lireTousBaremesBac();
  return carte[sujetId] ?? null;
}

export function sauvegarderBaremeSujet(
  sujetId: string,
  enregistrement: Omit<EnregistrementBaremeSujet, 'majLe'>,
): CarteBaremeBac {
  const carte = lireTousBaremesBac();
  const next: CarteBaremeBac = {
    ...carte,
    [sujetId]: {
      ...enregistrement,
      majLe: new Date().toISOString(),
    },
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(CLE_STOCKAGE_BAREME_BAC, JSON.stringify(next));
    } catch {
      // تجاهل آمن في وضع التصفّح الخاص أو امتلاء المساحة
    }
  }
  return next;
}

export interface ResumeScoreBac {
  sujetId: string;
  noteSur20: number;
  maxSur20: number;
  questionsEvaluees: number;
  totalQuestions: number;
  majLe: string;
}

/** يرجع المواضيع التي قيّمها التلميذ بسلم 0.25 ن مرتّبة من الأحدث تحديثًا. */
export function listerScoresBacEvalues(): ResumeScoreBac[] {
  const carte = lireTousBaremesBac();
  return Object.entries(carte)
    .filter(([, v]) => v && typeof v.noteSur20 === 'number' && v.questionsEvaluees > 0)
    .map(([sujetId, v]) => ({
      sujetId,
      noteSur20: v.noteSur20,
      maxSur20: v.maxSur20 || 20,
      questionsEvaluees: v.questionsEvaluees,
      totalQuestions: v.totalQuestions || 0,
      majLe: v.majLe,
    }))
    .sort((a, b) => b.majLe.localeCompare(a.majLe));
}
