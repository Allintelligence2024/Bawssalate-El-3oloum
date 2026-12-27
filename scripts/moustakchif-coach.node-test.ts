// scripts/moustakchif-coach.node-test.ts
// اختبارات وحدة سريعة (node:test) للمنطق الصافي لمنظومة بوصلة التوجيه («المستكشف»).

import assert from 'node:assert/strict';
import test from 'node:test';
import { chercherMotGlossaire, verdictEssai } from '../src/data/glossaireMoustakchif.ts';
import type { Etat } from '../src/types.ts';
import {
  detecterStuffing,
  etiquetteCorrespondanceAr,
  normalizeAr,
  qualifierCorrespondance,
  tokenAffirme,
} from '../src/utils/arabeNormalisation.ts';
import { construireBilanRappels } from '../src/utils/bilanRappelsCoach.ts';
import { CLE_ERROR_LOG } from '../src/utils/errorLog.ts';
import { assemblerEtatEleve, deduirePhase } from '../src/utils/etatEleve.ts';
import {
  basculerEpingleMessage,
  exporterHistoriqueTexte,
  filtrerHistoriqueChat,
  tronquerAvecEpingles,
  type MessageChat,
} from '../src/utils/historiqueChat.ts';
import {
  bilanDuRappelAr,
  estHeureNuit,
  invitationDuMoment,
  tirerTroisQuestionsRappel,
} from '../src/utils/invitationMoustakchif.ts';
import { repondreTuteurMoustakchif } from '../src/utils/moteurTuteurMoustakchif.ts';
import {
  bilanBoucle,
  chargerPrescriptions,
  echecsConsecutifsParMotif,
  emettrePrescription,
  EXPIRATION_PRESCRIPTION_MS,
  marquerIgnoree,
  marquerSuivie,
  motifsRetires,
  SILENCE_APRES_IGNORE_MS,
} from '../src/utils/prescriptions.ts';
import type { StorageLike } from '../src/utils/profilErreurs.ts';
import { calculerBadgeRappel } from '../src/utils/rappelBadges.ts';

function creerStorageMemoire(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function creerEtatBase(overrides: Partial<Etat> = {}): Etat {
  return {
    version: 1,
    nom: 'أمين',
    objectif: 16,
    dateBac: '2026-06-14',
    progression: {},
    jalons: {},
    notes: [],
    carnet: [],
    journal: [],
    drills: {},
    revisions: 0,
    ...overrides,
  };
}

test('arabeNormalisation: تطبيع العربية، كشف النفي القريب، حشو الكلمات، ووسم المطابقة', () => {
  assert.equal(normalizeAr('الِاسْتِنْسَاخُ'), 'الاستنساخ');
  assert.equal(normalizeAr('أَفعالٌ إِنتاجِيَّة'), 'افعال انتاجيه');
  assert.equal(tokenAffirme('العملية تعتمد على السبب والآلية', 'السبب'), true);
  assert.equal(tokenAffirme('الوصف لا يذكر السبب إطلاقا', 'السبب'), false);
  assert.equal(
    detecterStuffing(
      'الاستنساخ الاستنساخ الاستنساخ الترجمة الترجمة الترجمة البروتين البروتين البروتين النواة النواة',
    ),
    true,
  );
  assert.equal(
    detecterStuffing('يحدث الاستنساخ في النواة بتدخل إنزيم ARN بوليميراز'),
    false,
  );
  assert.equal(etiquetteCorrespondanceAr(qualifierCorrespondance(0.8)), 'مطابقة قوية');
  assert.equal(etiquetteCorrespondanceAr(qualifierCorrespondance(0.45)), 'مطابقة متوسطة');
  assert.equal(etiquetteCorrespondanceAr(qualifierCorrespondance(0.15)), 'مطابقة ضعيفة');
});

test('prescriptions: التتبع، انتهاء الصلاحية بعد 48h، التصعيد بعد 3 تجاهلات، والتقاعد النهائي بعد الإخفاق الرابع', () => {
  const storage = creerStorageMemoire();
  const t0 = Date.UTC(2026, 4, 1, 10, 0, 0);

  const p1 = emettrePrescription('reprise_2_jours', 1, t0, storage);
  marquerIgnoree(p1.id, t0 + 1000, storage);

  const t1 = t0 + SILENCE_APRES_IGNORE_MS + 10_000;
  const p2 = emettrePrescription('reprise_2_jours', 2, t1, storage);
  const t2 = t1 + EXPIRATION_PRESCRIPTION_MS + 1000;
  const reg2 = chargerPrescriptions(t2, storage);
  assert.equal(reg2.liste.find((x) => x.id === p2.id)?.statut, 'expiree');

  const p3 = emettrePrescription('reprise_2_jours', 2, t2 + 1000, storage);
  marquerIgnoree(p3.id, t2 + 2000, storage);

  // 3 إخفاقات → إجراء 60 ثانية وليس تقاعدًا بعد
  const reg3 = chargerPrescriptions(t2 + 3000, storage);
  assert.equal(echecsConsecutifsParMotif(reg3).reprise_2_jours, 3);
  assert.equal(motifsRetires(reg3).includes('reprise_2_jours'), false);

  // الإخفاق الرابع → تقاعد نهائي
  const t3 = t2 + SILENCE_APRES_IGNORE_MS + 10_000;
  const p4 = emettrePrescription('reprise_2_jours', 3, t3, storage);
  marquerIgnoree(p4.id, t3 + 1000, storage);

  const reg4 = chargerPrescriptions(t3 + 2000, storage);
  assert.equal(echecsConsecutifsParMotif(reg4).reprise_2_jours, 4);
  assert.ok(motifsRetires(reg4).includes('reprise_2_jours'));
  assert.equal(bilanBoucle(reg4).aUnMotifRetire, true);
});

test('invitationMoustakchif: بوابات الصمت الصارمة وتوجيه الخطأ الأول من kunz_error_log_v1', () => {
  const storage = creerStorageMemoire();
  const etat = creerEtatBase({
    dateBac: '2026-06-14',
    journal: ['2026-05-01'],
    progression: {
      lecon_transcription: {
        statut: 'terminee',
        phases: [1, 2, 3, 4, 5, 6],
        minutes: 20,
        repetitions: 1,
        intervalle: 3,
        facilite: 2.5,
        prochaineRevision: '2026-05-04',
      },
    },
  });

  assert.equal(estHeureNuit(23), true);
  assert.equal(estHeureNuit(6), true);
  assert.equal(estHeureNuit(10), false);
  const etatNuit = assemblerEtatEleve(etat, {
    maintenant: new Date(2026, 4, 4, 23, 15),
    storage,
  });
  assert.equal(invitationDuMoment(etatNuit, { enSessionActive: false, storage }), null);

  const etatJour = assemblerEtatEleve(etat, {
    maintenant: new Date(2026, 4, 4, 15, 0),
    storage,
  });
  assert.equal(invitationDuMoment(etatJour, { enSessionActive: true, storage }), null);

  const inv1 = invitationDuMoment(etatJour, {
    enSessionActive: false,
    maintenantMs: new Date(2026, 4, 4, 15, 0).getTime(),
    storage,
  });
  assert.equal(inv1?.motif, 'reprise_2_jours');
  assert.equal(inv1?.etapeEscalade, 1);

  // خطأ واحد في kunz_error_log_v1
  const stErr = creerStorageMemoire();
  stErr.setItem(
    CLE_ERROR_LOG,
    JSON.stringify([
      {
        id: 'e1',
        uniteId: 'u1',
        competence: 'consigne',
        sourceType: 'bac',
        sourceId: '2026-1:e1:q1',
        titre: 'خلط فعل أدائي',
        detail: 'تفصيل',
        nextReviewAt: 0,
        consecutiveSuccesses: 0,
        mastered: false,
        createdAt: Date.now(),
      },
    ]),
  );
  const eErr = assemblerEtatEleve(creerEtatBase(), {
    maintenant: new Date(2026, 4, 4, 15, 0),
    storage: stErr,
  });
  const invErr = invitationDuMoment(eErr, {
    enSessionActive: false,
    maintenantMs: new Date(2026, 4, 4, 15, 0).getTime(),
    storage: stErr,
  });
  assert.equal(invErr?.motif, 'fuite_erreur');
  assert.equal(invErr?.cible.kind, 'methodo');

  const rx = emettrePrescription('reprise_2_jours', 1, Date.now(), storage);
  assert.equal(rx.statut, 'en_attente');
  assert.equal(marquerSuivie(Date.now() + 1000, storage), true);
  assert.equal(
    deduirePhase({ leconsTerminees: 2, leconsTotal: 40, joursSansTravail: 5, joursAvantBac: 60 }),
    'creux',
  );
  assert.equal(
    deduirePhase({ leconsTerminees: 2, leconsTotal: 40, joursSansTravail: 0, joursAvantBac: 15 }),
    'sprint_bac',
  );
});

test('glossaireMoustakchif & moteurTuteurMoustakchif & rappelBadges & historiqueChat', () => {
  const verbe = chercherMotGlossaire('استنتج');
  assert.equal(verbe?.type, 'verbe');
  assert.equal(verdictEssai(verbe!, 'لا أعرف').type, 'ne_sait_pas');

  const storage = creerStorageMemoire();
  const etat = creerEtatBase({
    progression: {
      lecon_transcription: {
        statut: 'terminee',
        phases: [1, 2, 3, 4, 5, 6],
        minutes: 25,
        repetitions: 2,
        intervalle: 6,
        facilite: 2.5,
        prochaineRevision: '2026-05-01',
      },
      phase1_chapitres_1_2: {
        statut: 'terminee',
        phases: [1, 2, 3, 4, 5, 6],
        minutes: 15,
        repetitions: 1,
        intervalle: 1,
        facilite: 2.5,
        prochaineRevision: '2026-05-01',
      },
    },
  });

  const rDarija = repondreTuteurMoustakchif('مافهمت والو منين نبدا', { etat, storage });
  assert.ok(rDarija.texteAr.includes('لا بأس'));

  assert.equal(calculerBadgeRappel(etat.progression.phase1_chapitres_1_2, '2026-05-04')?.etat, 'du');
  const bilan = construireBilanRappels(etat, '2026-05-04');
  assert.equal(bilan.dusAujourdhui.length, 2);

  const qs = tirerTroisQuestionsRappel(etat, '2026-05-04');
  assert.equal(qs.length, 3);
  assert.ok(bilanDuRappelAr(3, 3).titreAr.includes('3'));

  const msgs: MessageChat[] = Array.from({ length: 55 }, (_, i) => ({
    id: `m_${i}`,
    auteur: i % 2 === 0 ? 'eleve' : 'moustakchif',
    texte: i === 0 ? 'رسالة مهمة عن الاستنساخ' : `رسالة ${i}`,
    horodatage: i,
    epingle: i === 0,
  }));
  const tronque = tronquerAvecEpingles(msgs, 50);
  assert.equal(tronque.length, 50);
  assert.equal(filtrerHistoriqueChat(tronque, 'الاستنساخ').length, 1);
  const bascule = basculerEpingleMessage(tronque, 'm_0', storage);
  assert.equal(bascule.find((m) => m.id === 'm_0')?.epingle, false);
  assert.ok(exporterHistoriqueTexte(tronque).includes('سجلّ محادثتي مع «بوصلة العلوم»'));
});
