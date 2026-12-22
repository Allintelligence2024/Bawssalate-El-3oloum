// src/utils/sprintV3.node-test.ts
// اختبارات وحدوية سريعة (node:test) للتحقّق من سلامة السبرينت V3:
//   - سجلّ المفاتيح الموحّد (storageRegistry) + مطابقة XP للورشات V2
//   - العقل التكيّفي الموحّد (moteurSessionJour: عيان / لاباس / في الفورمة × وحدة الليسي × تسرّب الجاهزية)
//   - وضع الإنقاذ من 4 خطوات (examenDemain: الصوت + 5 فخاخ + الوثائق + النص العلمي + التخزين المحلّي)
//   - بطاقات المشاركة للجيل Z (cartePartage: لا نقطة محرجة < 10/20 + بطاقة تحدّي فخّ الباك)

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { UNITE_PAR_ID, leconsDeUnite } from '../data/programme';
import type { Etat } from '../types';
import {
  CLES_V2,
  exporterDonneesV2,
  restaurerDonneesV2,
  viderDonneesV2,
} from './storageRegistry';
import { enregistrerCartePoche } from './methodoStore';
import { detailXp, xpDe } from './xp';
import { calculerSessionJour, detecterTopFuiteReadiness } from './moteurSessionJour';
import {
  CLE_SURVIE_EXAMEN,
  cleSessionSurvie,
  composerPlanExamenDemain,
  estimerPointsProteges,
  lireProgressionSurvie,
  sauverProgressionSurvie,
} from './examenDemain';
import {
  creerDonneesCarteDefiPiege,
  creerDonneesCarteFierteReadiness,
} from './cartePartage';

function creerMemoireLocale() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };
}

function etatBase(): Etat {
  return {
    version: 2,
    nom: 'أمين',
    progression: {},
    jalons: {},
    journal: [],
    minutesTotales: 0,
    revisions: 0,
    seancesComptees: 0,
    notes: [],
  };
}

describe('Sprint V3 — Bloc 1 : Socle de Vérité Unique', () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: Storage }).localStorage =
      creerMemoireLocale() as unknown as Storage;
  });

  it('leconsDeUnite renvoie exactement les leçons uniques de chaque unité', () => {
    const u4 = UNITE_PAR_ID['u4'];
    const lecons = leconsDeUnite(u4);
    assert.ok(lecons.length > 0);
    assert.equal(new Set(lecons).size, lecons.length);
  });

  it('storageRegistry inclut boussole_survie_examen_v1 et les clés V3, exporte/restaure/vide et remonte dans xpDe/detailXp', () => {
    assert.ok(CLES_V2.includes(CLE_SURVIE_EXAMEN));
    assert.ok(CLES_V2.includes('kunz_methodo_v3'));

    const etat = etatBase();
    assert.equal(xpDe(etat), 0);

    enregistrerCartePoche('p1', 0.5, 0.5);
    enregistrerCartePoche('p2', 1.0, 0.5);
    localStorage.setItem(CLE_SURVIE_EXAMEN, JSON.stringify({ u3: { etapeCourante: 'bilan' } }));

    const details = detailXp(etat);
    const ligneV3 = details.find((d) => d.id === 'methodoV3');
    assert.ok(ligneV3, 'detailXp doit exposer une ligne pour kunz_methodo_v3');
    assert.equal(ligneV3.points, 30);
    assert.equal(
      xpDe(etat),
      details.reduce((s, d) => s + d.points, 0),
    );

    const exporte = exporterDonneesV2();
    assert.ok(exporte['kunz_methodo_v3']);
    assert.ok(exporte[CLE_SURVIE_EXAMEN]);
    viderDonneesV2();
    assert.equal(xpDe(etat), 0);
    restaurerDonneesV2(exporte);
    assert.equal(xpDe(etat), 30);
  });
});

describe('Sprint V3 — Bloc 2 : Cerveau Unique Adaptatif', () => {
  it('عيان lance audio + 3 فخاخ sur l’unité du lycée (ex. u4)', () => {
    const u4 = UNITE_PAR_ID['u4'];
    const session = calculerSessionJour({
      energie: 'fatigue',
      uniteLycee: u4,
      etat: etatBase(),
    });
    assert.equal(session.action.type, 'audio_et_fakh');
    assert.equal(session.action.uniteId, 'u4');
    if (session.action.type === 'audio_et_fakh') {
      assert.equal(session.action.limitePieges, 3);
    }
    assert.ok(session.titre.includes(u4.titre));
  });

  it('لاباس cible التجميع بالبطاقات quand Readiness détecte une fuite Ex2/Ex3, sinon خريطة ذهنية', () => {
    const u4 = UNITE_PAR_ID['u4'];
    const sansExam = calculerSessionJour({
      energie: 'moyen',
      uniteLycee: u4,
      etat: etatBase(),
    });
    assert.equal(sansExam.action.type, 'mindmap');
    assert.equal(sansExam.action.uniteId, 'u4');

    const etatAvecFuite: Etat = {
      ...etatBase(),
      examensReadiness: [
        {
          id: 'r1',
          date: '2026-04-01',
          portee: 'unite',
          uniteId: 'u4',
          labelPortee: u4.titre,
          noteSur20: 7.5,
          details: { connaissance: 4, methodologie: 1.5, redaction: 2 },
          faiblesses: ['استغلال الوثائق'],
        },
      ],
    };
    const fuite = detecterTopFuiteReadiness(etatAvecFuite, 'u4');
    assert.ok(fuite);
    assert.equal(fuite.axe, 'ex2');

    const avecFuite = calculerSessionJour({
      energie: 'moyen',
      uniteLycee: u4,
      etat: etatAvecFuite,
    });
    assert.equal(avecFuite.action.type, 'briques');
    assert.equal(avecFuite.action.uniteId, 'u4');
  });

  it('في الفورمة lance Readiness (/20) si non mesuré ou < 12, sinon Sujets officiels du Bac', () => {
    const u4 = UNITE_PAR_ID['u4'];
    const debutant = calculerSessionJour({
      energie: 'forme',
      uniteLycee: u4,
      etat: etatBase(),
    });
    assert.equal(debutant.action.type, 'readiness');
    assert.equal(debutant.action.uniteId, 'u4');

    const etatSolide: Etat = {
      ...etatBase(),
      examensReadiness: [
        {
          id: 'r2',
          date: '2026-04-02',
          portee: 'unite',
          uniteId: 'u4',
          labelPortee: u4.titre,
          noteSur20: 14.25,
          details: { connaissance: 4, methodologie: 5, redaction: 5.25 },
          faiblesses: [],
        },
      ],
    };
    const solide = calculerSessionJour({
      energie: 'forme',
      uniteLycee: u4,
      etat: etatSolide,
    });
    assert.equal(solide.action.type, 'sujetsBac');
  });
});

describe('Sprint V3 — Bloc 3 : Mode Survie 4 étapes & persistance', () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: Storage }).localStorage =
      creerMemoireLocale() as unknown as Storage;
  });

  it('compose un plan complet de 25 min avec audio de l’unité, 5 pièges, documents SVG et texte', () => {
    const plan = composerPlanExamenDemain(['u3'], 4, 'ce_soir');
    assert.equal(plan.dureeEstimeeMin, 25);
    assert.ok(plan.audioUnite, 'u3 doit avoir une capsule audio dédiée');
    assert.equal(plan.questionsPieges.length, 5);
    assert.ok(plan.questionsDocuments.length >= 1);
    assert.ok(plan.sujetTexte.titre.length > 0);
    assert.ok(plan.resumeClefs.length > 0);
  });

  it('sauvegarde et relit la progression de survie et calcule les points protégés', () => {
    const cle = cleSessionSurvie(['u3']);
    sauverProgressionSurvie({
      cle,
      uniteIds: ['u3'],
      horizon: 'ce_soir',
      seed: 4,
      etapeCourante: 'documents',
      etapesFaites: { audio: true, pieges: true },
      repPieges: { q1: 0 },
      repDocs: {},
      texte: '',
      misAJourLe: '2026-04-05T22:00:00Z',
    });

    const relue = lireProgressionSurvie(['u3']);
    assert.ok(relue);
    assert.equal(relue.etapeCourante, 'documents');
    assert.equal(relue.etapesFaites.audio, true);
    assert.equal(
      estimerPointsProteges({ audioFait: true, okPieges: 4, okDocs: 2, noteTexteSur5: 3.5 }),
      8.25,
    );
  });
});

describe('Sprint V3 — Bloc 5 : Cartes de partage Gen Z sans complexe', () => {
  it('ne montre jamais un score humiliant < 10/20 sur la carte de fierté Readiness', () => {
    const carteBasse = creerDonneesCarteFierteReadiness({
      noteSur20: 4.5,
      labelPortee: 'النشاط الإنزيمي',
      connaissance: 1.5,
      methodologie: 1,
      redaction: 2,
    });
    assert.equal(carteBasse.variante, 'victoire');
    assert.ok(!carteBasse.scorePrincipal.includes('/ 20'));
    assert.ok(carteBasse.scorePrincipal.includes('ن مضمونة'));

    const carteHaute = creerDonneesCarteFierteReadiness({
      noteSur20: 15.25,
      labelPortee: 'النشاط الإنزيمي',
      connaissance: 4.5,
      methodologie: 5.25,
      redaction: 5.5,
    });
    assert.equal(carteHaute.scorePrincipal, '15.25 / 20');
  });

  it('construit une carte Défi Piège du Bac pour Fakh', () => {
    const carte = creerDonneesCarteDefiPiege({
      enonce: 'الـ ARNm يبقى داخل النواة بعد الاستنساخ.',
      uniteTitre: 'الوحدة 1 · تركيب البروتين',
      lecon: 'الاستنساخ',
    });
    assert.equal(carte.variante, 'defi_piege');
    assert.ok(carte.titreAr.includes('90%'));
    assert.ok(carte.enoncePiegeAr?.includes('ARNm'));
  });
});
