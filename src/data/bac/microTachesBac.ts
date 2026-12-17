// شبكة التصحيح الرسمية (0.25 ن) ومولّد خطوة فهم المطلوب لمحرّك الباك الهادئ.
import { corrigePublieDe } from '../corriges/publies';
import type { ExerciceOfficiel, SujetOfficiel } from '../sujetsOfficiels';
import { arrondirQuart, genererCriteresBareme, piegeDeConsigne } from '../../utils/baremeBac';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';
import { CRITERES_025_2026_1, PIEGES_CORRIGES_2026_1 } from './pilote2026s1';
import { obtenirQuestionUniverselle } from './universel';

export const EPISODES_BAC_META: Record<1 | 2 | 3, { nom: string; dureeMin: number }> = {
  1: { nom: 'التمرين الأول', dureeMin: 12 },
  2: { nom: 'التمرين الثاني', dureeMin: 18 },
  3: { nom: 'التمرين الثالث', dureeMin: 25 },
};

export interface CritereGrille025 {
  id: string;
  texte: string;
  points: number;
}

export interface QuestionGrille025 {
  cle: string;
  partieIndex: number;
  consigneIndex: number;
  verbe: string;
  texteConsigne: string;
  pointsMax: number;
  piege: string;
  criteres: CritereGrille025[];
}

export interface SectionGrille025 {
  partieIndex: number;
  titre: string;
  questions: QuestionGrille025[];
}

export interface Grille025Exercice {
  sujetId: string;
  exerciceNumero: 1 | 2 | 3;
  bareme: number;
  sections: SectionGrille025[];
}

export function construireGrille025Exercice(
  sujet: SujetOfficiel,
  exercice: ExerciceOfficiel,
): Grille025Exercice {
  const corrige = corrigePublieDe(sujet.id);
  const exCorrige = corrige?.exercices.find((e) => e.numero === exercice.numero);

  const sections: SectionGrille025[] = exercice.parties.map((partie, partieIndex) => {
    const pCorrige = exCorrige?.parties[partieIndex];
    const questions: QuestionGrille025[] = partie.consignes.map((consigne, consigneIndex) => {
      const rep = pCorrige?.reponses.find((r) => r.consigne === consigneIndex);
      const cle = `${sujet.id}-e${exercice.numero}-p${partieIndex}-c${consigneIndex}`;
      const pointsMax = arrondirQuart(rep?.points ?? 0);
      const attendu = rep?.attendu ?? ['عنصر إجابة نموذجي غير متوفّر لهذا السؤال.'];
      const qUniv = obtenirQuestionUniverselle(sujet.id, exercice.numero, cle);
      const criteresSource =
        qUniv?.criteres ?? (sujet.id === '2026-1' ? CRITERES_025_2026_1[cle] : undefined);
      const criteres: CritereGrille025[] = criteresSource
        ? criteresSource.map((c, idx) => ({
            id: `${cle}:k${idx}`,
            texte: c.texte,
            points: c.points,
          }))
        : genererCriteresBareme(cle, attendu, pointsMax);
      return {
        cle,
        partieIndex,
        consigneIndex,
        verbe: consigne.verbe,
        texteConsigne: consigne.texte,
        pointsMax,
        piege:
          qUniv?.piege ??
          (sujet.id === '2026-1' ? PIEGES_CORRIGES_2026_1[cle] : undefined) ??
          piegeDeConsigne(consigne.verbe, consigne.texte),
        criteres,
      };
    });

    return {
      partieIndex,
      titre: partie.titre,
      questions,
    };
  });

  return {
    sujetId: sujet.id,
    exerciceNumero: exercice.numero,
    bareme: exCorrige?.baremeCorrige ?? exercice.bareme,
    sections,
  };
}

export interface ScoreQuestion025 {
  obtenu: number;
  max: number;
  coches: number;
  total: number;
}

export interface ScoreGrille025 {
  noteObtenue: number;
  bareme: number;
  coches: number;
  totalCriteres: number;
  parQuestion: Record<string, ScoreQuestion025>;
}

export function calculerScoreGrille025(
  grille: Grille025Exercice,
  pointsCoches: Record<string, boolean>,
): ScoreGrille025 {
  let noteObtenue = 0;
  let coches = 0;
  let totalCriteres = 0;
  const parQuestion: Record<string, ScoreQuestion025> = {};

  for (const sec of grille.sections) {
    for (const q of sec.questions) {
      let qObtenu = 0;
      let qCoches = 0;
      q.criteres.forEach((crit, idx) => {
        totalCriteres += 1;
        const legacyCle = `${q.cle}-pt-${idx}`;
        if (pointsCoches[crit.id] || pointsCoches[legacyCle]) {
          qObtenu = arrondirQuart(qObtenu + crit.points);
          qCoches += 1;
        }
      });
      noteObtenue = arrondirQuart(noteObtenue + qObtenu);
      coches += qCoches;
      parQuestion[q.cle] = {
        obtenu: qObtenu,
        max: q.pointsMax,
        coches: qCoches,
        total: q.criteres.length,
      };
    }
  }

  return {
    noteObtenue: Math.min(grille.bareme, noteObtenue),
    bareme: grille.bareme,
    coches,
    totalCriteres,
    parQuestion,
  };
}

export interface MicroTache1Decodage {
  tacheBadge: string;
  question: string;
  consigneCible: string;
  indiceDepart: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  feedbackOk: string;
  feedbackErreur: string;
}

export function construireMicroTache1Decodage(
  sujetId: string,
  exercice: ExerciceOfficiel,
): MicroTache1Decodage {
  const premiereConsigne =
    exercice.parties.flatMap((p) => p.consignes).find((c) => c.texte.trim().length > 0) ?? {
      verbe: 'بيِّن' as const,
      texte: exercice.theme,
    };
  const boussole = preparerBoussoleConsigne(premiereConsigne.verbe, premiereConsigne.texte);
  const estComposee = boussole.typeTache !== 'simple';

  const optionsBrutes: [string, string, string] =
    exercice.numero === 1
      ? [
          'استرجاع منظّم للمعارف ثمّ بناء نصّ علمي (مقدّمة، عرض بكلمات مفتاحية، خاتمة).',
          'وصف منحنى تجريبي فقط دون كتابة مقدّمة أو خاتمة.',
          'اقتراح فرضية والمصادقة عليها عبر مسعى علمي.',
        ]
      : exercice.numero === 2
        ? [
            'استغلال دقيق للوثائق (تحليل ← استنتاج) ثمّ ربط سببي للإجابة عن المشكل.',
            'سرد الدرس من الذاكرة دون استغلال أرقام الوثيقة.',
            'كتابة نصّ علمي استرجاعي دون الاعتماد على الأشكال.',
          ]
        : [
            'مسعى علمي كامل: استغلال ← اقتراح فرضية ← المصادقة بالأدلّة ← مخطّط تركيبي.',
            'تسمية البيانات فقط دون فرضية أو مصادقة تجريبية.',
            'خلط التفسير مع التحليل وتجاوز الجزء الثالث.',
          ];

  let hash = 0;
  for (let i = 0; i < sujetId.length; i++) hash = (hash * 31 + sujetId.charCodeAt(i)) % 97;
  const shift = ((hash + exercice.numero) % 3) as 0 | 1 | 2;
  const options: [string, string, string] = [
    optionsBrutes[(3 - shift) % 3],
    optionsBrutes[(4 - shift) % 3],
    optionsBrutes[(5 - shift) % 3],
  ];

  return {
    tacheBadge: estComposee ? 'مهمّة مركّبة' : 'مهمّة بسيطة',
    question: 'ما المطلوب المنهجي الأدقّ في هذا التمرين؟',
    consigneCible: premiereConsigne.texte,
    indiceDepart: `ركّز على الفعل «${boussole.verbePrincipal}» وحدّد هل يتطلّب استغلال وثيقة أم استرجاعًا منظّمًا.`,
    options,
    bonneIndex: shift,
    feedbackOk: 'ممتاز! ضبطت نوع المهمّة المطلوبة قبل البدء في الحلّ.',
    feedbackErreur: `انتبه للفعل «${boussole.verbePrincipal}»: التمرين ${exercice.numero} يتطلّب المنهجية المشار إليها بالأخضر.`,
  };
}
