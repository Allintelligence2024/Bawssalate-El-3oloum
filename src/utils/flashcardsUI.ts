// منطق واجهة «البطاقات الذكية» الصافي — مفصول عن React وقابل للاختبار المستقل.

import type { Etat } from '../types';
import { LESSON_GOLD_SUMMARIES } from '../data/lessonGoldSummaries';
import { titreLecon, UNITE_PAR_ID, uniteDeLecon } from '../data/programme';
import {
  cartesDeLecon,
  cartesDisponibles,
  sessionDuJour,
  TAILLE_SESSION,
  type Carte,
  type TypeCarte,
} from './flashcards';

export type FiltreTypeCarte = 'tous' | TypeCarte;

export interface MetaTypeCarte {
  libelle: string;
  versoTitre: string;
  deviseFront: string;
  chuchotementBack: string;
  chipClass: 'fc-chip-honey' | 'fc-chip-leaf' | 'fc-chip-clay';
}

export const META_TYPE_CARTE: Record<TypeCarte, MetaTypeCarte> = {
  preuve: {
    libelle: 'دليل',
    versoTitre: 'الدليل الوثائقي',
    deviseFront: '«ركّز على الدليل — لا على الحفظ.»',
    chuchotementBack: '«اربط الدليل التجريبي بالاستنتاج العلمي في ورقة البكالوريا.»',
    chipClass: 'fc-chip-honey',
  },
  rappel: {
    libelle: 'استرجاع',
    versoTitre: 'خطوات الآلية',
    deviseFront: '«تذكّر الآلية بذهنك قبل قلب البطاقة.»',
    chuchotementBack: '«قل الخطوات بصوتٍ مسموع وبترتيب سببي قبل الانتقال.»',
    chipClass: 'fc-chip-leaf',
  },
  piege: {
    libelle: 'فخّ',
    versoTitre: 'الخطأ الشائع',
    deviseFront: '«انتبه للفخّ الذي يقع فيه المترشّحون.»',
    chuchotementBack: '«الفخّ مشهور — كل مترشّح يقع فيه مرّة. ليس أنت.»',
    chipClass: 'fc-chip-clay',
  },
};

export const STADES_ARBRE = [
  'بذرة',
  'برعم',
  'ورقتان',
  'غصن',
  'شجرة',
  'شجرة مثمرة',
] as const;

export const CAPTAIN_MIFTAH_SRC = '/assets/brand/logo-mark.webp';

/**
 * حساب مرحلة نموّ الشجرة (0..5) انطلاقًا من مرحلة البداية ونتائج الجلسة.
 */
export function calculerStadeArbre(
  connues: number,
  aRevoir: number,
  stadeInitial = 2,
): number {
  const brut = stadeInitial + connues - aRevoir;
  return Math.max(0, Math.min(STADES_ARBRE.length - 1, brut));
}

export interface InfoBoiteLeitner {
  boite: 1 | 2 | 3;
  titre: string;
  delai: string;
}

export function libelleBoiteLeitner(boite?: 1 | 2 | 3): InfoBoiteLeitner {
  const b: 1 | 2 | 3 = boite === 2 ? 2 : boite === 3 ? 3 : 1;
  if (b === 1) return { boite: 1, titre: 'الصندوق 1', delai: 'غدًا' };
  if (b === 2) return { boite: 2, titre: 'الصندوق 2', delai: '3 أيام' };
  return { boite: 3, titre: 'الصندوق 3', delai: 'أسبوع' };
}

/**
 * بناء جلسة البطاقات حسب المرشّح (الكل / دليل / استرجاع / فخّ) والوضع:
 * - modeLibre = false: البطاقات المستحقّة اليوم فقط (حتى TAILLE_SESSION)
 * - modeLibre = true: جولة مراجعة حرّة من كل البطاقات المفتوحة (حتى TAILLE_SESSION)
 */
export function filtrerSessionCartes(
  etat: Etat,
  filtre: FiltreTypeCarte = 'tous',
  modeLibre = false,
  jour?: string,
): Carte[] {
  const base = modeLibre
    ? cartesDisponibles(etat)
    : sessionDuJour(etat, jour);

  const filtree =
    filtre === 'tous' ? base : base.filter((c) => c.type === filtre);

  return filtree.slice(0, TAILLE_SESSION);
}

/**
 * بطاقات تجريبية من الوحدة الحالية للتلميذ عند عدم إنهاء أي درس بعد،
 * حتى يتمكّن من تجربة «البطاقات الذكية» فورًا دون شاشة مغلقة.
 */
export function cartesDecouverteUnite(
  uniteId: string | undefined,
  filtre: FiltreTypeCarte = 'tous',
): Carte[] {
  const unite = (uniteId && UNITE_PAR_ID[uniteId]) || UNITE_PAR_ID.u1;
  if (!unite) return [];
  const toutes = unite.lessonIds.flatMap((id) => cartesDeLecon(id));
  const filtree = filtre === 'tous' ? toutes : toutes.filter((c) => c.type === filtre);
  return filtree.slice(0, TAILLE_SESSION);
}

export interface FicheRapideCarte {
  uniteTitre: string;
  leconTitre: string;
  points: string[];
  callout: string;
  vocabulaire: string[];
}

/**
 * مقتطف القراءة السريع لدرج الدرس داخل شاشة البطاقات، مستخرج مباشرة من الفيش الذهبية.
 */
export function ficheRapidePourCarte(lessonId: string): FicheRapideCarte {
  const g = LESSON_GOLD_SUMMARIES[lessonId];
  const unite = uniteDeLecon(lessonId);
  const leconTitre = titreLecon(lessonId);
  const uniteTitre = unite ? `الوحدة ${unite.numero} · ${unite.titre}` : 'منهج علوم الطبيعة والحياة';

  if (!g) {
    return {
      uniteTitre,
      leconTitre,
      points: ['راجع خطوات الآلية والدليل الوثائقي لهذا الدرس في صفحة الدرس الكامل.'],
      callout: 'مفتاح البكالوريا: اربط المعطيات التجريبية بالاستنتاج العلمي بدقّة.',
      vocabulaire: [],
    };
  }

  const points: string[] = [];
  if (g.missionAr) points.push(g.missionAr);
  if (g.mechanismAr?.length) {
    for (const step of g.mechanismAr.slice(0, 4)) {
      points.push(step);
    }
  }
  if (g.evidenceAr) points.push(`الدليل الوثائقي: ${g.evidenceAr}`);

  const callout = g.commonErrorAr
    ? `تنبيه منهجي: ${g.commonErrorAr}`
    : g.bacSentenceFrameAr
      ? `صياغة البكالوريا: ${g.bacSentenceFrameAr}`
      : 'مفتاح البكالوريا: استعمل المصطلحات العلمية الدقيقة في الاستنتاج.';

  return {
    uniteTitre,
    leconTitre,
    points,
    callout,
    vocabulaire: (g.vocabulary ?? []).slice(0, 6),
  };
}
