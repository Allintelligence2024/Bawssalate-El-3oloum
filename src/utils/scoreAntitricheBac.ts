// محرّك التنقيط الآلي المضادّ للغشّ (Anti-Cheat Auto-Scoring Engine) — المواضيع الـ 8 (2023–2026).
// المحاولة 1 = 100% · المحاولة 2 = 50% (مقرّبًا لأقرب 0.25 ن) · المحاولة 3+ = 0% + تسجيل تلقائي في kunz_error_log_v1.

import type { CritereGrille025, Grille025Exercice } from '../data/bac/microTachesBac';
import { arrondirQuart } from './baremeBac';

export interface ScoreCritereAuto {
  critereId: string;
  pointsMax: number;
  pointsObtenus: number;
  /** 1 = نجح من أول محاولة، 2 = من المحاولة الثانية، 3+ = أخفق وسُجّل للمراجعة */
  essais: number;
  statut: 'plein' | 'moitie' | 'manque';
}

export interface BilanQuestionAntitriche {
  cle: string;
  obtenu: number;
  max: number;
  criteres: Record<string, ScoreCritereAuto>;
}

export interface BilanGrilleAntitriche {
  noteObtenue: number;
  bareme: number;
  parQuestion: Record<string, { obtenu: number; max: number; plein: number; total: number }>;
  parCritere: Record<string, ScoreCritereAuto>;
}

/**
 * يحسب نقاط معيار واحد انطلاقًا من عدد المحاولات الفعلية في الورشة:
 * - essais <= 1: 100% من النقاط
 * - essais === 2: 50% من النقاط مقرّبًا لأقرب 0.25 ن (مع ضمان 0.25 ن كحدّ أدنى لمعيار 0.50 ن)
 * - essais >= 3: 0 ن
 */
export function calculerScoreCritereAntitriche(
  pointsMax: number,
  essais: number,
): Pick<ScoreCritereAuto, 'pointsObtenus' | 'statut'> {
  const maxQuart = arrondirQuart(Math.max(0, pointsMax));
  if (essais <= 1) {
    return { pointsObtenus: maxQuart, statut: 'plein' };
  }
  if (essais === 2) {
    const moitie = arrondirQuart(maxQuart * 0.5);
    return {
      pointsObtenus: Math.min(maxQuart, moitie),
      statut: moitie > 0 ? 'moitie' : 'manque',
    };
  }
  return { pointsObtenus: 0, statut: 'manque' };
}

/**
 * يوزّع نتائج المحاولات الفعلية المسجّلة في ورشات سؤال واحد على معايير سلّم 0.25 ن لذلك السؤال.
 * essaisSteps: مصفوفة عدد المحاولات لكلّ عنصر/فراغ/شظية/خلية تمّ إنجازها في ورشات السؤال.
 */
export function evaluerQuestionAntitriche(
  cle: string,
  criteres: readonly CritereGrille025[],
  essaisSteps: readonly number[],
): BilanQuestionAntitriche {
  const map: Record<string, ScoreCritereAuto> = {};
  let obtenu = 0;
  let max = 0;

  if (criteres.length === 0) {
    return { cle, obtenu: 0, max: 0, criteres: map };
  }

  const steps = essaisSteps.length > 0 ? essaisSteps : [3];
  criteres.forEach((crit, idx) => {
    const debut = Math.floor((idx * steps.length) / criteres.length);
    const fin = Math.max(debut + 1, Math.floor(((idx + 1) * steps.length) / criteres.length));
    const tranche = steps.slice(debut, fin);
    const essais = tranche.length > 0 ? Math.max(...tranche) : steps[Math.min(idx, steps.length - 1)];
    const res = calculerScoreCritereAntitriche(crit.points, essais);
    map[crit.id] = {
      critereId: crit.id,
      pointsMax: arrondirQuart(crit.points),
      pointsObtenus: res.pointsObtenus,
      essais,
      statut: res.statut,
    };
    obtenu = arrondirQuart(obtenu + res.pointsObtenus);
    max = arrondirQuart(max + crit.points);
  });

  return { cle, obtenu: Math.min(max, obtenu), max, criteres: map };
}

export function calculerScoreGrilleAntitriche(
  grille: Grille025Exercice,
  scoresAuto: Record<string, ScoreCritereAuto>,
): BilanGrilleAntitriche {
  let noteObtenue = 0;
  const parQuestion: Record<string, { obtenu: number; max: number; plein: number; total: number }> = {};
  const parCritere: Record<string, ScoreCritereAuto> = {};

  for (const sec of grille.sections) {
    for (const q of sec.questions) {
      let qObtenu = 0;
      let plein = 0;
      for (const crit of q.criteres) {
        const auto = scoresAuto[crit.id] ?? {
          critereId: crit.id,
          pointsMax: arrondirQuart(crit.points),
          pointsObtenus: 0,
          essais: 3,
          statut: 'manque' as const,
        };
        parCritere[crit.id] = auto;
        qObtenu = arrondirQuart(qObtenu + auto.pointsObtenus);
        if (auto.statut === 'plein') plein += 1;
      }
      const qCap = Math.min(q.pointsMax, qObtenu);
      noteObtenue = arrondirQuart(noteObtenue + qCap);
      parQuestion[q.cle] = {
        obtenu: qCap,
        max: q.pointsMax,
        plein,
        total: q.criteres.length,
      };
    }
  }

  return {
    noteObtenue: Math.min(grille.bareme, noteObtenue),
    bareme: grille.bareme,
    parQuestion,
    parCritere,
  };
}
