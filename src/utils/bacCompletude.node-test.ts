// src/utils/bacCompletude.node-test.ts
// اختبار حارس الجودة (CI Gate) لمواضيع البكالوريا الرسمية:
//   1. لا يُعرض أي موضوع غير مكتمل في منتقي التلميذ (SUJETS_BAC_COMPLETS).
//   2. جميع مواضيع 2013–2026 (30 موضوعًا رسميًّا كاملًا بما فيها دورة 2017 الاستثنائية) جاهزة بالوثائق المرئية والتصحيح وسلّم 0.25 ن وملفّات PDF الرسمية.
//   3. كلّ وثيقة مرسومة أو جدول أو منحنى تملك بنية صالحة ومفتاحًا مطابقًا للنمط القياسي.
//   4. بنود سلّم 0.25 ن تجمع بدقّة إلى سلّم التعليمة وتمرين 20/20 وتحسب نقطة السؤال والتمرين والموضوع بدقّة.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES_SUJETS, figuresDe } from '../data/figuresSujets';
import { renderSchemaBacOfficiel } from '../components/SchemasBacOfficiels';
import { renderSchemaBacArchive } from '../components/SchemasBacArchives';
import { SUJETS_OFFICIELS } from '../data/sujetsOfficiels';
import { corrigeDe } from '../data/sujetsCorriges';
import {
  ANNEES_BAC_COMPLETES,
  SUJETS_BAC_COMPLETS,
  SUJETS_BAC_EN_PREPARATION,
  evaluerCompletudeSujet,
  exerciceMentionneDocument,
  figuresPourExercice,
  figuresPourPartie,
} from './completudeSujetsBac';
import { construireGrille, cleConsigne } from './entrainement';
import {
  arrondirQuart,
  calculerScoresSujet,
  cochesPourNiveauRapide,
  deriverNiveauMaitrise,
  formaterNoteQuart,
  genererCriteresBareme,
  piegeDeConsigne,
} from './baremeBac';
import { CLES_V2 } from './storageRegistry';
import {
  ANNEES_BAC_COMPLETES_PLAGE,
  CLE_STOCKAGE_BAREME_BAC,
  NB_SUJETS_BAC_COMPLETS,
} from './baremeBacStorage';

describe('BAC Zero Unsolvable Subjects Quality Gate', () => {
  it('exposes all 30 fully complete official BAC papers from 2013 to 2026 (including 2017 exceptional)', () => {
    assert.equal(
      SUJETS_BAC_COMPLETS.length,
      30,
      `Expected 30 complete subjects, got ${SUJETS_BAC_COMPLETS.length}`,
    );
    assert.equal(
      SUJETS_BAC_EN_PREPARATION.length,
      0,
      `Expected 0 incomplete subjects, got: ${SUJETS_BAC_EN_PREPARATION.map((s) => s.id).join(', ')}`,
    );
    const idsComplets = new Set(SUJETS_BAC_COMPLETS.map((s) => s.id));
    for (const sujet of SUJETS_OFFICIELS) {
      const rapport = evaluerCompletudeSujet(sujet);
      assert.equal(
        idsComplets.has(sujet.id),
        true,
        `Subject ${sujet.id} must be complete, reasons: ${rapport.raisonsManquantes.join('; ')}`,
      );
    }
    assert.ok(ANNEES_BAC_COMPLETES.includes(2026));
    assert.ok(ANNEES_BAC_COMPLETES.includes(2013));
    assert.equal(ANNEES_BAC_COMPLETES.length, 14);
    assert.equal(
      SUJETS_BAC_COMPLETS.length + SUJETS_BAC_EN_PREPARATION.length,
      SUJETS_OFFICIELS.length,
    );
    assert.equal(NB_SUJETS_BAC_COMPLETS, SUJETS_BAC_COMPLETS.length);
    assert.equal(
      ANNEES_BAC_COMPLETES_PLAGE,
      `${ANNEES_BAC_COMPLETES[ANNEES_BAC_COMPLETES.length - 1]}–${ANNEES_BAC_COMPLETES[0]}`,
    );
  });

  it('resolves every schema figure across all 30 subjects to a dedicated SVG component (zero silent fallbacks)', () => {
    const schemasBuiltIn = new Set(['synapses-2023', 'thylakoide-2026-2']);
    let totalSchemas = 0;
    for (const [sujetId, figs] of Object.entries(FIGURES_SUJETS)) {
      for (const f of figs) {
        if (f.type !== 'schema') continue;
        totalSchemas += 1;
        assert.ok(f.schema, `Missing schema id on ${sujetId}/${f.cle}`);
        const resolved =
          schemasBuiltIn.has(f.schema) ||
          Boolean(renderSchemaBacOfficiel(f.schema)) ||
          Boolean(renderSchemaBacArchive(f.schema));
        assert.equal(
          resolved,
          true,
          `Unregistered schema "${f.schema}" on ${sujetId}/${f.cle} would fall back silently`,
        );
      }
    }
    assert.ok(totalSchemas >= 30, `Expected >= 30 schema figures, got ${totalSchemas}`);
  });

  it('guarantees zero unillustrated document exercises across every exposed complete subject', () => {
    for (const sujet of SUJETS_BAC_COMPLETS) {
      const figs = figuresDe(sujet.id);
      assert.ok(figs.length >= 3, `${sujet.id} should have >= 3 attached visual documents`);
      const baremeTotal = sujet.exercices.reduce((acc, ex) => acc + ex.bareme, 0);
      assert.equal(baremeTotal, 20, `${sujet.id} total bareme must equal 20`);

      for (const ex of sujet.exercices) {
        const exFigs = figuresPourExercice(figs, ex.numero);
        if (exerciceMentionneDocument(ex)) {
          assert.ok(
            exFigs.length >= 1,
            `${sujet.id} Ex${ex.numero} references a document but has 0 visual figures`,
          );
        }
        // Part-scoped figures never return empty when the exercise has figures
        ex.parties.forEach((_, ip) => {
          if (exFigs.length > 0) {
            assert.ok(
              figuresPourPartie(figs, ex.numero, ip).length >= 1,
              `${sujet.id} Ex${ex.numero} P${ip} returned 0 visible figures`,
            );
          }
        });
      }
    }
  });

  it('validates every attached figure (SVG schema, HTML table, curves, bars) and key format', () => {
    for (const [sujetId, figs] of Object.entries(FIGURES_SUJETS)) {
      const seen = new Set<string>();
      for (const f of figs) {
        assert.match(f.cle, /^\d{4}x?-\d-e\d-[a-z0-9]+$/, `Invalid figure key ${f.cle}`);
        assert.equal(seen.has(f.cle), false, `Duplicate figure key ${f.cle} in ${sujetId}`);
        seen.add(f.cle);
        assert.ok(f.titre.trim().length > 4, `Empty title on ${f.cle}`);

        if (f.type === 'schema') {
          assert.ok(f.schema && f.schema.trim().length > 0, `Missing schema id on ${f.cle}`);
        } else if (f.type === 'tableau') {
          assert.ok(f.colonnes && f.colonnes.length >= 2, `Missing table columns on ${f.cle}`);
          assert.ok(f.lignes && f.lignes.length >= 1, `Missing table rows on ${f.cle}`);
          for (const row of f.lignes) {
            assert.equal(row.length, f.colonnes.length, `Column count mismatch in ${f.cle}`);
          }
        } else {
          assert.ok(f.axeX && f.axeY && f.series && f.series.length >= 1, `Invalid chart ${f.cle}`);
        }
      }
    }
  });

  it('generates exact 0.25-pt ONEC criteria summing strictly to question & 20/20 subject totals', () => {
    for (const sujet of SUJETS_BAC_COMPLETS) {
      const grille = construireGrille(sujet, corrigeDe(sujet.id));
      assert.equal(grille.baremeTotal, 20, `${sujet.id} grille bareme must be 20`);

      const toutesCoches: Record<string, string[]> = {};
      for (const c of grille.consignes) {
        const cle = cleConsigne(c);
        assert.ok(c.attendu.length > 0, `${sujet.id} ${cle} missing official correction`);

        const estAnnuleOfficiel =
          c.points === 0 &&
          c.attendu.some((ligne) => ligne.includes('ملغى في التصحيح الرسمي'));

        if (estAnnuleOfficiel) {
          const criteres = genererCriteresBareme(cle, c.attendu, 0);
          assert.ok(criteres.every((crit) => crit.points === 0));
          toutesCoches[cle] = criteres.map((k) => k.id);
          continue;
        }

        assert.ok(c.points !== null && c.points > 0, `${sujet.id} ${cle} missing official points`);

        const criteres = genererCriteresBareme(cle, c.attendu, c.points);
        assert.ok(criteres.length >= 1, `${sujet.id} ${cle} generated 0 rubric criteria`);

        let somme = 0;
        for (const crit of criteres) {
          assert.equal(
            Math.abs(crit.points * 4 - Math.round(crit.points * 4)) < 1e-9,
            true,
            `${sujet.id} ${cle} criterion ${crit.id} (${crit.points}) is not a 0.25 multiple`,
          );
          assert.ok(crit.points >= 0.25, `${sujet.id} ${cle} criterion must be >= 0.25`);
          somme = arrondirQuart(somme + crit.points);
        }
        assert.equal(
          somme,
          arrondirQuart(c.points),
          `${sujet.id} ${cle} criteria sum (${somme}) != question points (${c.points})`,
        );

        assert.ok(piegeDeConsigne(c.verbe, c.texte).length >= 10, `${sujet.id} ${cle} missing trap`);
        toutesCoches[cle] = criteres.map((k) => k.id);
      }

      const parfait = calculerScoresSujet(grille, toutesCoches);
      assert.equal(parfait.totalObtenu, 20, `${sujet.id} all-checked score must equal 20`);
      assert.equal(parfait.aDesNotes, true);
      assert.equal(parfait.questionsEvaluees, grille.consignes.length);

      // Partial grading check on first scored question
      const q0 = grille.consignes.find((q) => (q.points ?? 0) > 0)!;
      const cle0 = cleConsigne(q0);
      const crits0 = genererCriteresBareme(cle0, q0.attendu, q0.points);
      const partiel = calculerScoresSujet(grille, { [cle0]: [crits0[0].id] });
      assert.equal(partiel.parConsigne[cle0].obtenu, crits0[0].points);
      assert.equal(partiel.totalObtenu, crits0[0].points);
      assert.equal(deriverNiveauMaitrise(q0.points!, q0.points!), 2);
      assert.equal(deriverNiveauMaitrise(0, q0.points!), 0);
      assert.ok(cochesPourNiveauRapide(q0, 2).length === crits0.length);
      assert.equal(formaterNoteQuart(14.5), '14.5');
      assert.equal(formaterNoteQuart(0.25), '0.25');
      assert.equal(formaterNoteQuart(5), '5');
    }
  });

  it('registers boussole_bac_bareme_v1 in unified storageRegistry for backup/reset', () => {
    assert.ok(
      CLES_V2.includes(CLE_STOCKAGE_BAREME_BAC),
      'CLE_STOCKAGE_BAREME_BAC must be registered in CLES_V2',
    );
  });
});
