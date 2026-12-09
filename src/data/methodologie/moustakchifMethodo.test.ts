// اختبارات وحدة حتمية لمنطق «مرافق المستكشف الصامت»، «رادار الوثيقة 15ث»،
// «خريطة التمرين 5-7-8 ولوح الأدلة»، و«بنك أفكاري للباك».

import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  basculerReviseeIdee,
  calculerBriefMoustakchifHub,
  detecterGeneralisationAbusive,
  enregistrerIdeeBacDansListe,
  filtrerIdeesBac,
  IDEES_BAC_STARTER,
  scannerPiegesRedaction,
  supprimerIdeePersonnelle,
  verifierEquilibreNormalAnormal,
} from './moustakchifMethodo';
import {
  CAS_RADAR_DOCUMENTS,
  estCasRadarComplet,
  verifierChoixPortee,
  verifierChoixVocab,
  verifierTapTemoin,
} from './radarDocument';
import {
  calculerPointsFeuille,
  calculerStatutHypotheses,
  calculerTableauPreuves,
  EXERCICES_SIMULATEUR_BAC,
} from './simulateurBacComplet';

test('scannerPiegesRedaction detects Prof. Bachir discrete bar-vs-curve trap only on barres', () => {
  const alertesBarres = scannerPiegesRedaction(
    'نلاحظ أنّ النشاط يتزايد ثم يتناقص تدريجيا في العمود 2',
    'barres',
  );
  assert.ok(alertesBarres.some((a) => a.id === 'trap-bachir-barres'));

  const alertesCourbe = scannerPiegesRedaction(
    'نلاحظ أنّ النشاط يتزايد ثم يتناقص تدريجيا مع زيادة التركيز',
    'courbe',
  );
  assert.equal(
    alertesCourbe.some((a) => a.id === 'trap-bachir-barres'),
    false,
  );
});

test('scannerPiegesRedaction flags yadoul ala and geometric curve wording', () => {
  const alertes = scannerPiegesRedaction('المنحنى ينزل وهذا يدلّ على تثبيط الإنزيم', 'courbe');
  assert.ok(alertes.some((a) => a.id === 'trap-ketfi-yadoul'));
  assert.ok(alertes.some((a) => a.id === 'trap-courbe-geometrique'));
});

test('verifierEquilibreNormalAnormal enforces Prof. Ketfi Zina normal-before-abnormal rule', () => {
  const onlyAbnormal = verifierEquilibreNormalAnormal(
    'يؤدّي الدواء والمثبّط إلى توقّف النشاط الإنزيمي نتيجة خلل في الموقع الفعّال.',
  );
  assert.equal(onlyAbnormal.equilibreOk, false);
  assert.equal(onlyAbnormal.aNormal, false);
  assert.equal(onlyAbnormal.aAnormal, true);

  const balanced = verifierEquilibreNormalAnormal(
    'في الحالة الطبيعية يرتبط الإنزيم بركيزته، أما في وجود الدواء المثبّط فيتوقّف النشاط.',
  );
  assert.equal(balanced.equilibreOk, true);
  assert.equal(balanced.aNormal, true);
  assert.equal(balanced.aAnormal, true);
});

test('detecterGeneralisationAbusive catches Prof. Ayoub exclusive/partial mismatch', () => {
  const overGen = detecterGeneralisationAbusive('يثبّط المادة A النشاط كليًا وتمامًا فقط', 'partiel');
  assert.ok(overGen);
  assert.equal(overGen?.id, 'trap-ayoub-generalisation');

  const okPartiel = detecterGeneralisationAbusive('يثبّط المادة A النشاط جزئيًا فقط دون انعدام', 'partiel');
  // كلمة «فقط» مطلقة وتُلفت الانتباه؛ أما صياغة دقيقة بدونها تمر بنجاح
  assert.ok(okPartiel);

  const cleanPartiel = detecterGeneralisationAbusive('يثبّط المادة A النشاط جزئيًا دون انعدامه', 'partiel');
  assert.equal(cleanPartiel, null);
});

test('CAS_RADAR_DOCUMENTS supports 6 distinct document types and deterministic 3-tap validation', () => {
  assert.equal(CAS_RADAR_DOCUMENTS.length, 6);
  const barCas = CAS_RADAR_DOCUMENTS.find((c) => c.typeDoc === 'barres');
  assert.ok(barCas);

  const temoin = barCas.zones.find((z) => z.estTemoin);
  const nonTemoin = barCas.zones.find((z) => !z.estTemoin);
  assert.ok(temoin && nonTemoin);

  assert.equal(verifierTapTemoin(barCas, nonTemoin.id).ok, false);
  assert.equal(verifierTapTemoin(barCas, temoin.id).ok, true);

  const piegeBachir = barCas.optionsVocab.find((v) => v.estPiegeBachir);
  const vocabBon = barCas.optionsVocab.find((v) => v.estCorrect);
  assert.ok(piegeBachir && vocabBon);
  assert.equal(verifierChoixVocab(barCas, piegeBachir.id).ok, false);
  assert.equal(verifierChoixVocab(barCas, piegeBachir.id).estPiegeBachir, true);
  assert.equal(verifierChoixVocab(barCas, vocabBon.id).ok, true);

  assert.equal(verifierChoixPortee(barCas, 'exclusif').ok, false);
  assert.equal(verifierChoixPortee(barCas, 'partiel').ok, true);

  assert.equal(estCasRadarComplet({ temoinOk: true, vocabOk: true, porteeOk: false }), false);
  assert.equal(estCasRadarComplet({ temoinOk: true, vocabOk: true, porteeOk: true }), true);
});

test('EXERCICES_SIMULATEUR_BAC covers all 3 official formats (5-7-8) with Live Evidence Board & hypothesis tracking', () => {
  const types = EXERCICES_SIMULATEUR_BAC.map((e) => e.typeBac);
  assert.deepEqual(types, ['ex1_5pts', 'ex2_7pts', 'ex3_8pts']);

  const ex3 = EXERCICES_SIMULATEUR_BAC.find((e) => e.typeBac === 'ex3_8pts');
  assert.ok(ex3);
  assert.equal(ex3.hypothesesInitiales?.length, 2);

  // قبل إكمال المرحلة 2: الفرضيتان قيد الانتظار
  const avant = calculerStatutHypotheses(ex3, ['sarin-p1']);
  assert.equal(avant.h1, 'attente');
  assert.equal(avant.h2, 'attente');

  // بعد المرحلة 2: تأكيد ف1 ونفي ف2 + دليلان في اللوح
  const apres = calculerStatutHypotheses(ex3, ['sarin-p1', 'sarin-p2']);
  assert.equal(apres.h1, 'confirmee');
  assert.equal(apres.h2, 'refutee');

  const preuves = calculerTableauPreuves(ex3, ['sarin-p1', 'sarin-p2']);
  assert.equal(preuves.length, 2);
  assert.equal(calculerPointsFeuille(ex3, ['sarin-p1', 'sarin-p2']), 1.5);
});

test('Ideas Vault helpers deduplicate, toggle reviewed, filter, and remove personal ideas safely', () => {
  const base = [...IDEES_BAC_STARTER];
  const { liste: ajout1, ajoutee } = enregistrerIdeeBacDansListe(base, {
    id: 'perso-1',
    categorie: 'pieges',
    source: 'فكرتي الشخصية',
    titre: 'تثبيط تنافسي',
    regle: 'يبقى Vmax ثابتًا ويزيد Km',
    estPersonnelle: true,
  });
  assert.equal(ajoutee, true);
  assert.equal(ajout1.length, base.length + 1);

  // منع التكرار
  const { liste: ajoutDup, ajoutee: ajoutee2 } = enregistrerIdeeBacDansListe(ajout1, {
    id: 'perso-1',
    categorie: 'pieges',
    source: 'فكرتي الشخصية',
    titre: 'تثبيط تنافسي',
    regle: 'مكرّر',
  });
  assert.equal(ajoutee2, false);
  assert.equal(ajoutDup.length, ajout1.length);

  // تحديد كمراجعة + تصفية
  const rev = basculerReviseeIdee(ajout1, 'perso-1');
  assert.equal(rev.find((i) => i.id === 'perso-1')?.revisee, true);
  assert.ok(filtrerIdeesBac(rev, 'pieges').every((i) => i.categorie === 'pieges'));

  // حذف فكرة شخصية فقط (لا تُحذف القواعد الأساسية)
  const apresSupprPerso = supprimerIdeePersonnelle(rev, 'perso-1');
  assert.equal(apresSupprPerso.length, base.length);
  const apresSupprStarter = supprimerIdeePersonnelle(apresSupprPerso, IDEES_BAC_STARTER[0].id);
  assert.equal(apresSupprStarter.length, base.length);
});

test('calculerBriefMoustakchifHub guides beginner to radarDoc first, then 5-7-8 simulator', () => {
  const b1 = calculerBriefMoustakchifHub({
    pctGlobal: 10,
    radarFaits: 0,
    radarTotal: 6,
    simFaits: 0,
    simTotal: 3,
    ideesCount: 4,
    aDiagnostic: false,
  });
  assert.equal(b1.actionVue, 'radarDoc');

  const b2 = calculerBriefMoustakchifHub({
    pctGlobal: 30,
    radarFaits: 2,
    radarTotal: 6,
    simFaits: 1,
    simTotal: 3,
    ideesCount: 6,
    aDiagnostic: false,
  });
  assert.equal(b2.actionVue, 'simulateur');
});
