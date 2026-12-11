import test from 'node:test';
import assert from 'node:assert/strict';
import { UNITES } from '../programme';
import { SUJETS_OFFICIELS } from '../sujetsOfficiels';
import {
  calculerRadarONEC,
  erreursDuesAujourdhui,
  estimerNotesParUnite,
  marquerReussiteErreurPure,
  upsertErrorLogPure,
  type ErrorLogEntry,
} from '../../utils/errorLog';
import { obtenirProfilBoussole, obtenirRappelCours20s } from './boussoleEngine';
import { obtenirStudioUnitePack } from './uniteStudioData';
import {
  CARTES_ANALYSE_INTERPRETATION_60S,
  MOULES_BAC_5,
  construireDefiAnalyse60s,
} from '../methodologie/methodeExpress';
import { etatVierge, progressionVierge, type Etat } from '../../types';

const ETAT_BASE: Etat = {
  ...etatVierge(),
  objectif: 14,
  dateBac: '2027-06-15',
  progression: {
    l1: { ...progressionVierge(), statut: 'terminee' },
    l2: { ...progressionVierge(), statut: 'terminee' },
  },
  onboarding: {
    termine: true,
    uniteDepart: 'u2',
    obstaclePrincipal: 'methodologie',
    dateConfig: '2026-10-01',
  },
};

test('errorLog: upsert, 48h spaced repetition, gradual & immediate mastery', () => {
  const t0 = 1_700_000_000_000;
  let log: ErrorLogEntry[] = [];
  log = upsertErrorLogPure(log, {
    id: 'err-doc-1',
    uniteId: 'u2',
    competence: 'documents',
    sourceType: 'bac',
    sourceId: '2026-1:2',
    titre: 'خلط بين التحليل والتفسير',
    detail: 'قدّمت سببًا علميًا داخل خطوة التحليل.',
    nowMs: t0,
  });

  assert.equal(log.length, 1);
  assert.equal(log[0].mastered, false);
  assert.equal(log[0].consecutiveSuccesses, 0);

  // قبل مرور 48 ساعة: نشط وليس مستحقًّا بعد
  const avant48h = erreursDuesAujourdhui(log, t0 + 12 * 60 * 60 * 1000);
  assert.equal(avant48h.actives.length, 1);
  assert.equal(avant48h.dues.length, 0);

  // بعد مرور 48 ساعة: يصبح مستحقًّا للمراجعة في «اليوم»
  const apres48h = erreursDuesAujourdhui(log, t0 + 49 * 60 * 60 * 1000);
  assert.equal(apres48h.dues.length, 1);

  // النجاح الأوّل يرفع العداد إلى 1 دون إتقان نهائي
  log = marquerReussiteErreurPure(log, 'err-doc-1', { nowMs: t0 + 50 * 60 * 60 * 1000 });
  assert.equal(log[0].consecutiveSuccesses, 1);
  assert.equal(log[0].mastered, false);

  // النجاح الثاني يُتقن الخطأ نهائيًّا ويزيله من الطابور النشط
  log = marquerReussiteErreurPure(log, 'err-doc-1', { nowMs: t0 + 100 * 60 * 60 * 1000 });
  assert.equal(log[0].mastered, true);
  assert.equal(erreursDuesAujourdhui(log, t0 + 200 * 60 * 60 * 1000).actives.length, 0);

  // الإتقان المباشر عند إعادة المحاولة الصحيحة من «مستواي»
  let log2 = upsertErrorLogPure([], {
    id: 'err-txt-1',
    uniteId: 'u1',
    competence: 'texte',
    sourceType: 'bac',
    sourceId: '2026-1:1',
    titre: 'نقص مشكل علمي في المقدمة',
    detail: 'يجب إنهاء المقدمة بسؤال واضح.',
    nowMs: t0,
  });
  log2 = marquerReussiteErreurPure(log2, 'err-txt-1', { immediat: true, nowMs: t0 + 1000 });
  assert.equal(log2[0].mastered, true);
});

test('errorLog: ONEC 4-competency radar & per-unit /20 estimation prioritize active error unit', () => {
  const t0 = 1_700_000_000_000;
  const log = upsertErrorLogPure(
    upsertErrorLogPure([], {
      id: 'err-u3-1',
      uniteId: 'u3',
      competence: 'documents',
      sourceType: 'bac',
      sourceId: '2026-1:2',
      titre: 'تفسير متسرّع',
      detail: 'افصل التحليل عن التفسير',
      nowMs: t0,
    }),
    {
      id: 'err-u3-2',
      uniteId: 'u3',
      competence: 'documents',
      sourceType: 'methodo',
      sourceId: 'analyse60s',
      titre: 'إهمال القيم',
      detail: 'اذكر القيم والمجالات',
      nowMs: t0,
    },
  );

  const radar = calculerRadarONEC(log, ETAT_BASE);
  assert.equal(radar.length, 4);
  const barreDocs = radar.find((b) => b.competence === 'documents');
  assert.ok(barreDocs);
  assert.equal(barreDocs.erreursActives, 2);
  assert.equal(barreDocs.actionCible, 'analyse60s');
  assert.ok(barreDocs.scorePct < 60);

  const est = estimerNotesParUnite(ETAT_BASE, log);
  assert.equal(est.parUnite.length, UNITES.length);
  assert.equal(est.priorite.uniteId, 'u3');
  assert.ok(est.plusForte.noteSur20 >= est.priorite.noteSur20);
});

test('boussoleEngine: all 6 profiles of 2026-1 & 2026-2 + dynamic fallback + 20s course bridge', () => {
  for (const sujetId of ['2026-1', '2026-2']) {
    const sujet = SUJETS_OFFICIELS.find((s) => s.id === sujetId);
    assert.ok(sujet, `Sujet ${sujetId} manquant`);
    for (const ex of sujet.exercices) {
      const profil = obtenirProfilBoussole(sujet, ex);
      if (ex.numero === 1) {
        assert.equal(profil.type, 'ex1');
        assert.equal(profil.q2Blocs.length, 3);
        assert.ok(profil.motsCles025.length >= 4);
      } else if (ex.numero === 2) {
        assert.equal(profil.type, 'ex2');
        assert.ok(profil.reperes.length >= 3);
        assert.ok(profil.analyseOptions.some((o) => o.estAnalyse));
        assert.ok(profil.analyseOptions.some((o) => o.estPiegeExplication));
      } else {
        assert.equal(profil.type, 'ex3');
        assert.equal(profil.hypotheses.length, 3);
        assert.equal(profil.syntheseSlots.length, 4);
      }
    }
  }

  // Fallback dynamique sur un sujet antérieur
  const ancien = SUJETS_OFFICIELS.find((s) => s.id !== '2026-1' && s.id !== '2026-2');
  assert.ok(ancien);
  for (const ex of ancien.exercices) {
    const p = obtenirProfilBoussole(ancien, ex);
    assert.equal(p.type, `ex${ex.numero}`);
  }

  // Pont de rappel 20s disponible pour les 11 unités
  for (const u of UNITES) {
    const r = obtenirRappelCours20s(u.id);
    assert.ok(r.condition.length > 10);
    assert.ok(r.mecanisme.length > 10);
    assert.ok(r.resultat.length > 10);
    assert.ok(r.motsCles.length >= 3);
  }
});

test('uniteStudioData: all 11 units have complete 4-block active mastery packs', () => {
  for (const u of UNITES) {
    const pack = obtenirStudioUnitePack(u.id);
    assert.equal(pack.uniteId, u.id);
    assert.equal(pack.pieges3.length, 3);
    assert.equal(pack.schemaEtiquettes.length, 4);
    assert.equal(pack.ordreEtapes.length, 4);
    assert.equal(pack.controle10.length, 2);
    assert.equal(pack.controle10[0].bareme + pack.controle10[1].bareme, 10);
    for (const etq of pack.schemaEtiquettes) {
      assert.ok(etq.choix.includes(etq.bonneEtiquette));
    }
  }
});

test('methodeExpress: all 5 templates carry real Bac Avant/Apres & 60s drill is balanced', () => {
  assert.equal(MOULES_BAC_5.length, 5);
  for (const m of MOULES_BAC_5) {
    assert.ok(m.sourceBac.length > 5);
    assert.ok(m.avant025.length > 10);
    assert.ok(m.apres100.length > 10);
  }

  assert.ok(CARTES_ANALYSE_INTERPRETATION_60S.length >= 6);
  const deck = construireDefiAnalyse60s({ uniteId: 'u1', tour: 0 });
  assert.equal(deck.length, 4);
  assert.ok(deck.some((c) => c.bonneCategorie === 'analyse'));
  assert.ok(deck.some((c) => c.bonneCategorie === 'interpretation'));
});
