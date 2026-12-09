import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculerHeroUniqueMethodo,
  calculerSnapshotCompteursMethodo,
  ETAPE_PAR_OUTIL_METHODO,
} from './statsMethodoUnifiees';
import {
  BUCKETS_FUITES_ONEC,
  type DiagnosticRadarFuites,
} from '../../utils/radarFuites';
import type { ResultatDiagnosticMethodo } from './kitfiVague1';

test('Methodologie stage totals always sum exactly to global total (0 mismatch)', () => {
  const snap = calculerSnapshotCompteursMethodo({
    surligneurFaits: 1,
    surligneurTotal: 8,
    tachesReussies: 2,
    tachesTotal: 8,
    cameleonsFaits: 0,
    cameleonsTotal: 6,
    verbesFaits: 3,
    verbesTotal: 10,
    radarFaits: 1,
    radarTotal: 6,
    briquesFaits: 2,
    briquesTotal: 6,
    analyseProfFaits: 0,
    analyseProfTotal: 6,
    squelettesFaits: 1,
    squelettesTotal: 6,
    clausesFaites: 2,
    clausesTotal: 8,
    conclusionsFaites: 1,
    conclusionsTotal: 6,
    validationsFaites: 0,
    validationsTotal: 6,
    documentsFaits: 2,
    documentsTotal: 11,
    studioFaits: 1,
    studioTotal: 6,
    redactionZeroFaits: 0,
    redactionZeroTotal: 8,
    schemasQuizFaits: 2,
    schemasQuizTotal: 6,
    plansDoublesFaits: 1,
    plansDoublesTotal: 5,
    rayonsXFaits: 1,
    rayonsXTotal: 6,
    tempsFaits: 0,
    tempsTotal: 5,
    traducteurFaits: 2,
    traducteurTotal: 10,
    copiesFaites: 1,
    copiesTotal: 8,
  });

  const sumStagesTotal =
    snap.parEtape.etape1.total +
    snap.parEtape.etape2.total +
    snap.parEtape.etape3.total +
    snap.parEtape.etape4.total;
  const sumStagesFaits =
    snap.parEtape.etape1.faits +
    snap.parEtape.etape2.faits +
    snap.parEtape.etape3.faits +
    snap.parEtape.etape4.faits;

  assert.equal(sumStagesTotal, snap.total);
  assert.equal(sumStagesFaits, snap.faits);
  assert.equal(Object.keys(ETAPE_PAR_OUTIL_METHODO).length, 17);
});

test('Unified Methodologie hero never contradicts itself: radar wins over diagnostic, diagnostic over starter', () => {
  const starter = calculerHeroUniqueMethodo(null, null);
  assert.equal(starter.source, 'starter');
  assert.equal(starter.cibleVue, 'diagnostic');

  const diagMock: ResultatDiagnosticMethodo = {
    scoreTotal: 4,
    totalQuestions: 8,
    scoresParEtape: {
      etape1: { juste: 0, total: 2 },
      etape2: { juste: 1, total: 2 },
      etape3: { juste: 2, total: 2 },
      etape4: { juste: 1, total: 2 },
    },
    etapeFaible: 'etape1',
    outilPrioritaire: 'surligneur',
    titreConseil: 'تفكيك التعليمة قبل البدء',
    conseilAction: 'حدّد الكلمات المفتاحية أولًا.',
    dateIso: '2026-12-09',
  };
  const fromDiag = calculerHeroUniqueMethodo(null, diagMock);
  assert.equal(fromDiag.source, 'diagnostic');
  assert.equal(fromDiag.cibleVue, 'surligneur');

  const metaFuite = BUCKETS_FUITES_ONEC.analyse_vs_interpretation;
  const radarMock: DiagnosticRadarFuites = {
    estDebutant: false,
    totalFuitesActives: 3,
    perteEstimeeSur20: 1.5,
    topFuites: [
      {
        meta: metaFuite,
        occurrences: 2,
        reparations: 0,
        poidsActif: 2,
        perteEstimee: 1.25,
      },
    ],
    toutesLesFuites: [],
    ciblePrincipale: metaFuite,
    messageRadar: 'اختبار',
  };
  const fromRadar = calculerHeroUniqueMethodo(radarMock, diagMock);
  assert.equal(fromRadar.source, 'radar');
  assert.equal(fromRadar.cibleVue, metaFuite.vueCible);
  assert.equal(fromRadar.pointsVal, '-1.25 ن');
});
