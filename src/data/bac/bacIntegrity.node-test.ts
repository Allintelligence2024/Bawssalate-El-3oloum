// اختبارات نزاهة السجلّ الرسمي للبكالوريا (src/data/bac/) + منطق الحلقات (/20) وطقس 23:00 (node:test)

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNITE_PAR_ID } from '../programme';
import { corrigeDe } from '../sujetsCorriges';
import { figuresDe } from '../figuresSujets';
import {
  ANNEES_PUBLIEES,
  NOMBRE_SUJETS_ARCHIVES,
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_ARCHIVES,
  SUJETS_PUBLIES,
  SUJETS_TOUS,
  arrondirQuartPoint,
  calculerBilanEpisodesSujet,
  calculerNoteEpisode,
  calculerResumeEpisodesGlobal,
  cleEpisodeBac,
  getSujetParId,
  getSujetsParAnnee,
  getSujetsParUnite,
  type ScoreEpisodeBac,
} from './index';
import { DEFIS_DOCUMENTS_BAC, choisirDefiDocumentInitial } from './defisDocuments';
import {
  SEQUENCES_BIOLOGIQUES_23H,
  construireRituel23h,
  evaluerSequence23h,
} from '../../utils/session23h';

describe('Registre canonique Bac (src/data/bac/)', () => {
  it('sépare strictement les 8 sujets publiés (2023–2026) des archives (< 2023) sans doublon', () => {
    assert.equal(SUJETS_PUBLIES.length, 8);
    assert.equal(NOMBRE_SUJETS_PUBLIES, 8);
    assert.equal(NOMBRE_SUJETS_ARCHIVES, SUJETS_ARCHIVES.length);
    assert.equal(SUJETS_PUBLIES.length + SUJETS_ARCHIVES.length, SUJETS_TOUS.length);
    assert.deepEqual(ANNEES_PUBLIEES, [2026, 2025, 2024, 2023]);

    const idsPublies = new Set(SUJETS_PUBLIES.map((s) => s.id));
    assert.equal(idsPublies.size, SUJETS_PUBLIES.length, 'Doublon détecté dans SUJETS_PUBLIES');

    for (let i = 0; i < SUJETS_PUBLIES.length; i++) {
      const s = SUJETS_PUBLIES[i];
      assert.ok(s.annee >= 2023 && s.annee <= 2026, `Année hors 2023–2026 : ${s.id}`);
      if (i > 0) {
        assert.ok(
          SUJETS_PUBLIES[i - 1].annee >= s.annee,
          `SUJETS_PUBLIES n'est pas trié du plus récent au plus ancien (${SUJETS_PUBLIES[i - 1].id} -> ${s.id})`,
        );
      }
    }

    for (const a of SUJETS_ARCHIVES) {
      assert.ok(a.annee < 2023, `Archive avec année >= 2023 : ${a.id}`);
      assert.equal(idsPublies.has(a.id), false, `Chevauchement publié/archive : ${a.id}`);
    }
  });

  it('vérifie que chaque sujet publié totalise 5 + 7 + 8 = 20 points, référence des unités valides et possède son corrigé officiel', () => {
    for (const sujet of SUJETS_PUBLIES) {
      assert.equal(sujet.exercices.length, 3, `${sujet.id} doit avoir 3 exercices`);
      const baremes = sujet.exercices.map((ex) => ex.bareme);
      assert.deepEqual(baremes, [5, 7, 8], `Barème inattendu pour ${sujet.id}`);
      const somme = baremes.reduce((a, b) => a + b, 0);
      assert.equal(somme, 20);

      for (const ex of sujet.exercices) {
        assert.ok(ex.unites.length > 0, `${sujet.id} e${ex.numero} sans unité`);
        for (const u of ex.unites) {
          assert.ok(UNITE_PAR_ID[u], `Unité invalide « ${u} » dans ${sujet.id} e${ex.numero}`);
        }
      }

      const corrige = corrigeDe(sujet.id);
      assert.ok(corrige, `Corrigé manquant pour le sujet publié ${sujet.id}`);
      assert.equal(corrige.exercices.length, 3, `Corrigé incomplet pour ${sujet.id}`);
      for (const exCor of corrige.exercices) {
        const totalIndicateurs = exCor.parties.reduce(
          (acc, p) => acc + p.reponses.reduce((s, r) => s + r.attendu.length, 0),
          0,
        );
        assert.ok(
          totalIndicateurs > 0,
          `Aucun indicateur 0.25 ن dans le corrigé de ${sujet.id} e${exCor.numero}`,
        );
      }

      assert.equal(getSujetParId(sujet.id)?.id, sujet.id);
    }

    assert.equal(getSujetsParAnnee(2026).length, 2);
    assert.ok(getSujetsParUnite('u1').length > 0);
  });

  it('vérifie que tous les défis « تحدّي وثيقة باك (5 د) » pointent vers des figures officielles réelles', () => {
    assert.ok(DEFIS_DOCUMENTS_BAC.length >= 6);
    for (const defi of DEFIS_DOCUMENTS_BAC) {
      assert.ok(getSujetParId(defi.sujetId), `Sujet inexistant ${defi.sujetId} pour ${defi.id}`);
      assert.ok(UNITE_PAR_ID[defi.uniteId], `Unité inexistante ${defi.uniteId} pour ${defi.id}`);
      const figs = figuresDe(defi.sujetId);
      assert.ok(
        figs.some((f) => f.cle === defi.figureCle),
        `Figure « ${defi.figureCle} » introuvable dans figuresDe('${defi.sujetId}')`,
      );
      // nouveau format 3 étapes
      assert.ok(defi.etape1Pin.cibles.length >= 1 && defi.etape1Pin.cibles.length <= 2, `${defi.id} etape1 cibles`);
      assert.equal(defi.etape2Assemblage.trous.length, 3, `${defi.id} etape2 trous`);
      for (const t of defi.etape2Assemblage.trous) {
        assert.equal(t.choix.length, 3);
        assert.equal(t.choix.filter((c)=>c.correct).length, 1);
      }
      const segs = defi.etape3StyloRouge.lignes.flat();
      assert.equal(segs.filter((x)=>x.estFautif).length, 1, `${defi.id} un seul segment fautif`);
      assert.equal(defi.etape3StyloRouge.corrections.length, 2);
      assert.equal(defi.etape3StyloRouge.corrections.filter((c)=>c.correct).length, 1);
      assert.ok(defi.redactionModele.length > 20);
      assert.ok(defi.ideeBac.length > 10);
    }
    assert.equal(choisirDefiDocumentInitial('u4').uniteId, 'u4');
  });

  it('aucune chaîne « 30 موضوع » ou NOMBRE_SUJETS_OFFICIELS ne subsiste dans les écrans Bac / Pass Bac, et zéro mascotte dans UnitReelCard', () => {
    const fichiersPass = [
      'src/components/Ana.tsx',
      'src/components/ModalPassBac.tsx',
      'src/components/SalleExamen.tsx',
      'src/components/Tadarobati.tsx',
    ];
    for (const chemin of fichiersPass) {
      const contenu = readFileSync(new URL(`../../../${chemin}`, import.meta.url), 'utf8');
      assert.equal(
        contenu.includes('30 موضوع'),
        false,
        `${chemin} contient encore un nombre codé en dur « 30 موضوع »`,
      );
      assert.equal(
        contenu.includes('NOMBRE_SUJETS_OFFICIELS'),
        false,
        `${chemin} importe encore NOMBRE_SUJETS_OFFICIELS (30) au lieu de NOMBRE_SUJETS_PUBLIES (8)`,
      );
    }

    const unitReel = readFileSync(
      new URL('../../../src/components/masari/UnitReelCard.tsx', import.meta.url),
      'utf8',
    );
    assert.equal(unitReel.includes('ExplorerMascotSvg'), false, 'UnitReelCard ne doit plus inclure ExplorerMascotSvg');
    assert.equal(unitReel.includes('mascotte.webp'), false, 'UnitReelCard ne doit plus inclure mascotte.webp');
    assert.equal(unitReel.includes('UnitArt3D'), false, 'UnitReelCard ne doit plus inclure UnitArt3D');
    assert.equal(unitReel.includes('LessonNodeSvg'), false, 'UnitReelCard ne doit plus inclure LessonNodeSvg');
  });
});

describe('Calcul des épisodes Bac (ت1 /5 · ت2 /7 · ت3 /8 -> /20)', () => {
  it('arrondit au quart de point (0.25) et borne correctement la note d’épisode', () => {
    assert.equal(arrondirQuartPoint(3.12), 3);
    assert.equal(arrondirQuartPoint(3.13), 3.25);
    assert.equal(calculerNoteEpisode(0, 10, 5), 0);
    assert.equal(calculerNoteEpisode(10, 10, 5), 5);
    assert.equal(calculerNoteEpisode(5, 10, 7), 3.5);
    assert.equal(calculerNoteEpisode(12, 10, 8), 8);
  });

  it('additionne indépendamment ت1 + ت2 + ت3 sur /20 et agrège le résumé global', () => {
    const sujet = SUJETS_PUBLIES[0];
    const scores: Record<string, ScoreEpisodeBac> = {
      [cleEpisodeBac(sujet.id, 1)]: {
        sujetId: sujet.id,
        exercice: 1,
        note: 4.25,
        bareme: 5,
        coches: 5,
        totalIndicateurs: 6,
        majLe: '2026-12-11T10:00:00.000Z',
      },
      [cleEpisodeBac(sujet.id, 2)]: {
        sujetId: sujet.id,
        exercice: 2,
        note: 5.5,
        bareme: 7,
        coches: 8,
        totalIndicateurs: 10,
        majLe: '2026-12-11T10:05:00.000Z',
      },
      [cleEpisodeBac(sujet.id, 3)]: {
        sujetId: sujet.id,
        exercice: 3,
        note: 6.75,
        bareme: 8,
        coches: 9,
        totalIndicateurs: 11,
        majLe: '2026-12-11T10:10:00.000Z',
      },
    };

    const bilan = calculerBilanEpisodesSujet(sujet, scores);
    assert.equal(bilan.episodesFaits, 3);
    assert.equal(bilan.totalBareme, 20);
    assert.equal(bilan.totalNote, 16.5);

    const resume = calculerResumeEpisodesGlobal(scores);
    assert.equal(resume.episodesFaits, 3);
    assert.equal(resume.sujetsEntames, 1);
    assert.equal(resume.sujetsComplets, 1);
    assert.equal(resume.meilleureNote20, 16.5);
  });
});

describe('Logique du rituel 23h (عيّان · 3 د)', () => {
  it('couvre les 11 unités (u1..u11) avec 3 pièges + 1 séquence de 4 étapes mélangées', () => {
    const unites = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'];
    for (const u of unites) {
      assert.ok(SEQUENCES_BIOLOGIQUES_23H[u], `Séquence 23h manquante pour ${u}`);
      const rituel = construireRituel23h(u);
      assert.equal(rituel.uniteId, u);
      assert.equal(rituel.pieges.length, 3, `Attendu 3 pièges pour ${u}`);
      assert.equal(rituel.sequence.etapes.length, 4, `Attendu 4 étapes pour ${u}`);
      assert.deepEqual([...rituel.ordreMelange].sort(), [0, 1, 2, 3]);
    }
  });

  it('évalue correctement l’ordre biologique [0, 1, 2, 3]', () => {
    assert.equal(evaluerSequence23h([0, 1, 2, 3]), true);
    assert.equal(evaluerSequence23h([0, 2, 1, 3]), false);
    assert.equal(evaluerSequence23h([0, 1, 2]), false);
  });
});
