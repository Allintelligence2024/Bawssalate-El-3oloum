// Pure node:test unit tests for BAC adoption upgrades:
// 1. Offline Scientific Essay Grader (analyseTexteScientifique)
// 2. Optional /20 BAC Readiness Exam engine (readinessEngine)
// 3. YouTube Companion 5-min anti-illusion check (youtubeCompanion)
// 4. Mid-year onboarding adaptation in moteur & plan30Jours

import test from 'node:test';
import assert from 'node:assert/strict';
import { etatVierge, type Etat } from '../types';
import { CHEMIN, uniteDeItem } from '../data/programme';
import { SUJETS_TEXTE_SCIENTIFIQUE } from '../data/textesScientifiques';
import {
  analyserTexteScientifique,
  extraireConceptsDepuisModele,
} from './analyseTexteScientifique';
import {
  calculerResultatReadiness,
  calculerTendanceReadiness,
  composerExamenReadiness,
} from './readinessEngine';
import {
  composerYoutubeCheck,
  evaluerYoutubeCheck,
} from './youtubeCompanion';
import {
  itemVerrouille,
  positionClasse,
  prochainItem,
} from './moteur';
import { genererPlan30JoursScience } from './plan30Jours';

function etatMidYear(uniteDepart = 'u3'): Etat {
  return {
    ...etatVierge(),
    onboarding: {
      termine: true,
      uniteDepart,
      obstaclePrincipal: 'methodologie',
      dateConfig: '2026-12-04T10:00:00Z',
    },
  };
}

// ───────────── 1. Offline Scientific Essay Grader ─────────────

test('analyseTexteScientifique scores a complete model essay >= 4.25/5 with full 4-part structure and 0.25 precision', () => {
  const sujet = SUJETS_TEXTE_SCIENTIFIQUE[0]; // u1: التعبير المورثي
  const rapport = analyserTexteScientifique(sujet.modeleComplet, sujet.concepts, {
    exigerStructureComplete: true,
  });

  assert.equal(rapport.estHachou, false);
  assert.equal(rapport.structure.introduction, true);
  assert.equal(rapport.structure.probleme, true);
  assert.equal(rapport.structure.corps, true);
  assert.equal(rapport.structure.conclusion, true);
  assert.equal(rapport.structureComplete, true);
  assert.ok(rapport.presents >= sujet.concepts.length - 1, `Expected almost all concepts matched, got ${rapport.presents}/${sujet.concepts.length}`);
  assert.ok(rapport.noteEstimeeSur5 >= 4.25, `Expected model essay >= 4.25/5, got ${rapport.noteEstimeeSur5}`);
  assert.equal((rapport.noteEstimeeSur5 * 4) % 1, 0, 'Score must be in 0.25 increments');
});

test('analyseTexteScientifique catches missing problem question & conclusion and detects Latin symbols (ARNm, ADN, AUG)', () => {
  const sujet = SUJETS_TEXTE_SCIENTIFIQUE[0];
  const textePartiel =
    'يتمّ الاستنساخ داخل النواة بإنزيم ARN بوليميراز لتركيب ARNm الذي ينتقل إلى الهيولى للترجمة عند الريبوزوم بدءا من AUG.';
  const rapport = analyserTexteScientifique(textePartiel, sujet.concepts, {
    exigerStructureComplete: true,
  });

  assert.equal(rapport.structure.probleme, false, 'Missing question mark should flag probleme=false');
  assert.equal(rapport.structure.conclusion, false, 'Missing conclusion marker should flag conclusion=false');
  assert.equal(rapport.structureComplete, false);
  const arnm = rapport.concepts.find((c) => c.id === 'arnm');
  assert.equal(arnm?.present, true, 'Should detect Latin symbol ARNm');
  assert.ok(rapport.conseilsAr.some((c) => c.includes('المشكل')));
  assert.ok(rapport.conseilsAr.some((c) => c.includes('خلاصة')));
});

test('analyseTexteScientifique caps keyword-stuffing lists at <= 1.5/5', () => {
  const sujet = SUJETS_TEXTE_SCIENTIFIQUE[0];
  const hachou = 'ADN، النواة، الاستنساخ، بوليميراز، ARNm، الترجمة، الهيولى، الريبوزوم، AUG، ARNt، روابط ببتيدية، أحماض أمينية';
  const rapport = analyserTexteScientifique(hachou, sujet.concepts, {
    exigerStructureComplete: true,
  });

  assert.equal(rapport.estHachou, true, 'Comma-separated keyword stuffing must be flagged');
  assert.ok(rapport.noteEstimeeSur5 <= 1.5, `Stuffing must cap score <= 1.5, got ${rapport.noteEstimeeSur5}`);
});

test('analyseTexteScientifique respects near-negation (does not credit negated concept unless accepteNegation)', () => {
  const concepts = [
    { id: 'c1', labelAr: 'تركيب البروتين', termes: ['الاستنساخ'] },
    { id: 'c2', labelAr: 'الإنزيم لا يُستهلك', termes: ['يستهلك'], accepteNegation: true },
  ];
  const texte = 'في هذه المرحلة لا يتم الاستنساخ أبدا، والإنزيم لا يستهلك أثناء التفاعل الحيوي.';
  const rapport = analyserTexteScientifique(texte, concepts, { exigerStructureComplete: false });

  assert.equal(rapport.concepts.find((c) => c.id === 'c1')?.present, false);
  assert.equal(rapport.concepts.find((c) => c.id === 'c2')?.present, true);
});

test('extraireConceptsDepuisModele extracts usable scientific concepts from free-synthesis model lines', () => {
  const modele = [
    'ينسخ إنزيم ARN بوليميراز جزيئة ARNm داخل النواة انطلاقًا من السلسلة المستنسخة للـ ADN.',
    'الإنزيم وسيط حيوي لا يُستهلك أثناء التفاعل ويملك موقعًا فعّالًا متكاملًا مع الركيزة.',
  ];
  const concepts = extraireConceptsDepuisModele(modele);
  assert.equal(concepts.length, 2);
  assert.equal(concepts[0].accepteNegation, false);
  assert.equal(concepts[1].accepteNegation, true);
  assert.ok(concepts[0].termes.some((t) => t === 'ARN' || t === 'ARNm' || t === 'ADN'));
});

// ───────────── 2. Optional /20 BAC Readiness Engine ─────────────

test('composerExamenReadiness creates valid 5/7/8 structure for unit, trimestre, and global scopes', () => {
  for (const portee of ['unite', 'trimestre', 'global'] as const) {
    const sujet = composerExamenReadiness(portee, portee === 'unite' ? 'u3' : undefined);
    assert.equal(sujet.questionsConnaissance.length, 3);
    assert.equal(sujet.questionsMethodologie.length, 7);
    assert.equal(sujet.questionsRaisonnement.length, 4);
    assert.ok(sujet.miniTexte.concepts.length >= 4);
    const totalBareme =
      sujet.questionsConnaissance.reduce((s, q) => s + q.bareme, 0) +
      3.5 +
      sujet.questionsMethodologie.reduce((s, q) => s + q.bareme, 0) +
      sujet.questionsRaisonnement.reduce((s, q) => s + q.bareme, 0);
    assert.equal(totalBareme, 20, `Total barème for ${portee} must equal 20`);
  }
});

test('calculerResultatReadiness scores perfect vs empty exams accurately in 0.25 increments and diagnoses top 2 weaknesses', () => {
  const sujet = composerExamenReadiness('unite', 'u3');

  // Empty answers -> low score + top 2 weaknesses
  const resVide = calculerResultatReadiness(sujet, {}, '', '2026-12-04T12:00:00Z');
  assert.equal(resVide.record.noteSur20, 0);
  assert.equal(resVide.record.faiblesses.length, 2);

  // All correct QCM + model essay -> high score near 20/20
  const allCorrect: Record<string, number> = {};
  for (const q of [
    ...sujet.questionsConnaissance,
    ...sujet.questionsMethodologie,
    ...sujet.questionsRaisonnement,
  ]) {
    allCorrect[q.id] = q.correctIndex;
  }
  const resParfait = calculerResultatReadiness(
    sujet,
    allCorrect,
    sujet.miniTexte.modeleComplet,
    '2026-12-05T12:00:00Z',
  );
  assert.ok(resParfait.record.noteSur20 >= 19, `Expected >= 19/20, got ${resParfait.record.noteSur20}`);
  assert.equal((resParfait.record.noteSur20 * 4) % 1, 0);
  assert.equal(resParfait.record.details.methodologie, 7);
  assert.equal(resParfait.record.details.redaction, 8);

  const tendance = calculerTendanceReadiness([resVide.record, resParfait.record]);
  assert.equal(tendance.total, 2);
  assert.equal(tendance.premiereNote, 0);
  assert.equal(tendance.derniereNote, resParfait.record.noteSur20);
  assert.equal(tendance.delta, resParfait.record.noteSur20);
});

// ───────────── 3. YouTube Companion Check ─────────────

test('composerYoutubeCheck builds 5 questions for every unit u1..u11 and distinguishes solide vs illusion', () => {
  for (let i = 1; i <= 11; i++) {
    const uid = `u${i}`;
    const session = composerYoutubeCheck(uid);
    assert.equal(session.uniteId, uid);
    assert.equal(session.questions.length, 5, `Unit ${uid} must have 5 YouTube check questions`);
    assert.ok(session.questions.some((q) => q.type === 'piege'));
    assert.ok(session.questions.some((q) => q.type === 'verbe'));
  }

  const sessionU3 = composerYoutubeCheck('u3');
  const bonnes: Record<string, number> = {};
  sessionU3.questions.forEach((q) => {
    bonnes[q.id] = q.correctIndex;
  });
  const solide = evaluerYoutubeCheck(sessionU3, bonnes);
  assert.equal(solide.verdict, 'solide');
  assert.equal(solide.score, 5);
  assert.equal(solide.pointsARevoir.length, 0);

  const fausses: Record<string, number> = {};
  sessionU3.questions.forEach((q, idx) => {
    fausses[q.id] = idx < 2 ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
  });
  const illusion = evaluerYoutubeCheck(sessionU3, fausses);
  assert.equal(illusion.verdict, 'illusion');
  assert.equal(illusion.score, 2);
  assert.equal(illusion.pointsARevoir.length, 3);
});

// ───────────── 1b. All 6 official model essays pass without false-positive stuffing ─────────────

test('All 6 official SUJETS_TEXTE_SCIENTIFIQUE model essays score >= 4.25/5 with full structure', () => {
  for (const sujet of SUJETS_TEXTE_SCIENTIFIQUE) {
    const r = analyserTexteScientifique(sujet.modeleComplet, sujet.concepts, {
      exigerStructureComplete: true,
    });
    assert.equal(r.estHachou, false, `Model essay ${sujet.id} should never trigger stuffing`);
    assert.equal(r.structureComplete, true, `Model essay ${sujet.id} should have complete 4-part structure`);
    assert.ok(r.noteEstimeeSur5 >= 4.25, `Model essay ${sujet.id} scored ${r.noteEstimeeSur5}/5 (< 4.25)`);
  }
});

// ───────────── 4. Mid-Year Onboarding in moteur & plan30Jours ─────────────

test('Mid-year student starting at u3 unlocks first u3 lesson, directs prochainItem to u3, and removes guilt copy', () => {
  const etat = etatMidYear('u3');
  const firstU3 = CHEMIN.find((c) => uniteDeItem(c)?.id === 'u3');
  assert.ok(firstU3, 'u3 must exist in CHEMIN');

  assert.equal(itemVerrouille(etat, firstU3), false, 'First lesson of chosen mid-year unit u3 must be unlocked');
  const next = prochainItem(etat);
  assert.ok(next, 'prochainItem must return an item');
  assert.equal(uniteDeItem(next)?.id, 'u3', 'prochainItem must target chosen unit u3 instead of September u1');

  const pos = positionClasse(etat);
  assert.equal(pos.statut, 'aligne', 'Mid-year student on current unit should never be marked retard');
  assert.ok(!pos.texteAr.includes('تأخّرت'), `No guilt copy allowed, got: ${pos.texteAr}`);

  const plan = genererPlan30JoursScience(etat, '2026-12-06');
  const premierJourEtude = plan.jours.find((j) => j.actionType === 'lecon' || j.actionType === 'revision');
  assert.ok(premierJourEtude, 'Plan must generate a study day');
  assert.equal(
    premierJourEtude.uniteId,
    'u3',
    `First study day of 30-day plan should prioritize u3, got ${premierJourEtude.uniteId}`,
  );
});
