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

test('Zero-Clutter Law 1 & 4: Methodologie hub has 1 hero, no duplicate radar/filiere/quote/PassBac bloat', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync('src/components/Methodologie.tsx', 'utf8');

  assert.match(src, /calculerSnapshotCompteursMethodo/);
  assert.match(src, /calculerHeroUniqueMethodo/);
  assert.match(src, /<FocusShell/);
  assert.doesNotMatch(src, /CarteRadarFuites/, 'Duplicate radar hero must stay deleted');
  assert.doesNotMatch(src, /علّمتني العلوم الطبيعية/, 'Motivational quote banner must stay deleted');
  assert.doesNotMatch(src, /filiere-exam-strip/, 'Filiere toggle belongs in Settings, not Methodologie hub');
  assert.doesNotMatch(src, /افتح بـ Pass Bac/, 'Never duplicate Pass Bac badge + button on workshop rows');

  const reglagesSrc = readFileSync('src/components/ReglagesParcours.tsx', 'utf8');
  assert.match(reglagesSrc, /settings-filiere-card/);
  assert.match(reglagesSrc, /btn-filiere-\$\{f\}/);
  assert.match(reglagesSrc, /\['se',\s*'math'\]/);
});

test('Zero-Clutter Law 2 & 3: Active tools run distraction-free inside FocusShell with zero tutorial clutter', async () => {
  const { readFileSync } = await import('node:fs');
  const focusShellTools = [
    'src/components/Fakh.tsx',
    'src/components/Sprint3Min.tsx',
    'src/components/ExamenReadiness.tsx',
    'src/components/ExamBlanc.tsx',
    'src/components/Exercices.tsx',
    'src/components/LaboratoireCuriosite.tsx',
    'src/components/Mindmap.tsx',
    'src/components/BaniTexteScientifique.tsx',
    'src/components/SyntheseLibre.tsx',
  ];

  for (const file of focusShellTools) {
    const src = readFileSync(file, 'utf8');
    assert.match(src, /<FocusShell/, `${file} must wrap active sessions in FocusShell`);
  }

  const sujetsSrc = readFileSync('src/components/SujetsOfficiels.tsx', 'utf8');
  assert.match(sujetsSrc, /data-focus-shell="true"/);

  const laboSrc = readFileSync('src/components/LaboratoireCuriosite.tsx', 'utf8');
  assert.doesNotMatch(laboSrc, /ETAPES_SIMPLES/, '3-step tutorial clutter must stay deleted in interactive lab');
  assert.match(laboSrc, /uniteInitiale/, 'Interactive lab must pre-select student active lycée unit');

  const validationSrc = readFileSync('src/components/methodologie/AtelierValidationProgressive.tsx', 'utf8');
  assert.doesNotMatch(validationSrc, /علّمتني العلوم الطبيعية/);
});

