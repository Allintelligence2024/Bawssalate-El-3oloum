import test from 'node:test';
import assert from 'node:assert/strict';
import { UNITES } from '../data/programme';
import {
  estAudioUniteGratuit,
  estJalonGratuit,
  estLeconGratuite,
  estPassBacValide,
  estPiegeFakhGratuit,
  estSujetBacGratuit,
  estTexteScientifiqueGratuit,
  estVueMethodoGratuite,
  normaliserCodePassBac,
  peutFaireTestReadiness,
  peutLancerSession3Min,
  peutLancerSimulation4h30,
  peutOuvrirExercicesUltimes,
  peutOuvrirItemProgramme,
  peutOuvrirModeSurvie,
  peutOuvrirPiegesUnite,
  peutOuvrirSujetBac,
  peutOuvrirSynthesesLibres,
  peutOuvrirTexteScientifique,
  peutOuvrirVueMethodo,
  peutTelechargerAudiosHorsLigne,
  peutUtiliserXRay,
} from './passBac';
import { genererCodePassBac, getExpiryTimestampMs, verifierCodePassBac } from './passBacCrypto';

test('Programme : Unités 1, 2 et 3 complètes gratuites ; u4..u11 verrouillées', () => {
  for (const u of UNITES) {
    if (u.id === 'u1' || u.id === 'u2' || u.id === 'u3') {
      for (const lid of u.lessonIds) {
        assert.equal(estLeconGratuite(lid), true, `${u.id}:${lid} doit être gratuit`);
        assert.equal(peutOuvrirItemProgramme({ type: 'lecon', id: lid }, false), true);
      }
      assert.equal(estJalonGratuit(u.id), true, `jalon ${u.id} doit être gratuit`);
      assert.equal(peutOuvrirItemProgramme({ type: 'jalon', uniteId: u.id }, false), true);
    } else {
      for (const lid of u.lessonIds) {
        assert.equal(estLeconGratuite(lid), false, `${u.id}:${lid} doit exiger Pass Bac`);
        assert.equal(peutOuvrirItemProgramme({ type: 'lecon', id: lid }, false), false);
        assert.equal(peutOuvrirItemProgramme({ type: 'lecon', id: lid }, true), true);
      }
      assert.equal(estJalonGratuit(u.id), false, `jalon ${u.id} doit exiger Pass Bac`);
      assert.equal(peutOuvrirItemProgramme({ type: 'jalon', uniteId: u.id }, false), false);
      assert.equal(peutOuvrirItemProgramme({ type: 'jalon', uniteId: u.id }, true), true);
    }
  }
});

test('Méthodologie : diagnostic, dictionnaire/carnet et surligneur gratuits ; reste Pass Bac', () => {
  for (const v of ['hub', 'diagnostic', 'dictionnaire', 'carnet', 'surligneur']) {
    assert.equal(estVueMethodoGratuite(v), true, `${v} doit être gratuit`);
    assert.equal(peutOuvrirVueMethodo(v, false), true);
  }
  for (const v of ['analyseProf', 'rayonsX', 'correcteur', 'briques', 'taches', 'verbes', 'radarDoc', 'studioTexte', 'schemas3', 'gestionTemps']) {
    assert.equal(estVueMethodoGratuite(v), false, `${v} doit exiger Pass Bac`);
    assert.equal(peutOuvrirVueMethodo(v, false), false);
    assert.equal(peutOuvrirVueMethodo(v, true), true);
  }
  assert.equal(peutUtiliserXRay(0, false), true);
  assert.equal(peutUtiliserXRay(2, false), true);
  assert.equal(peutUtiliserXRay(3, false), false);
  assert.equal(peutUtiliserXRay(25, true), true);
});

test('Sujets Bac : 1 sujet officiel (2026-1) gratuit ; autres sujets, simulation 4h30 et Ultimes Pass Bac', () => {
  assert.equal(estSujetBacGratuit('2026-1'), true);
  assert.equal(estSujetBacGratuit('2026-2'), false);
  assert.equal(peutOuvrirSujetBac('2026-1', false), true);
  assert.equal(peutOuvrirSujetBac('2026-2', false), false);
  assert.equal(peutOuvrirSujetBac('2025-1', false), false);
  assert.equal(peutOuvrirSujetBac('2025-1', true), true);
  assert.equal(peutLancerSimulation4h30(false), false);
  assert.equal(peutLancerSimulation4h30(true), true);
  assert.equal(peutOuvrirExercicesUltimes(false), false);
  assert.equal(peutOuvrirExercicesUltimes(true), true);
});

test('Tests & Rédaction : 1 test /20 gratuit + 2 textes scientifiques U1 ; synthèses libres Pass Bac', () => {
  const sampleRecord = {
    id: 'r1',
    date: '2026-01-10',
    portee: 'unite' as const,
    uniteId: 'u1',
    labelPortee: 'الوحدة 1',
    noteSur20: 14,
    details: { connaissance: 4, methodologie: 5, redaction: 5 },
    faiblesses: [],
  };
  assert.equal(peutFaireTestReadiness({ examensReadiness: [] }, false), true);
  assert.equal(
    peutFaireTestReadiness({ examensReadiness: [sampleRecord] }, false),
    false,
  );
  assert.equal(
    peutFaireTestReadiness({ examensReadiness: [sampleRecord] }, true),
    true,
  );

  assert.equal(estTexteScientifiqueGratuit('u1'), true);
  assert.equal(estTexteScientifiqueGratuit('u4'), false);
  assert.equal(peutOuvrirTexteScientifique('u4', false), false);
  assert.equal(peutOuvrirTexteScientifique('u4', true), true);
  assert.equal(peutOuvrirSynthesesLibres(false), false);
  assert.equal(peutOuvrirSynthesesLibres(true), true);
});

test('Habitude & Urgence : 1 session 3 min/jour + pièges U1 gratuits ; mode survie + audios hors-ligne Pass Bac', () => {
  assert.equal(peutLancerSession3Min(0, false), true);
  assert.equal(peutLancerSession3Min(1, false), false);
  assert.equal(peutLancerSession3Min(5, true), true);

  assert.equal(estPiegeFakhGratuit('u1'), true);
  assert.equal(estPiegeFakhGratuit('u4'), false);
  assert.equal(peutOuvrirPiegesUnite('u4', false), false);
  assert.equal(peutOuvrirPiegesUnite('u4', true), true);

  assert.equal(peutOuvrirModeSurvie(false), false);
  assert.equal(peutOuvrirModeSurvie(true), true);
  assert.equal(peutTelechargerAudiosHorsLigne(false), false);
  assert.equal(peutTelechargerAudiosHorsLigne(true), true);
  assert.equal(estAudioUniteGratuit('u1'), true);
  assert.equal(estAudioUniteGratuit('u2'), true);
  assert.equal(estAudioUniteGratuit('u4'), false);
});

test('Validation cryptographique des codes Pass Bac 16 chars et expiration 1er juillet', () => {
  const secret = 'NODE-TEST-SECRET-KEY-FOR-PASS-BAC-0123456789';
  const support = 'EAF5-B68E';
  const codeValide = genererCodePassBac({ serial: 1, expiryYear: 2027, supportCode: support, secret });

  assert.equal(normaliserCodePassBac(codeValide.replace(/-/g, ' ').toLowerCase()), codeValide);
  assert.equal(
    verifierCodePassBac({
      code: codeValide,
      supportCode: support,
      nowMs: getExpiryTimestampMs(2027) - 1000,
      secretOverride: secret,
    }).ok,
    true,
  );
  assert.equal(
    verifierCodePassBac({
      code: '0000-0000-0000-0000',
      supportCode: support,
      nowMs: getExpiryTimestampMs(2027) - 1000,
      secretOverride: secret,
    }).ok,
    false,
  );
  assert.equal(
    verifierCodePassBac({
      code: 'INVALID',
      supportCode: support,
      nowMs: getExpiryTimestampMs(2027) - 1000,
      secretOverride: secret,
    }).ok,
    false,
  );

  assert.equal(
    estPassBacValide({ actif: true, saison: '2026-2027', expireLe: '2027-06-30' }, '2027-06-15'),
    true,
  );
  assert.equal(
    estPassBacValide({ actif: true, saison: '2026-2027', expireLe: '2027-06-30' }, '2027-07-01'),
    false,
  );
});
