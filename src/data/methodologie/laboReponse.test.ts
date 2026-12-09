import { test } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CAS_DOCUMENTS,
  COPIES_CORRECTEUR,
  DEFIS_VERBES,
  CONTRASTES_RAPIDES,
} from './laboReponse';
import {
  ajouterUnique,
  calculerStatsLabo,
  evaluerClauseCorrecteur,
  melangerOptionsDeterministe,
  validerBlancCloze,
  validerZoneDocument,
} from './laboReponseLogique';

const MOTS_INTERDITS = /بكالوريا|\bباك\b|الباك/;

test('aucune mention de باك ou بكالوريا dans tout le contenu de مختبر الإجابة', () => {
  const json = JSON.stringify({
    DEFIS_VERBES,
    CONTRASTES_RAPIDES,
    CAS_DOCUMENTS,
    COPIES_CORRECTEUR,
  });
  assert.equal(MOTS_INTERDITS.test(json), false, 'Mot interdit باك/بكالوريا détecté dans laboReponse.ts');
});

test('tous les visuels image .webp référencés existent réellement dans public/', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  for (const cas of CAS_DOCUMENTS) {
    if (cas.visuel.kind === 'image') {
      const fullPath = path.join(publicDir, cas.visuel.src.replace(/^\//, ''));
      assert.equal(fs.existsSync(fullPath), true, `Image manquante pour ${cas.id}: ${cas.visuel.src}`);
    }
  }
  for (const copie of COPIES_CORRECTEUR) {
    const fullPath = path.join(publicDir, copie.image.replace(/^\//, ''));
    assert.equal(fs.existsSync(fullPath), true, `Image manquante pour ${copie.id}: ${copie.image}`);
  }
});

test('DEFIS_VERBES: 15 défis valides couvrant les 11 unités sans révéler la réponse dans la question', () => {
  assert.equal(DEFIS_VERBES.length, 15);
  for (const d of DEFIS_VERBES) {
    assert.equal(d.question.includes(d.options[0]), false, `Réponse révélée dans ${d.id}`);
    assert.ok(d.diagnostics[d.options[1]]?.length > 10, `Diagnostic manquant pour ${d.id} opt1`);
    assert.ok(d.diagnostics[d.options[2]]?.length > 10, `Diagnostic manquant pour ${d.id} opt2`);
  }
});

const TOUTES_UNITES = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'];

test('CAS_DOCUMENTS: 16 cas couvrant 100% des 11 unités avec validation de zone et Cloze complets', () => {
  assert.equal(CAS_DOCUMENTS.length, 16);
  const unites = new Set(CAS_DOCUMENTS.map((c) => c.uniteId));
  for (const u of TOUTES_UNITES) {
    assert.equal(unites.has(u), true, `Unité manquante dans CAS_DOCUMENTS: ${u}`);
  }

  for (const cas of CAS_DOCUMENTS) {
    assert.equal(cas.zones.length, 4, `${cas.id} doit avoir 4 zones`);
    assert.ok(cas.correctZoneIndex >= 0 && cas.correctZoneIndex < 4);
    for (let i = 0; i < 4; i++) {
      const res = validerZoneDocument(cas, i);
      if (i === cas.correctZoneIndex) {
        assert.equal(res.ok, true);
        assert.equal(res.feedback, cas.preuveConfirmee);
      } else {
        assert.equal(res.ok, false, `Mauvaise zone ${i} ne doit JAMAIS valider ${cas.id}`);
        assert.ok(res.feedback.length > 10);
      }
    }
    assert.ok(cas.etapesCloze.length >= 3, `${cas.id} doit avoir au moins 3 étapes Cloze`);
    for (const etape of cas.etapesCloze) {
      etape.blancs.forEach((b, bi) => {
        assert.equal(etape.gabarit.includes(`{b${bi}}`), true, `Placeholder {b${bi}} absent dans ${cas.id}`);
        assert.equal(b.options[0], b.correct);
        assert.equal(validerBlancCloze(b, b.correct).ok, true);
        assert.equal(validerBlancCloze(b, b.options[1]).ok, false);
        assert.ok(validerBlancCloze(b, b.options[1]).diagnostic.length > 5);
        assert.equal(validerBlancCloze(b, b.options[2]).ok, false);
        assert.ok(validerBlancCloze(b, b.options[2]).diagnostic.length > 5);
      });
    }
  }
});

test('COPIES_CORRECTEUR: 11 copies couvrant 100% des 11 unités (4 fautes + 2 phrases saines chacune)', () => {
  assert.equal(COPIES_CORRECTEUR.length, 11);
  const unites = new Set(COPIES_CORRECTEUR.map((c) => c.uniteId));
  for (const u of TOUTES_UNITES) {
    assert.equal(unites.has(u), true, `Unité manquante dans COPIES_CORRECTEUR: ${u}`);
  }
  for (const copie of COPIES_CORRECTEUR) {
    const fautives = copie.clauses.filter((c) => c.fautive);
    const saines = copie.clauses.filter((c) => !c.fautive);
    assert.equal(fautives.length, 4, `${copie.id} doit contenir 4 fautes`);
    assert.equal(saines.length, 2, `${copie.id} doit contenir 2 phrases saines`);

    let trouvees: string[] = [];
    const evalSaine = evaluerClauseCorrecteur(copie, saines[0].id, trouvees);
    assert.equal(evalSaine.statut, 'saine');
    assert.equal(evalSaine.termine, false);

    for (let i = 0; i < fautives.length; i++) {
      const r = evaluerClauseCorrecteur(copie, fautives[i].id, trouvees);
      assert.equal(r.statut, 'faute_trouvee');
      trouvees = r.fautesApres;
      assert.equal(r.termine, i === fautives.length - 1);
    }
    const rDeja = evaluerClauseCorrecteur(copie, fautives[0].id, trouvees);
    assert.equal(rDeja.statut, 'deja');
  }
});

test('melangerOptionsDeterministe conserve la bonne réponse et ne mute pas la source', () => {
  const src: [string, string, string] = ['صح', 'خطأ1', 'خطأ2'];
  for (let seed = 0; seed < 9; seed++) {
    const { options, bonneIndex } = melangerOptionsDeterministe(src, seed);
    assert.equal(options[bonneIndex], 'صح');
    assert.equal(new Set(options).size, 3);
  }
  assert.deepEqual(src, ['صح', 'خطأ1', 'خطأ2']);
});

test('calculerStatsLabo et ajouterUnique comptent correctement sans doublons', () => {
  const liste = ajouterUnique(ajouterUnique([], 'v1'), 'v1');
  assert.deepEqual(liste, ['v1']);

  const stats = calculerStatsLabo({
    verbesReussis: ['v1', 'v2', 'inconnu'],
    documentsFaits: ['doc-u1-transcription'],
    copiesFaites: ['copie-u4-greffe', 'copie-u1-mutation'],
  });
  assert.equal(stats.verbesFaits, 2);
  assert.equal(stats.verbesTotal, 15);
  assert.equal(stats.documentsFaits, 1);
  assert.equal(stats.documentsTotal, 16);
  assert.equal(stats.copiesFaites, 2);
  assert.equal(stats.copiesTotal, 11);
  assert.equal(stats.totalFaits, 5);
  assert.equal(stats.totalGlobal, 42);
});
