// scripts/moustakchif-coach.node-test.ts
// اختبارات وحدة سريعة (node:test) للمنطق الصافي لمنظومة «المستكشف»:
// تطبيع العربية، سجل الأخطاء والإغلاق الصادق، حلقة التوصيات والتصعيد والتقاعد،
// الجسر البشري المحلي، بوابات الصمت في الدعوات، المعجم السقراطي، محرّك التوجيه
// والمحادثة السقراطية (فهم الدارجة → إخراج فصيح 100%)، شارات SM-2، وإحماء الأسئلة الثلاثة.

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
import { marquerConseilCompris, obtenirConseilRubrique } from '../src/utils/conseilRubrique.ts';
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
  relaisDuMoment,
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
import {
  cloreErreursAbsentes,
  enregistrerErreur,
  erreurDominante,
  type StorageLike,
} from '../src/utils/profilErreurs.ts';
import { calculerBadgeRappel } from '../src/utils/rappelBadges.ts';
import {
  chargerRelais,
  DELAI_SUIVI_RELAIS_MS,
  doitDemanderSuiviRelais,
  effacerRelaisDefinitivement,
  enregistrerNomRelais,
  repondreSuiviRelais,
} from '../src/utils/relaisMoustakchif.ts';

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
  assert.equal(detecterStuffing('الاستنساخ الاستنساخ الاستنساخ الترجمة الترجمة الترجمة البروتين البروتين البروتين النواة النواة'), true);
  assert.equal(detecterStuffing('يحدث الاستنساخ في النواة بتدخل إنزيم ARN بوليميراز'), false);
  assert.equal(etiquetteCorrespondanceAr(qualifierCorrespondance(0.8)), 'مطابقة قوية');
  assert.equal(etiquetteCorrespondanceAr(qualifierCorrespondance(0.45)), 'مطابقة متوسطة');
  assert.equal(etiquetteCorrespondanceAr(qualifierCorrespondance(0.15)), 'مطابقة ضعيفة');
});

test('profilErreurs: تسجيل الأخطاء المعلَنة وإغلاقها بصدق بعد 3 جلسات نظيفة', () => {
  const storage = creerStorageMemoire();
  enregistrerErreur('VERB_CONFUSION', '2026-05-01', storage);
  enregistrerErreur('VERB_CONFUSION', '2026-05-02', storage);
  const p = enregistrerErreur('CONCEPT_CONFUSION', '2026-05-02', storage);

  const dom = erreurDominante(p);
  assert.equal(dom?.code, 'VERB_CONFUSION');
  assert.equal(dom?.compte, 2);

  // جلستان بلا VERB_CONFUSION → لا يُغلق بعد
  const r1 = cloreErreursAbsentes(['CONCEPT_CONFUSION'], '2026-05-03', storage);
  assert.equal(r1.nouvellementFermees.length, 0);
  const r2 = cloreErreursAbsentes([], '2026-05-04', storage);
  assert.equal(r2.nouvellementFermees.length, 0);
  // الجلسة الثالثة النظيفة تغلق VERB_CONFUSION بصدق
  const r3 = cloreErreursAbsentes([], '2026-05-05', storage);
  assert.ok(r3.nouvellementFermees.includes('VERB_CONFUSION'));
  assert.equal(r3.profil.entrees.VERB_CONFUSION?.fermee, true);
});

test('prescriptions & relais: التتبع، انتهاء الصلاحية بعد 48h، التقاعد بعد 3 إخفاقات، والجسر البشري المحلي', () => {
  const storage = creerStorageMemoire();
  const t0 = Date.UTC(2026, 4, 1, 10, 0, 0);

  // 3 إخفاقات متتالية على نفس السبب
  const p1 = emettrePrescription('regle_2_min', 1, t0, storage);
  marquerIgnoree(p1.id, t0 + 1000, storage);

  const t1 = t0 + SILENCE_APRES_IGNORE_MS + 10_000;
  const p2 = emettrePrescription('regle_2_min', 2, t1, storage);
  // تنتهي صلاحيتها بعد 48 ساعة تلقائيًّا
  const t2 = t1 + EXPIRATION_PRESCRIPTION_MS + 1000;
  const reg2 = chargerPrescriptions(t2, storage);
  assert.equal(reg2.liste.find((x) => x.id === p2.id)?.statut, 'expiree');

  const p3 = emettrePrescription('regle_2_min', 3, t2 + 1000, storage);
  marquerIgnoree(p3.id, t2 + 2000, storage);

  const reg3 = chargerPrescriptions(t2 + 3000, storage);
  assert.equal(echecsConsecutifsParMotif(reg3).regle_2_min, 3);
  assert.ok(motifsRetires(reg3).includes('regle_2_min'));
  assert.equal(bilanBoucle(reg3).aUnMotifRetire, true);

  // الجسر البشري: تسجيل الاسم + المتابعة بعد ≥ 8 ساعات + المحو النهائي
  const nom = enregistrerNomRelais('الأستاذ كريم', t2 + 5000, storage);
  assert.equal(doitDemanderSuiviRelais(nom, t2 + 6000), false);
  assert.equal(doitDemanderSuiviRelais(nom, t2 + 5000 + DELAI_SUIVI_RELAIS_MS + 1000), true);
  const rep = repondreSuiviRelais(true, t2 + 5000 + DELAI_SUIVI_RELAIS_MS + 2000, storage);
  assert.equal(rep?.aParle, true);
  effacerRelaisDefinitivement(storage);
  assert.equal(chargerRelais(storage), null);
});

test('invitationMoustakchif: بوابات الصمت الصارمة (الليل، العمل اليوم، جلسة نشطة، التجاهل) وتصعيد الخطوة', () => {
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

  // 1) ساعات الليل (23:00) → صمت كامل
  assert.equal(estHeureNuit(23), true);
  assert.equal(estHeureNuit(6), true);
  assert.equal(estHeureNuit(10), false);
  const etatNuit = assemblerEtatEleve(etat, {
    maintenant: new Date(2026, 4, 4, 23, 15),
    storage,
  });
  assert.equal(invitationDuMoment(etatNuit, { enSessionActive: false, storage }), null);

  // 2) جلسة نشطة (امتحان/تمرين) → صمت كامل
  const etatJour = assemblerEtatEleve(etat, {
    maintenant: new Date(2026, 4, 4, 15, 0),
    storage,
  });
  assert.equal(invitationDuMoment(etatJour, { enSessionActive: true, storage }), null);

  // 3) انقطاع 3 أيام نهارًا → دعوة reprise_2_jours في المرحلة 1
  const inv1 = invitationDuMoment(etatJour, {
    enSessionActive: false,
    maintenantMs: new Date(2026, 4, 4, 15, 0).getTime(),
    storage,
  });
  assert.equal(inv1?.motif, 'reprise_2_jours');
  assert.equal(inv1?.etapeEscalade, 1);

  // 4) عمل اليوم → صمت كامل
  const etatTravaille = creerEtatBase({
    journal: ['2026-05-04'],
  });
  const eTrav = assemblerEtatEleve(etatTravaille, {
    maintenant: new Date(2026, 4, 4, 15, 0),
    storage,
  });
  assert.equal(invitationDuMoment(eTrav, { enSessionActive: false, storage }), null);

  // 5) بعد إتمام عمل فعلي تتغيّر التوصية المفتوحة إلى suivie
  const rx = emettrePrescription('reprise_2_jours', 1, Date.now(), storage);
  assert.equal(rx.statut, 'en_attente');
  assert.equal(marquerSuivie(Date.now() + 1000, storage), true);
  assert.equal(deduirePhase({ leconsTerminees: 2, leconsTotal: 40, joursSansTravail: 5, joursAvantBac: 60 }), 'creux');
  assert.equal(deduirePhase({ leconsTerminees: 2, leconsTotal: 40, joursSansTravail: 0, joursAvantBac: 15 }), 'sprint_bac');
  assert.equal(relaisDuMoment(etatJour, { enSessionActive: false, storage }), null);
});

test('glossaireMoustakchif: عقود الأفعال الـ 10، غير الممتحن فيه، المسرد الثنائي FR→AR، والحكم السقراطي', () => {
  const verbe = chercherMotGlossaire('استنتج');
  assert.equal(verbe?.type, 'verbe');
  assert.ok(verbe?.exigeAr && verbe?.interditAr);

  const hp = chercherMotGlossaire('المتمم');
  assert.equal(hp?.type, 'hors_programme');
  assert.ok(hp?.horsProgrammeNoteAr?.includes('غير ممتحن فيه'));

  const fr = chercherMotGlossaire('transcription');
  assert.equal(fr?.type, 'terme_programme');
  assert.equal(fr?.termeAr, 'الاستنساخ');

  // حكم عادل عند «لا أعرف»
  const vNsp = verdictEssai(verbe!, 'لا أعرف');
  assert.equal(vNsp.type, 'ne_sait_pas');
  // حكم عادل عند جواب صحيح
  const vOk = verdictEssai(verbe!, 'الاستنتاج هو صياغة قاعدة مختصرة ومباشرة من نتائج الوثيقة');
  assert.equal(vOk.type, 'juste');
});

test('moteurTuteurMoustakchif: فهم الدارجة → إخراج فصيح، سبرة سقراطية، مراجعاتي، وتشخيص مستواي', () => {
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
    },
  });

  // 1) الدارجة الجزائرية → ردّ فصيح 100%
  const rDarija = repondreTuteurMoustakchif('مافهمت والو منين نبدا', { etat, storage });
  assert.ok(rDarija.texteAr.includes('لا بأس'));
  assert.equal(rDarija.texteAr.includes('والو'), false);

  // 2) مصطلح علمي → سبرة سقراطية أولًا، ثم «اشرح لي» يكشف الشرح
  const rSonde = repondreTuteurMoustakchif('الاستنساخ', { etat, storage });
  assert.equal(rSonde.estSondeSocratique, true);
  assert.ok(rSonde.sujetEnAttente);

  const rExp = repondreTuteurMoustakchif('اشرح لي', {
    etat,
    sujetEnAttente: rSonde.sujetEnAttente,
    forcerExplication: true,
    storage,
  });
  assert.equal(rExp.estSondeSocratique, false);
  assert.ok(rExp.texteAr.includes('الاستنساخ') || rExp.texteAr.includes('ARNm'));

  // 3) مراجعاتي → يعرض مدرّج SM-2 الحقيقي بلا نسب حفظ مصطنعة
  const rRev = repondreTuteurMoustakchif('مراجعاتي', { etat, storage });
  assert.ok(rRev.texteAr.includes('SM-2'));
  assert.equal(rRev.texteAr.includes('%'), false);
});

test('rappelBadges, bilanRappels, conseilRubrique, historiqueChat, و 3-question warmup', () => {
  const etat = creerEtatBase({
    progression: {
      lecon_transcription: {
        statut: 'terminee',
        phases: [1, 2, 3, 4, 5, 6],
        minutes: 20,
        repetitions: 3,
        intervalle: 10,
        facilite: 2.6,
        prochaineRevision: '2026-05-15',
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

  assert.equal(calculerBadgeRappel(etat.progression.phase1_chapitres_1_2, '2026-05-04')?.etat, 'du');
  assert.equal(calculerBadgeRappel(etat.progression.lecon_transcription, '2026-05-04')?.etat, 'consolide');

  const bilan = construireBilanRappels(etat, '2026-05-04');
  assert.equal(bilan.dusAujourdhui.length, 1);
  assert.equal(bilan.consolides.length, 1);
  assert.equal(bilan.histogramme.length, 5);

  const qs = tirerTroisQuestionsRappel(etat, '2026-05-04');
  assert.equal(qs.length, 3);
  assert.equal(qs[0].lessonId, 'phase1_chapitres_1_2'); // المستحقّ اليوم يأتي أولًا
  assert.ok(qs.every((q) => q.indexCorrect >= 0 && q.indexCorrect < q.options.length));
  assert.ok(bilanDuRappelAr(3, 3).titreAr.includes('3'));

  // تدوير نصائح القسم
  const storage = creerStorageMemoire();
  const c1 = obtenirConseilRubrique('masari', '2026-05-04', storage);
  assert.ok(c1);
  marquerConseilCompris('masari', c1!.id, '2026-05-04', storage);
  assert.equal(obtenirConseilRubrique('masari', '2026-05-04', storage), null);
  const c2 = obtenirConseilRubrique('masari', '2026-05-05', storage);
  assert.ok(c2 && c2.id !== c1!.id);

  // حماية المثبّت في سجل المحادثة (50 رسالة) + التصدير والبحث
  const msgs: MessageChat[] = Array.from({ length: 55 }, (_, i) => ({
    id: `m_${i}`,
    auteur: i % 2 === 0 ? 'eleve' : 'moustakchif',
    texte: i === 0 ? 'رسالة مهمة عن الاستنساخ' : `رسالة ${i}`,
    horodatage: i,
    epingle: i === 0,
  }));
  const tronque = tronquerAvecEpingles(msgs, 50);
  assert.equal(tronque.length, 50);
  assert.equal(tronque.some((m) => m.id === 'm_0'), true);
  assert.equal(filtrerHistoriqueChat(tronque, 'الاستنساخ').length, 1);
  const bascule = basculerEpingleMessage(tronque, 'm_0', storage);
  assert.equal(bascule.find((m) => m.id === 'm_0')?.epingle, false);
  assert.ok(exporterHistoriqueTexte(tronque).includes('سجلّ محادثتي مع «المستكشف»'));
});
