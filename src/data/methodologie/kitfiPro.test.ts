import assert from 'node:assert/strict';
import { test } from 'vitest';
import {
  calculerNoteRayonX,
  calculerStatsKitfiPro,
  CAS_RAYONS_X,
  CAS_SQUELETTES,
  CAS_STUDIO_TEXTE,
  CAS_SURLIGNEUR,
  DEFIS_TRADUCTEUR_BAC,
  evaluerSquelette,
  evaluerSurligneur,
  evaluerTriBrouillon,
  progresKitfiProInitial,
  recommanderProchaineEtape,
} from './kitfiPro';

test('CAS_SURLIGNEUR has 6 BAC contexts each with coded keywords and decoding', () => {
  assert.equal(CAS_SURLIGNEUR.length, 6);
  const ids = new Set(CAS_SURLIGNEUR.map((c) => c.id));
  assert.equal(ids.size, 6);

  for (const cas of CAS_SURLIGNEUR) {
    const motsCles = cas.segments.filter((s) => s.estMotCle);
    assert.ok(motsCles.length >= 2, `${cas.id} must have at least 2 coded keywords`);
    for (const m of motsCles) {
      assert.ok(m.decodage && m.decodage.length > 10, `${cas.id}:${m.id} missing decoding`);
    }
    const evalZero = evaluerSurligneur(cas, []);
    assert.equal(evalZero.complet, false);
    const evalAll = evaluerSurligneur(
      cas,
      motsCles.map((m) => m.id),
    );
    assert.equal(evalAll.complet, true);
    assert.equal(evalAll.trouves, motsCles.length);
  }
});

test('CAS_SQUELETTES evaluates correct order, wrong order, incomplete plan, and intruder rejection', () => {
  assert.equal(CAS_SQUELETTES.length, 5);
  const cas = CAS_SQUELETTES[0];

  assert.equal(evaluerSquelette(cas, cas.ordreCorrect).ok, true);
  assert.equal(evaluerSquelette(cas, [...cas.ordreCorrect].reverse()).statut, 'ordre');
  assert.equal(evaluerSquelette(cas, [cas.ordreCorrect[0]]).statut, 'incomplet');

  const intrus = cas.etapesDisponibles.find((e) => e.estIntrus);
  assert.ok(intrus, 'Each wireframe blueprint must contain at least one pedagogical intruder');
  assert.equal(evaluerSquelette(cas, [...cas.ordreCorrect, intrus.id]).statut, 'intrus');
});

test('CAS_STUDIO_TEXTE has 4 essay studios with exactly 1 correct problem statement and 3 intruders each', () => {
  assert.equal(CAS_STUDIO_TEXTE.length, 4);
  for (const cas of CAS_STUDIO_TEXTE) {
    const bonnesProb = cas.problematiques.filter((p) => p.estCorrect);
    assert.equal(bonnesProb.length, 1, `${cas.id} must have exactly 1 correct problematique`);
    const intrus = cas.ideesBrouillon.filter((i) => i.estIntrus);
    assert.equal(intrus.length, 3, `${cas.id} must have 3 draft intruders`);

    const evalOk = evaluerTriBrouillon(
      cas,
      intrus.map((i) => i.id),
    );
    assert.equal(evalOk.pretPourRedaction, true);

    const bonId = cas.ideesBrouillon.find((i) => !i.estIntrus)!.id;
    const evalFaux = evaluerTriBrouillon(cas, [...intrus.map((i) => i.id), bonId]);
    assert.equal(evalFaux.pretPourRedaction, false);
    assert.equal(evalFaux.fauxSupprimes, 1);
  }
});

test('CAS_RAYONS_X segment points sum exactly to noteTotale and critical segment exists', () => {
  assert.equal(CAS_RAYONS_X.length, 4);
  for (const cas of CAS_RAYONS_X) {
    const total = Math.round(cas.segments.reduce((s, x) => s + x.points, 0) * 100) / 100;
    assert.equal(total, cas.noteTotale, `${cas.id} segment sum must equal noteTotale`);
    assert.ok(
      cas.segments.some((s) => s.id === cas.idSegmentCritique),
      `${cas.id} critical segment must exist`,
    );
    const full = calculerNoteRayonX(
      cas,
      cas.segments.map((s) => s.id),
    );
    assert.equal(full.noteDecouverte, cas.noteTotale);
    assert.equal(full.toutInspecte, true);
  }
});

test('DEFIS_TRADUCTEUR_BAC has 12 unique items each with exactly 1 ministerial answer', () => {
  assert.equal(DEFIS_TRADUCTEUR_BAC.length, 12);
  const ids = new Set(DEFIS_TRADUCTEUR_BAC.map((d) => d.id));
  assert.equal(ids.size, 12);

  for (const d of DEFIS_TRADUCTEUR_BAC) {
    const correct = d.options.filter((o) => o.estCorrect);
    assert.equal(correct.length, 1, `${d.id} must have exactly 1 correct ministerial phrasing`);
  }
});

test('calculerStatsKitfiPro and recommanderProchaineEtape progress cleanly across stages', () => {
  const vide = progresKitfiProInitial();
  const stats = calculerStatsKitfiPro(vide);
  assert.equal(stats.totalFaits, 0);
  assert.equal(stats.totalGlobal, 6 + 5 + 4 + 4 + 12);

  const rec1 = recommanderProchaineEtape({
    progresPro: vide,
    verbesFaits: 0,
    verbesTotal: 15,
    tachesFaites: 0,
    tachesTotal: 14,
    documentsFaits: 0,
    documentsTotal: 16,
    schemasFaits: 0,
    schemasTotal: 3,
    copiesFaites: 0,
    copiesTotal: 11,
  });
  assert.equal(rec1.etape, 'etape1');
  assert.equal(rec1.outil, 'surligneur');

  const apresEtape1 = {
    ...vide,
    surligneurReussis: CAS_SURLIGNEUR.map((c) => c.id),
  };
  const rec2 = recommanderProchaineEtape({
    progresPro: apresEtape1,
    verbesFaits: 15,
    verbesTotal: 15,
    tachesFaites: 14,
    tachesTotal: 14,
    documentsFaits: 0,
    documentsTotal: 16,
    schemasFaits: 0,
    schemasTotal: 3,
    copiesFaites: 0,
    copiesTotal: 11,
  });
  assert.equal(rec2.etape, 'etape2');
  assert.equal(rec2.outil, 'squelettes');
});
