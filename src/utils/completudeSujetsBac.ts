// بوابة الجودة الصارمة لمواضيع البكالوريا (Zero Unsolvable Subjects Gate).
// لا يُعرض أي موضوع للتلميذ كـ «موضوع جاهز للحلّ» إلّا إذا حقّق الشروط الأربعة معًا:
//   1. 3 تمارين بسلّم إجمالي يساوي 20/20 تمامًا (5 / 7 / 8 في النسق الحديث)؛
//   2. كلّ تمرين يشير إلى وثيقة/شكل/جدول/منحنى/رسم يملك وثيقة مرئية فعلية مرفقة في `figuresSujets`؛
//   3. كلّ سؤال في كلّ جزء يملك تصحيحًا وزاريًا غير فارغ (attendu.length > 0)؛
//   4. كلّ سؤال يملك تنقيطًا رقميًا صحيحًا يطابق مجموع سلّم التمرين.
// المواضيع الأخرى تُوسم `enPreparation: true` وتُحفظ في ملفات البيانات دون حذفها، لكنها لا تُعرض غير قابلة للحلّ.

import { SUJETS_OFFICIELS, type ExerciceOfficiel, type SujetOfficiel } from '../data/sujetsOfficiels';
import { figuresDe, type Figure } from '../data/figuresSujets';
import { corrigeDe, type CorrigeSujet } from '../data/sujetsCorriges';

const REGEX_MENTION_DOC = /(الوثيق|وثيق|الشكل|الجدول|جدول|المنحن|الرسم|تسجيل|أعمدة)/;

export interface RapportCompletudeSujet {
  sujetId: string;
  complet: boolean;
  enPreparation: boolean;
  raisonsManquantes: string[];
  exercicesSansDocument: number[];
  nbFigures: number;
  baremeTotal: number;
}

export function exerciceMentionneDocument(ex: ExerciceOfficiel): boolean {
  for (const p of ex.parties) {
    if (p.contexte && REGEX_MENTION_DOC.test(p.contexte)) return true;
    for (const c of p.consignes) {
      if (c.surDocument) return true;
      if (REGEX_MENTION_DOC.test(c.texte)) return true;
    }
  }
  return false;
}

export function figuresPourExercice(figures: Figure[], numeroExercice: number): Figure[] {
  const motif = `-e${numeroExercice}-`;
  return figures.filter((f) => f.cle.includes(motif));
}

/**
 * يسترجع الوثائق المخصّصة للجزء النشط فقط داخل التمرين (لمنع حرق وثائق الجزء 2 أثناء حلّ الجزء 1).
 * إذا لم تكن الوثيقة موسومة بـ `partie` أو لم توجد وثيقة للجزء الحالي، يعرض وثائق التمرين كاملة.
 */
export function figuresPourPartie(
  figures: Figure[],
  numeroExercice: number,
  indexPartie: number,
): Figure[] {
  const exFigs = figuresPourExercice(figures, numeroExercice);
  if (exFigs.length === 0) return [];
  const aDesTagsPartie = exFigs.some((f) => typeof f.partie === 'number');
  if (!aDesTagsPartie) return exFigs;
  const filtrees = exFigs.filter((f) => f.partie === undefined || f.partie === indexPartie);
  return filtrees.length > 0 ? filtrees : exFigs;
}

export function evaluerCompletudeSujet(
  sujet: SujetOfficiel,
  figures: Figure[] = figuresDe(sujet.id),
  corrige: CorrigeSujet | undefined = corrigeDe(sujet.id),
): RapportCompletudeSujet {
  const raisonsManquantes: string[] = [];
  const exercicesSansDocument: number[] = [];

  const baremeTotal = sujet.exercices.reduce((acc, ex) => acc + ex.bareme, 0);
  if (sujet.exercices.length !== 3 || baremeTotal !== 20) {
    raisonsManquantes.push(`السلّم الإجمالي غير مطابق لـ 20 (${baremeTotal})`);
  }

  if (!corrige) {
    raisonsManquantes.push('التصحيح الوزاري غير مرفق');
  }

  for (const ex of sujet.exercices) {
    const exFigs = figuresPourExercice(figures, ex.numero);
    if (exerciceMentionneDocument(ex) && exFigs.length === 0) {
      exercicesSansDocument.push(ex.numero);
      raisonsManquantes.push(`التمرين ${ex.numero} يحيل إلى وثيقة دون رسم أو جدول مرفق`);
    }

    if (corrige) {
      const exCorr = corrige.exercices.find((e) => e.numero === ex.numero);
      if (!exCorr || exCorr.parties.length !== ex.parties.length) {
        raisonsManquantes.push(`تصحيح التمرين ${ex.numero} غير مكتمل`);
        continue;
      }
      let sommePoints = 0;
      ex.parties.forEach((p, ip) => {
        p.consignes.forEach((_, ic) => {
          const rep = exCorr.parties[ip]?.reponses.find((r) => r.consigne === ic);
          if (!rep || rep.attendu.length === 0) {
            raisonsManquantes.push(`التمرين ${ex.numero} الجزء ${ip + 1} السؤال ${ic + 1} بلا تصحيح`);
          }
          const estAnnuleOfficiel =
            rep &&
            rep.points === 0 &&
            rep.attendu.some((a) => a.includes('ملغى في التصحيح الرسمي'));
          if (!rep || typeof rep.points !== 'number' || (rep.points <= 0 && !estAnnuleOfficiel)) {
            raisonsManquantes.push(`التمرين ${ex.numero} الجزء ${ip + 1} السؤال ${ic + 1} بلا سلّم تنقيط`);
          } else {
            sommePoints += rep.points;
          }
        });
      });
      const attenduEx = exCorr.baremeCorrige ?? ex.bareme;
      if (Math.abs(sommePoints - attenduEx) > 0.001) {
        raisonsManquantes.push(`مجموع نقاط التمرين ${ex.numero} (${sommePoints}) لا يساوي ${attenduEx}`);
      }
    }
  }

  const complet = raisonsManquantes.length === 0;
  return {
    sujetId: sujet.id,
    complet,
    enPreparation: !complet,
    raisonsManquantes,
    exercicesSansDocument,
    nbFigures: figures.length,
    baremeTotal,
  };
}

export function estSujetBacComplet(sujet: SujetOfficiel): boolean {
  return evaluerCompletudeSujet(sujet).complet;
}

/** المواضيع الرسمية الجاهزة 100% للحلّ (وثائق مرئية لكل تمرين + تصحيح وزاري وسلّم 0.25 ن كامل). */
export const SUJETS_BAC_COMPLETS: SujetOfficiel[] = SUJETS_OFFICIELS.filter((s) =>
  estSujetBacComplet(s),
);

/** السنوات التي تضمّ موضوعًا واحدًا كاملًا على الأقلّ. */
export const ANNEES_BAC_COMPLETES: number[] = [
  ...new Set(SUJETS_BAC_COMPLETS.map((s) => s.annee)),
].sort((a, b) => b - a);

/** المواضيع المؤرشفة قيد استكمال الوثائق (لا تُعرض غير قابلة للحلّ في منتقي التلميذ). */
export const SUJETS_BAC_EN_PREPARATION: SujetOfficiel[] = SUJETS_OFFICIELS.filter(
  (s) => !estSujetBacComplet(s),
);
