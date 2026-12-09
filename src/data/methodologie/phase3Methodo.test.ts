import { test } from 'vitest';
import assert from 'node:assert/strict';

import {
  CAS_REDACTION_ZERO_PIEGE,
  evaluerRedactionZeroPiege,
} from './redactionZeroPiege';
import {
  calculerRepartitionTempsBac,
  evaluerDecisionTemps,
  SCENARIOS_TEMPS_BAC,
} from './gestionTempsBac';
import {
  calculerBriefMoustakchifHub,
  calculerGuideAtelierMoustakchif,
  formaterCompteurIdees,
  GUIDE_MOUSTAKCHIF_ATELIER,
  type VueAtelierGuide,
} from './moustakchifMethodo';

test('CAS_REDACTION_ZERO_PIEGE catches initial traps and approves ministerial models at 4/4', () => {
  assert.equal(CAS_REDACTION_ZERO_PIEGE.length, 4);

  for (const cas of CAS_REDACTION_ZERO_PIEGE) {
    // المسوّدة الابتدائية يجب ألا تنجح بـ 20/20 لأنها تحمل فخًا مقصودًا
    const resInitial = evaluerRedactionZeroPiege(cas, cas.brouillonPiegeInitial);
    assert.equal(
      resInitial.estValide20,
      false,
      `Initial flawed draft for ${cas.id} must NOT pass 20/20`,
    );

    // النموذج الوزاري يجب أن يحقق 4/4 بلا أي إنذار فخّ
    const resModele = evaluerRedactionZeroPiege(cas, cas.modeleMinisteriel);
    assert.equal(resModele.alertes.length, 0, `Model for ${cas.id} should have 0 alerts`);
    assert.equal(resModele.scoreSur4, 4, `Model for ${cas.id} should score 4/4`);
    assert.equal(resModele.estValide20, true, `Model for ${cas.id} must pass 20/20`);
  }
});

test('calculerRepartitionTempsBac preserves total budgets and never drops final review below 10 min', () => {
  const seNormal = calculerRepartitionTempsBac('se', 0);
  assert.equal(seNormal.dureeTotaleMin, 270);
  assert.equal(seNormal.niveauAlerte, 'calme');
  assert.equal(
    seNormal.tranches.reduce((acc, t) => acc + t.minutesBase, 0),
    270,
  );

  const seRetard = calculerRepartitionTempsBac('se', 30);
  assert.equal(seRetard.niveauAlerte, 'sauvetage');
  const rev = seRetard.tranches.find((t) => t.id === 'rev');
  assert.ok(rev && rev.minutesAjustees >= 10, 'Final review must stay >= 10 min');

  const mathNormal = calculerRepartitionTempsBac('math', 0);
  assert.equal(mathNormal.dureeTotaleMin, 210);
  assert.equal(
    mathNormal.tranches.reduce((acc, t) => acc + t.minutesBase, 0),
    210,
  );
});

test('SCENARIOS_TEMPS_BAC has 5 scenarios with exactly 1 correct decision each', () => {
  assert.equal(SCENARIOS_TEMPS_BAC.length, 5);
  for (const s of SCENARIOS_TEMPS_BAC) {
    const bonnes = s.options.filter((o) => o.estCorrect);
    assert.equal(bonnes.length, 1);
    assert.equal(evaluerDecisionTemps(s, bonnes[0].id).ok, true);
    const mauvaise = s.options.find((o) => !o.estCorrect)!;
    assert.equal(evaluerDecisionTemps(s, mauvaise.id).ok, false);
  }
});

test('formaterCompteurIdees follows proper Arabic pluralization rules', () => {
  assert.equal(formaterCompteurIdees(1), 'فكرة واحدة');
  assert.equal(formaterCompteurIdees(2), 'فكرتان');
  assert.equal(formaterCompteurIdees(4), '4 أفكار');
  assert.equal(formaterCompteurIdees(10), '10 أفكار');
  assert.equal(formaterCompteurIdees(11), '11 فكرة');
});

test('calculerBriefMoustakchifHub sequences all 5 interactive ideas cleanly', () => {
  const stepA = calculerBriefMoustakchifHub({
    pctGlobal: 0,
    radarFaits: 0,
    radarTotal: 6,
    redactionFaits: 0,
    redactionTotal: 4,
    simFaits: 0,
    simTotal: 3,
    tempsFaits: 0,
    tempsTotal: 5,
    ideesCount: 4,
    aDiagnostic: false,
  });
  assert.equal(stepA.actionVue, 'radarDoc');

  const stepB = calculerBriefMoustakchifHub({
    pctGlobal: 10,
    radarFaits: 1,
    radarTotal: 6,
    redactionFaits: 0,
    redactionTotal: 4,
    simFaits: 0,
    simTotal: 3,
    tempsFaits: 0,
    tempsTotal: 5,
    ideesCount: 5,
    aDiagnostic: false,
  });
  assert.equal(stepB.actionVue, 'redactionZeroPiege');

  const stepC = calculerBriefMoustakchifHub({
    pctGlobal: 25,
    radarFaits: 3,
    radarTotal: 6,
    redactionFaits: 1,
    redactionTotal: 4,
    simFaits: 1,
    simTotal: 3,
    tempsFaits: 0,
    tempsTotal: 5,
    ideesCount: 7,
    aDiagnostic: true,
  });
  assert.equal(stepC.actionVue, 'simulateur');

  const stepD = calculerBriefMoustakchifHub({
    pctGlobal: 60,
    radarFaits: 6,
    radarTotal: 6,
    redactionFaits: 4,
    redactionTotal: 4,
    simFaits: 3,
    simTotal: 3,
    tempsFaits: 2,
    tempsTotal: 5,
    ideesCount: 12,
    aDiagnostic: true,
  });
  assert.equal(stepD.actionVue, 'gestionTemps');
  assert.equal(stepD.etat, 'check');
});

test('GUIDE_MOUSTAKCHIF_ATELIER provides calm guidance & Vault rules for all 12 remaining views', () => {
  const vues = Object.keys(GUIDE_MOUSTAKCHIF_ATELIER) as VueAtelierGuide[];
  assert.equal(vues.length, 12);
  for (const v of vues) {
    const focus = calculerGuideAtelierMoustakchif(v, 0, 5);
    assert.equal(focus.etat, 'focus');
    assert.ok(focus.message.length > 20 && focus.message.length < 180);
    assert.ok(focus.indice.length > 20);
    assert.ok(focus.source.length > 3);

    const done = calculerGuideAtelierMoustakchif(v, 5, 5);
    assert.equal(done.etat, 'approved');
    assert.notEqual(done.message, focus.message);

    const vault = GUIDE_MOUSTAKCHIF_ATELIER[v].ideeVault;
    assert.ok(vault.id.startsWith('idee-atelier-'));
    assert.ok(vault.titre.length > 10 && vault.regle.length > 15);
  }
});
