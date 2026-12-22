// محرّك سلّم التنقيط الرسمي التفاعلي (0.25 ن) لمواضيع البكالوريا — دوال نقية (Pure Functions).
// يحوّل عناصر الإجابة النموذجية الرسمية (attendu + points) إلى بنود قابلة للتأشير بمضاعفات 0.25 ن
// يساوي مجموعها بدقّة سلّم التعليمة الرسمي، ويحسب نقطة السؤال، نقطة التمرين، والعلامة الكاملة /20.

import type { VerbeConsigne } from '../data/sujetsOfficiels';
import type { GrilleConsigne, NiveauMaitrise, SujetEntrainable } from './entrainement';
import { cleConsigne } from './entrainement';
import { preparerBoussoleConsigne } from './boussoleSujet';

export interface CritereBareme {
  id: string;
  texte: string;
  /** وزن البند بنظام الديوان الوطني (مضاعف 0.25 ن) */
  points: number;
}

export interface ScoreConsigne {
  obtenu: number;
  max: number;
  cochees: number;
  totalCriteres: number;
  evaluee: boolean;
}

export interface ScoreExercice {
  numero: number;
  obtenu: number;
  max: number;
  evaluees: number;
  totalQuestions: number;
}

export interface ScoresSujetComplet {
  parConsigne: Record<string, ScoreConsigne>;
  parExercice: Record<number, ScoreExercice>;
  totalObtenu: number;
  totalMax: number;
  questionsEvaluees: number;
  totalQuestions: number;
  aDesNotes: boolean;
}

/** تقريب آمن إلى أقرب 0.25 ن دون أخطاء الفاصلة العائمة. */
export function arrondirQuart(n: number): number {
  return Math.round(n * 4) / 4;
}

/** تنسيق النقطة (0.25 / 0.5 / 1.25 / 14) بصيغة واضحة وموحّدة. */
export function formaterNoteQuart(n: number): string {
  const r = arrondirQuart(n);
  if (Number.isInteger(r)) return String(r);
  const s = r.toFixed(2);
  return s.endsWith('0') ? s.slice(0, -1) : s;
}

/**
 * تقسيم بند طويل (عند وجود بند واحد فقط يساوي ≥ 1 ن) على الفاصلة المنقوطة «؛»
 * ليحصل التلميذ على بنود تنقيط دقيقة قابلة للتأشير بخطوة 0.25 ن.
 */
function normaliserSegmentsAttendu(attendu: string[], quartsTotal: number): string[] {
  const propres = attendu.map((s) => s.trim()).filter((s) => s.length > 0);
  if (propres.length === 0) return [];

  // إذا كان هناك بند واحد فقط ووزنه ≥ 1 ن، نقسّمه على «؛» إن كانت المقاطع مفيدة
  if (propres.length === 1 && quartsTotal >= 4 && propres[0].includes('؛')) {
    const morceaux = propres[0]
      .split('؛')
      .map((m) => m.trim().replace(/[،.]+$/, ''))
      .filter((m) => m.length >= 6);
    if (morceaux.length >= 2 && morceaux.length <= quartsTotal) {
      return morceaux;
    }
  }

  // إذا تجاوز عدد البنود عدد أرباع النقطة المتاحة، ندمج البنود الأخيرة ليبقى لكل بند ≥ 0.25 ن
  if (propres.length > quartsTotal && quartsTotal > 0) {
    const reduits = propres.slice(0, quartsTotal - 1);
    reduits.push(propres.slice(quartsTotal - 1).join(' — '));
    return reduits;
  }

  return propres;
}

/**
 * يولّد بنود سلّم التنقيط (0.25 ن) لكلّ تعليمة بحيث يساوي مجموع الأوزان بدقّة `pointsTotal`.
 */
export function genererCriteresBareme(
  cle: string,
  attendu: string[],
  pointsTotal: number | null,
): CritereBareme[] {
  const quartsTotal = Math.max(0, Math.round((pointsTotal ?? 0) * 4));
  const segments = normaliserSegmentsAttendu(attendu, quartsTotal);

  if (segments.length === 0) return [];
  if (quartsTotal === 0) {
    return segments.map((texte, i) => ({ id: `${cle}:k${i}`, texte, points: 0 }));
  }

  // توزيع الأرباع بالتساوي مع إعطاء الأرباع الفائضة للبنود الأعمق (الأطول نصًّا أولًا)
  const n = segments.length;
  const base = Math.floor(quartsTotal / n);
  const reste = quartsTotal - base * n;
  const quarts = new Array<number>(n).fill(base);

  if (reste > 0) {
    const indicesParLongueur = segments
      .map((s, idx) => ({ idx, len: s.length }))
      .sort((a, b) => b.len - a.len || a.idx - b.idx);
    for (let i = 0; i < reste; i++) {
      quarts[indicesParLongueur[i % n].idx] += 1;
    }
  }

  return segments.map((texte, i) => ({
    id: `${cle}:k${i}`,
    texte,
    points: quarts[i] / 4,
  }));
}

/** استخراج فخّ المصحّح في سطر واحد أحمر موجّه للتلميذ. */
export function piegeDeConsigne(verbe: VerbeConsigne, texte: string): string {
  const guide = preparerBoussoleConsigne(verbe, texte);
  const premier = guide.piegesAEviter[0]?.trim();
  if (premier && premier.length >= 10) return premier;
  return 'لا تكتفِ بالمعلومة النظرية دون ربطها الصريح بمعطيات الوثيقة المطلوبة.';
}

/** تحويل النقطة المحصّلة من سلّم 0.25 ن إلى مستوى الإتقان (0/1/2) للمزامنة مع بقية التطبيق. */
export function deriverNiveauMaitrise(obtenu: number, max: number): NiveauMaitrise {
  if (max <= 0) return 0;
  const ratio = obtenu / max;
  if (ratio >= 0.85) return 2;
  if (obtenu > 0) return 1;
  return 0;
}

/**
 * يحسب نقاط كلّ سؤال، كلّ تمرين، والعلامة الإجمالية للموضوع (/20) انطلاقًا من البنود المؤشّرة
 * (مع دعم القراءة الرجعية من تقييمات 0/1/2 القديمة إن وُجدت دون بنود مؤشّرة بعد).
 */
export function calculerScoresSujet(
  grille: SujetEntrainable,
  cochesParCle: Record<string, string[]>,
  evaluationsFallback?: Record<string, NiveauMaitrise>,
): ScoresSujetComplet {
  const parConsigne: Record<string, ScoreConsigne> = {};
  const parExercice: Record<number, ScoreExercice> = {};

  for (const c of grille.consignes) {
    const cle = cleConsigne(c);
    const criteres = genererCriteresBareme(cle, c.attendu, c.points);
    const max = arrondirQuart(c.points ?? 0);

    const aCochesExplicites = Object.prototype.hasOwnProperty.call(cochesParCle, cle);
    const cochesSet = new Set(cochesParCle[cle] ?? []);
    const niveauFallback = evaluationsFallback?.[cle];

    let obtenu = 0;
    let cochees = 0;
    let evaluee = false;

    if (aCochesExplicites) {
      evaluee = true;
      for (const crit of criteres) {
        if (cochesSet.has(crit.id)) {
          obtenu += crit.points;
          cochees += 1;
        }
      }
      obtenu = arrondirQuart(Math.min(max, obtenu));
    } else if (niveauFallback !== undefined) {
      evaluee = true;
      obtenu = arrondirQuart((max * niveauFallback) / 2);
      cochees =
        niveauFallback === 2
          ? criteres.length
          : niveauFallback === 1
            ? Math.ceil(criteres.length / 2)
            : 0;
    }

    parConsigne[cle] = {
      obtenu,
      max,
      cochees,
      totalCriteres: criteres.length,
      evaluee,
    };

    const ex = (parExercice[c.exercice] ??= {
      numero: c.exercice,
      obtenu: 0,
      max: 0,
      evaluees: 0,
      totalQuestions: 0,
    });
    ex.obtenu = arrondirQuart(ex.obtenu + obtenu);
    ex.max = arrondirQuart(ex.max + max);
    ex.totalQuestions += 1;
    if (evaluee) ex.evaluees += 1;
  }

  let totalObtenu = 0;
  let questionsEvaluees = 0;
  for (const ex of Object.values(parExercice)) {
    totalObtenu = arrondirQuart(totalObtenu + ex.obtenu);
    questionsEvaluees += ex.evaluees;
  }

  return {
    parConsigne,
    parExercice,
    totalObtenu,
    totalMax: grille.baremeTotal,
    questionsEvaluees,
    totalQuestions: grille.consignes.length,
    aDesNotes: questionsEvaluees > 0,
  };
}

/** حساب بنود التأشير الموافقة لأزرار التقييم السريع (أجبت صحيح / قريب / غلطت). */
export function cochesPourNiveauRapide(
  c: Pick<GrilleConsigne, 'exercice' | 'partie' | 'consigne' | 'attendu' | 'points'>,
  niveau: NiveauMaitrise,
): string[] {
  const cle = cleConsigne(c);
  const criteres = genererCriteresBareme(cle, c.attendu, c.points);
  if (niveau === 0) return [];
  if (niveau === 2) return criteres.map((k) => k.id);
  const moitie = Math.max(1, Math.floor(criteres.length / 2));
  return criteres.slice(0, moitie).map((k) => k.id);
}
