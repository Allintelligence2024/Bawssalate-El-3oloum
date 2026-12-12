// اختبارات أحادية (node:test) لـ 3 ميكرو-مهام الباك وشبكة التنقيط الرسمي الدقيقة 0.25 ن (2023–2026)

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SUJETS_PUBLIES } from './index';
import { figuresDe } from '../figuresSujets';
import {
  EPISODES_BAC_META,
  calculerScoreGrille025,
  construireGrille025Exercice,
  construireMicroTache1Decodage,
} from './microTachesBac';
import { arrondirQuart } from '../../utils/baremeBac';
import { exerciceMentionneDocument } from '../../utils/completudeSujetsBac';

describe('Architecture 3 Micro-Tâches & Barème Exact 0.25 ن (Sujets publiés 2023–2026)', () => {
  it('définit 3 épisodes courts (12 د · 18 د · 25 د) totalisant 5 + 7 + 8 = 20 ن', () => {
    assert.equal(EPISODES_BAC_META[1].bareme, 5);
    assert.equal(EPISODES_BAC_META[1].dureeMin, 12);
    assert.equal(EPISODES_BAC_META[2].bareme, 7);
    assert.equal(EPISODES_BAC_META[2].dureeMin, 18);
    assert.equal(EPISODES_BAC_META[3].bareme, 8);
    assert.equal(EPISODES_BAC_META[3].dureeMin, 25);
    assert.equal(
      EPISODES_BAC_META[1].bareme + EPISODES_BAC_META[2].bareme + EPISODES_BAC_META[3].bareme,
      20,
    );
  });

  it('génère une Étape 1 (افهم المطلوب) valide avec 3 options, un indice de départ et zéro jargon pour les 24 exercices publiés', () => {
    const jargonsInterdits = ['الميكرو-مهمة', 'الميكرو-مهمّة', 'فكّ القفل', 'مهمة بسيطة', 'مهمّة بسيطة'];
    for (const sujet of SUJETS_PUBLIES) {
      for (const ex of sujet.exercices) {
        const mt1 = construireMicroTache1Decodage(sujet.id, ex);
        assert.equal(mt1.options.length, 3, `MT1 doit avoir 3 options pour ${sujet.id} e${ex.numero}`);
        assert.ok(mt1.bonneIndex === 0 || mt1.bonneIndex === 1 || mt1.bonneIndex === 2);
        assert.ok(mt1.verbeBadge.length > 0);
        assert.ok(mt1.indiceDepart.length > 10, `indiceDepart manquant pour ${sujet.id} e${ex.numero}`);
        assert.ok(mt1.feedbackOk.length > 10);
        assert.ok(mt1.feedbackErreur.length > 10);
        const toutTexte = [mt1.question, mt1.tacheBadge, mt1.indiceDepart, ...mt1.options, mt1.feedbackOk, mt1.feedbackErreur].join(' ');
        for (const j of jargonsInterdits) {
          assert.equal(toutTexte.includes(j), false, `Jargon «${j}» trouvé dans ${sujet.id} e${ex.numero}`);
        }
        assert.equal(
          new Set(mt1.options).size,
          3,
          `Options dupliquées dans MT1 pour ${sujet.id} e${ex.numero}`,
        );
      }
    }
  });

  it('vérifie que 100% des questions des 8 sujets publiés (2023–2026) ont des critères multiples de 0.25 ن dont la somme égale exactement le barème officiel', () => {
    for (const sujet of SUJETS_PUBLIES) {
      let sommeSujet = 0;
      for (const ex of sujet.exercices) {
        const grille = construireGrille025Exercice(sujet, ex);
        assert.ok(grille.totalCriteres > 0, `Aucun critère 0.25 ن pour ${sujet.id} e${ex.numero}`);

        let sommeEx = 0;
        for (const sec of grille.sections) {
          for (const q of sec.questions) {
            assert.ok(q.criteres.length > 0, `Question sans critère: ${q.cle}`);
            const sommeQ = arrondirQuart(q.criteres.reduce((s, c) => s + c.points, 0));
            assert.equal(
              sommeQ,
              q.pointsMax,
              `Somme des critères (${sommeQ}) != pointsMax (${q.pointsMax}) pour ${q.cle}`,
            );
            for (const c of q.criteres) {
              assert.equal(
                Math.round(c.points * 4) / 4,
                c.points,
                `Critère non multiple de 0.25 ن (${c.points}) dans ${c.id}`,
              );
            }
            sommeEx = arrondirQuart(sommeEx + sommeQ);
          }
        }
        assert.equal(
          sommeEx,
          grille.bareme,
          `Somme de l'exercice (${sommeEx}) != barème (${grille.bareme}) pour ${sujet.id} e${ex.numero}`,
        );
        sommeSujet = arrondirQuart(sommeSujet + sommeEx);
      }
      assert.equal(sommeSujet, 20, `Total du sujet ${sujet.id} doit valoir 20 ن (reçu ${sommeSujet})`);
    }
  });

  it('calcule en temps réel la note exacte au quart de point lors du cochage progressif des critères 0.25 ن', () => {
    const sujet = SUJETS_PUBLIES[0]; // 2026-1
    const ex1 = sujet.exercices[0];
    const grille = construireGrille025Exercice(sujet, ex1);
    const tousCriteres = grille.sections.flatMap((s) => s.questions.flatMap((q) => q.criteres));

    // 0 coché -> 0
    const scoreVide = calculerScoreGrille025(grille, {});
    assert.equal(scoreVide.noteObtenue, 0);
    assert.equal(scoreVide.coches, 0);

    // 1er critère coché -> exactement critere[0].points
    const premier = tousCriteres[0];
    const scoreUn = calculerScoreGrille025(grille, { [premier.id]: true });
    assert.equal(scoreUn.noteObtenue, premier.points);
    assert.equal(scoreUn.coches, 1);

    // Tous cochés -> exactement 5 ن
    const toutCoche = Object.fromEntries(tousCriteres.map((c) => [c.id, true]));
    const scoreMax = calculerScoreGrille025(grille, toutCoche);
    assert.equal(scoreMax.noteObtenue, grille.bareme);
    assert.equal(scoreMax.coches, grille.totalCriteres);
  });

  it('garantit que chaque exercice citant un document dans les 8 sujets publiés dispose de ses figures officielles et que SujetsOfficiels supprime le blocage 4h30', () => {
    for (const sujet of SUJETS_PUBLIES) {
      const figs = figuresDe(sujet.id);
      for (const ex of sujet.exercices) {
        if (!exerciceMentionneDocument(ex)) continue;
        const figsEx = figs.filter((f) => f.cle.includes(`-e${ex.numero}-`));
        assert.ok(
          figsEx.length > 0,
          `Document visuel manquant pour ${sujet.id} exercice ${ex.numero}`,
        );
      }
    }

    const sujetsCode = readFileSync(
      new URL('../../components/SujetsOfficiels.tsx', import.meta.url),
      'utf8',
    );
    assert.equal(sujetsCode.includes('EntraineurSujet'), false, 'EntraineurSujet ne doit plus être importé dans SujetsOfficiels');
    assert.equal(sujetsCode.includes('DUREE_BAC_MIN'), false, 'La barrière 4h30 doit être supprimée de SujetsOfficiels');
    assert.equal(sujetsCode.includes('تخطّ إلى التصحيح'), true, 'Le bouton raccourci «تخطّ إلى التصحيح» doit exister');
  });
});
