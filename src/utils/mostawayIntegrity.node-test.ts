import test from 'node:test';
import assert from 'node:assert/strict';

import { etatVierge, type Etat } from '../types';
import { UNITES, uniteDeItem } from '../data/programme';
import { resumerUniteCourante } from './accueilSimplifie';
import { construireArbreAnalyse } from './arbreAnalyse';
import { lireSauvegarde } from './backup';
import { CLES_V2, exporterDonneesV2, restaurerDonneesV2, viderDonneesV2 } from './clesV2';
import { prochaineAction } from './moteur';
import { statsActuelles } from './stats';
import { forcesFaiblesses, statsParUnite } from './statsUnite';
import { detailXp, xpDe } from './xp';

function creerEtatTest(partiel: Partial<Etat> = {}): Etat {
  return { ...etatVierge(), ...partiel };
}

test('statsUnite : une unité avec Readiness < 10/20 est marquée plusFaible et jamais plusForte', () => {
  const etat = creerEtatTest({
    examensReadiness: [
      {
        id: 'r1',
        date: '2026-12-08T10:00:00Z',
        portee: 'unite',
        uniteId: 'u4',
        labelPortee: 'دور البروتينات في الدفاع عن الذات',
        noteSur20: 4.5,
        details: { connaissance: 1, methodologie: 1.5, redaction: 2 },
        faiblesses: ['الاستجابة المناعية'],
      },
    ],
  });

  const statsU = statsParUnite(etat);
  const u4 = statsU.find((u) => u.uniteId === 'u4');
  assert.ok(u4);
  assert.equal(u4.commencee, true);
  assert.equal(u4.derniereNoteReadiness, 4.5);

  const ff = forcesFaiblesses(etat);
  assert.equal(ff.plusForte, null, 'Une unité en échec Readiness ne doit jamais être couronnée point fort');
  assert.equal(ff.plusFaible?.uniteId, 'u4');
});

test('statsUnite : avec deux unités toutes deux en échec Readiness, aucune n’est couronnée point fort', () => {
  const etat = creerEtatTest({
    examensReadiness: [
      {
        id: 'r1',
        date: '2026-12-08T10:00:00Z',
        portee: 'unite',
        uniteId: 'u1',
        labelPortee: 'تركيب البروتين',
        noteSur20: 8.5,
        details: { connaissance: 2.5, methodologie: 3, redaction: 3 },
        faiblesses: [],
      },
      {
        id: 'r2',
        date: '2026-12-08T11:00:00Z',
        portee: 'unite',
        uniteId: 'u4',
        labelPortee: 'المناعة',
        noteSur20: 3,
        details: { connaissance: 1, methodologie: 1, redaction: 1 },
        faiblesses: [],
      },
    ],
  });

  const ff = forcesFaiblesses(etat);
  assert.equal(ff.plusForte, null);
  assert.equal(ff.plusFaible?.uniteId, 'u4');
});

test('construireArbreAnalyse : compte examensReadiness et dérive les compétences + prioriteUn + uniteId', () => {
  const etat = creerEtatTest({
    examensReadiness: [
      {
        id: 'r1',
        date: '2026-12-08T10:00:00Z',
        portee: 'unite',
        uniteId: 'u4',
        labelPortee: 'دور البروتينات في الدفاع عن الذات',
        noteSur20: 6,
        details: { connaissance: 4, methodologie: 1, redaction: 1 },
        faiblesses: ['التحليل'],
      },
    ],
  });

  const arbre = construireArbreAnalyse(etat, statsActuelles(), {});
  assert.equal(arbre.competences.examensCount, 1);
  assert.equal(arbre.competences.mesurees.length, 3);
  assert.equal(arbre.competences.mesurees[0].statut, 'solide'); // 4/5 = 80%
  assert.equal(arbre.competences.mesurees[1].statut, 'fragile'); // 1/7
  assert.ok(arbre.competences.prioriteUn, 'prioriteUn doit être renseigné depuis Readiness');
  assert.equal(arbre.priorites.actionRecommandee.type, 'exercices');
  assert.equal(arbre.priorites.actionRecommandee.uniteId, 'u4');
  assert.ok(arbre.competences.methodoV2.total > 0);
});

test('cohérence inter-pages : le nombre de leçons par unité est identique entre Aujourd’hui et Mostaway', () => {
  for (const unite of UNITES) {
    const etat = creerEtatTest({
      onboarding: {
        termine: true,
        uniteDepart: unite.id,
        obstaclePrincipal: 'methodologie',
        dateConfig: '2026-12-08',
      },
    });
    const resumeHome = resumerUniteCourante(etat);
    const statMostaway = statsParUnite(etat).find((u) => u.uniteId === unite.id);
    assert.ok(statMostaway);
    assert.equal(
      resumeHome.leconsTotal,
      statMostaway.lecons,
      `Discordance de nombre de leçons sur ${unite.id}`,
    );
  }
});

test('clesV2 et backup : export, validation, restauration filtrée et effacement complet', () => {
  const store = new Map<string, string>();
  const prev = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
  try {
    store.set('kunz_methodo_v3', JSON.stringify({ pochesFaites: ['p1'] }));
    store.set('kunz_error_log_v1', JSON.stringify([{ id: 'e1' }]));
    store.set('boussole_sprint_methodo_v1', JSON.stringify({ obsolete: true }));
    store.set('cle_non_v2', 'ignored');

    const exported = exporterDonneesV2();
    assert.equal(exported.kunz_methodo_v3, JSON.stringify({ pochesFaites: ['p1'] }));
    assert.equal(exported.kunz_error_log_v1, JSON.stringify([{ id: 'e1' }]));
    assert.equal(exported.boussole_sprint_methodo_v1, undefined, 'Les clés V2 mortes ne doivent plus être exportées');
    assert.equal(exported.cle_non_v2, undefined);

    const valide = lireSauvegarde({
      version: 3,
      etat: { progression: {} },
      donneesV2: exported,
    });
    assert.ok(valide?.donneesV2);
    assert.equal(valide.donneesV2.kunz_methodo_v3, JSON.stringify({ pochesFaites: ['p1'] }));

    const invalide = lireSauvegarde({
      version: 3,
      etat: { progression: {} },
      donneesV2: { kunz_methodo_v3: 12345 },
    });
    assert.equal(invalide, null);

    viderDonneesV2();
    for (const k of CLES_V2) {
      assert.equal(store.get(k), undefined);
    }
    assert.equal(store.get('boussole_sprint_methodo_v1'), undefined, 'viderDonneesV2 nettoie aussi les anciennes clés V2');

    restaurerDonneesV2({
      kunz_methodo_v3: '{"pochesFaites":["p1","p2"]}',
      cle_intruse: 'malveillant',
    });
    assert.equal(store.get('kunz_methodo_v3'), '{"pochesFaites":["p1","p2"]}');
    assert.equal(store.get('cle_intruse'), undefined, 'Les clés hors liste blanche doivent être ignorées');
  } finally {
    (globalThis as { localStorage?: Storage }).localStorage = prev;
  }
});

test('detailXp : la somme du détail est strictement égale à xpDe pour toutes les sources (y compris bacEtapes)', () => {
  const etat = creerEtatTest({
    progression: {
      'u1-l1': {
        statut: 'terminee',
        phases: [1, 2, 3],
        minutes: 25,
        repetitions: 1,
        intervalle: 1,
        facilite: 2.5,
        derniereSession: '2026-12-08',
      },
      'u1-l2': {
        statut: 'en_cours',
        phases: [1],
        minutes: 10,
        repetitions: 0,
        intervalle: 0,
        facilite: 2.5,
        derniereSession: '2026-12-08',
      },
    },
    jalons: { u1: { fait: true, synthese: 'ملخّص' } },
    ateliers: { a1: { fait: true, ts: '2026-12-08T10:00:00Z' } },
    drills: { d1: true, d2: true },
    bacEtapes: { 's1:e1:q1': 3, 's1:e1:q2': 2, 's1:e1:q3': 0 },
    bacExercices: { 's1:e1': true },
    fakh: { f1: true, f2: true },
    fakhSeries: { fs1: true },
    minutesTotales: 65,
  });

  const lignes = detailXp(etat);
  const somme = lignes.reduce((acc, l) => acc + l.points, 0);
  const total = xpDe(etat);
  assert.equal(somme, total);
  const ligneBac = lignes.find((l) => l.id === 'bacEtape');
  assert.ok(ligneBac);
  assert.equal(ligneBac.compte, 2);
  assert.equal(ligneBac.points, 5);
});

test('moteur : prochaineAction reste alignée sur onboarding.uniteDepart (u4) même avec une leçon u1 en cours', () => {
  const u1PremierId = UNITES.find((u) => u.id === 'u1')?.lessonIds[0];
  assert.ok(u1PremierId);

  const etat = creerEtatTest({
    onboarding: {
      termine: true,
      uniteDepart: 'u4',
      obstaclePrincipal: 'methodologie',
      dateConfig: '2026-12-08',
    },
    progression: {
      [u1PremierId]: {
        statut: 'en_cours',
        phases: [1],
        minutes: 8,
        repetitions: 0,
        intervalle: 0,
        facilite: 2.5,
        derniereSession: '2026-12-08',
      },
    },
  });

  const action = prochaineAction(etat);
  assert.ok(action.type === 'nouvelle' || action.type === 'reprise');
  const uniteAction = uniteDeItem(action.item);
  assert.equal(uniteAction?.id, 'u4');
});

test('construireArbreAnalyse : renseigne derniereNoteReadiness, activitesTotal et axesBac (/5, /7, /8)', () => {
  const etat = creerEtatTest({
    examensReadiness: [
      {
        id: 'r1',
        date: '2026-12-08T10:00:00Z',
        portee: 'unite',
        uniteId: 'u4',
        labelPortee: 'دور البروتينات في الدفاع عن الذات',
        noteSur20: 11.25,
        details: { connaissance: 3.5, methodologie: 4.25, redaction: 3.5 },
        faiblesses: ['صياغة الاستنتاج'],
      },
    ],
    fakh: { f1: true, f2: true },
    bacEtapes: { 's1:e1:q1': 3 },
  });

  const arbre = construireArbreAnalyse(etat, statsActuelles(), {});
  assert.equal(arbre.racine.derniereNoteReadiness, 11.25);
  assert.ok(arbre.racine.activitesTotal >= 4);
  assert.ok(arbre.competences.axesBac);
  assert.equal(arbre.competences.axesBac.length, 3);
  assert.equal(arbre.competences.axesBac[0].code, 'ex1');
  assert.equal(arbre.competences.axesBac[0].bareme, 5);
  assert.equal(arbre.competences.axesBac[0].note, 3.5);
  assert.equal(arbre.competences.axesBac[1].code, 'ex2');
  assert.equal(arbre.competences.axesBac[1].bareme, 7);
  assert.equal(arbre.competences.axesBac[1].note, 4.25);
  assert.equal(arbre.competences.axesBac[2].code, 'ex3');
  assert.equal(arbre.competences.axesBac[2].bareme, 8);
  assert.equal(arbre.competences.axesBac[2].note, 3.5);
});

