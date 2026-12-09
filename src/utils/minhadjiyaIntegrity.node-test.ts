// اختبارات الوحدة الشاملة لمنهجية البوصلة (node:test):
// تغطّي بوابة الثقة: صيّاد الفخاخ (P0)، الاتساق البيداغوجي، جدول وقت الباك الموحّد،
// محرّر الجملة بلا فخاخ، القاموس السريع الـ 26 فعلًا، وخريطة GPS الموحّدة.

import assert from 'node:assert/strict';
import test from 'node:test';

import { AUDIO_MOURCHID } from '../data/audioMourchid';
import { chercherMotGlossaire } from '../data/glossaireMoustakchif';
import { calculerRepartitionTempsBac } from '../data/methodologie/gestionTempsBac';
import { VERBES_ADAIYA_26 } from '../data/methodologie/kitfiMethodo';
import {
  CAS_VALIDATION_PROGRESSIVE,
  calculerResultatDiagnostic,
} from '../data/methodologie/kitfiVague1';
import {
  CAS_REDACTION_ZERO_PIEGE,
  evaluerRedactionZeroPiege,
} from '../data/methodologie/redactionZeroPiege';
import {
  calculerCarteGpsMethodo,
  calculerStatsMethodoUnifiees,
  CIBLE_BAC_PAR_ATELIER,
} from '../data/methodologie/statsMethodoUnifiees';
import { SUJETS_OFFICIELS } from '../data/sujetsOfficiels';
import {
  compterFakhGlobal,
  evaluerJugementFakh,
  formaterCompteurFakh,
} from './fakh';
import { allouerTemps } from './simulation';

test('P0 Fakh: جدول الحقيقة الكامل لـ evaluerJugementFakh + صياغة العدّاد', () => {
  // جملة صحيحة (enonceVrai = true)
  const vraiSurVrai = evaluerJugementFakh(true, true);
  assert.equal(vraiSurVrai.bon, true, 'صحيح على جملة صحيحة => صواب');
  assert.equal(vraiSurVrai.xpGagne, 2);

  const fakhSurVrai = evaluerJugementFakh(false, true);
  assert.equal(fakhSurVrai.bon, false, 'فخّ على جملة صحيحة => خطأ');
  assert.equal(fakhSurVrai.xpGagne, 0);

  // جملة فخّ (enonceVrai = false)
  const fakhSurFakh = evaluerJugementFakh(false, false);
  assert.equal(fakhSurFakh.bon, true, 'فخّ على جملة فخّ => صواب');
  assert.equal(fakhSurFakh.xpGagne, 2);

  const vraiSurFakh = evaluerJugementFakh(true, false);
  assert.equal(vraiSurFakh.bon, false, 'صحيح على جملة فخّ => خطأ');
  assert.equal(vraiSurFakh.xpGagne, 0);

  assert.equal(formaterCompteurFakh(0, 8), '0 من 8 فخاخ مكشوفة');
  assert.equal(formaterCompteurFakh(3, 8), '3 من 8 فخاخ مكشوفة');

  const stats = compterFakhGlobal();
  assert.ok(stats.totalPhrases >= 80, `عدد الجمل يجب أن يكون >= 80 (${stats.totalPhrases})`);
  assert.ok(
    stats.totalPiegesOfficiels >= 15,
    `عدد الفخاخ يجب أن يكون >= 15 (${stats.totalPiegesOfficiels})`,
  );
});

test('الاتساق البيداغوجي: قاعدة فعل «حلّل» بلا «يدلّ على» أو «الدلالة المباشرة» في كل المصادر', () => {
  const cap1 = AUDIO_MOURCHID.find((c) => c.categorie === 'methodo');
  assert.ok(cap1, 'الكبسولة الصوتية الأولى للمنهجية موجودة');
  assert.ok(
    !cap1.texteAr.includes('أو الدلالة المباشرة') && !cap1.texteAr.includes('وهذا يدلّ على'),
    'نص كبسولة التحليل لا يجوز أن يعلّم «أو الدلالة المباشرة» داخل حلّل',
  );

  const verbeAnalyser = VERBES_ADAIYA_26.find((v) => v.verbe === 'حلّل');
  assert.ok(verbeAnalyser);
  assert.ok(
    verbeAnalyser.roleExact.includes('بدون «يدلّ على»'),
    'قاموس الأفعال الـ 26 ينص صراحة على منع «يدلّ على» داخل حلّل',
  );

  const glAnalyser = chercherMotGlossaire('حلّل');
  assert.ok(glAnalyser && glAnalyser.type === 'verbe');
  assert.ok(
    !glAnalyser.exigeAr?.includes('دلالة مباشرة'),
    'القاموس السريع لا يعطي قاعدة مناقضة في فعل حلّل',
  );
});

test('توحيد ميزانية وقت بكالوريا علوم تجريبية (45 + 75 + 105 + 45 = 270 د)', () => {
  const rep = calculerRepartitionTempsBac('se', 0);
  assert.equal(rep.dureeTotaleMin, 270);
  const somme = rep.tranches.reduce((acc, t) => acc + t.minutesAjustees, 0);
  assert.equal(somme, 270);
  assert.equal(rep.tranches.find((t) => t.id === 'ex1')?.minutesAjustees, 45);
  assert.equal(rep.tranches.find((t) => t.id === 'ex2')?.minutesAjustees, 75);
  assert.equal(rep.tranches.find((t) => t.id === 'ex3')?.minutesAjustees, 105);

  const sujet578 = SUJETS_OFFICIELS.find(
    (s) =>
      s.exercices.length === 3 &&
      s.exercices[0].bareme === 5 &&
      s.exercices[1].bareme === 7 &&
      s.exercices[2].bareme === 8,
  );
  assert.ok(sujet578, 'موضوع باك قياسي 5/7/8 موجود');
  const alloc = allouerTemps(sujet578, 270);
  assert.equal(alloc[0].minutes, 45);
  assert.equal(alloc[1].minutes, 75);
  assert.equal(alloc[2].minutes, 105);
});

test('محرّر الجملة بلا فخاخ: النص المبدئي غير المعدّل يحصل على 0/4 قبل التعديل', () => {
  for (const cas of CAS_REDACTION_ZERO_PIEGE) {
    const resInit = evaluerRedactionZeroPiege(cas, cas.brouillonPiegeInitial);
    assert.equal(resInit.scoreSur4, 0, `${cas.id}: 0/4 قبل أي تعديل`);
    assert.equal(resInit.estValide20, false);

    const resModele = evaluerRedactionZeroPiege(cas, cas.modeleMinisteriel);
    assert.equal(resModele.scoreSur4, 4, `${cas.id}: النموذج الوزاري يأخذ 4/4`);
    assert.equal(resModele.estValide20, true);
  }
});

test('البيانات التجريبية المهيكلة في المصادقة التدريجية + القاموس السريع يغطي الـ 26 فعلًا', () => {
  const rifa = CAS_VALIDATION_PROGRESSIVE.find((c) => c.id === 'val-rifamycine');
  assert.ok(
    rifa?.etapes.some((e) => (e.tableauResultats?.lignes.length ?? 0) >= 3),
    'جدول الريفامبيسين مهيكل',
  );

  const sarin = CAS_VALIDATION_PROGRESSIVE.find((c) => c.id === 'val-sarin');
  assert.ok(
    sarin?.etapes.some((e) => (e.tableauResultats?.lignes.length ?? 0) >= 2),
    'جدول السارين مهيكل',
  );

  // أفعال إضافية من الـ 26 لم تكن في القائمة القديمة ذات الـ 10 أفعال
  for (const terme of ['صنّف', 'رتّب', 'أثبت', 'اطرح مشكلاً علميًا', 'أنجز مخططًا تحصيليًا']) {
    const entree = chercherMotGlossaire(terme);
    assert.ok(entree && entree.type === 'verbe', `القاموس السريع يجب أن يتعرّف على «${terme}»`);
  }
});

test('خريطة GPS الموحّدة والإحصاء الموحّد (140 معلمًا = مجموع المراحل الـ 4 بدقّة) + جسور الباك', () => {
  const stats = calculerStatsMethodoUnifiees();
  assert.equal(stats.total, 140);
  assert.equal(stats.faits, 0);

  const gpsAvant = calculerCarteGpsMethodo(null);
  assert.equal(gpsAvant.estDiagnostic, true);
  assert.equal(gpsAvant.cibleVue, 'diagnostic');

  const diag = calculerResultatDiagnostic({
    'diag-e1-1': 'b',
    'diag-e1-2': 'a',
    'diag-e2-1': 'a', // خطأ في الخطوة 2
    'diag-e2-2': 'b', // خطأ في الخطوة 2
    'diag-e3-1': 'b',
    'diag-e3-2': 'b',
    'diag-e4-1': 'b',
    'diag-e4-2': 'a',
  });
  const gpsApres = calculerCarteGpsMethodo(diag);
  assert.equal(gpsApres.estDiagnostic, false);
  assert.equal(gpsApres.cibleVue, diag.outilPrioritaire);

  assert.ok(CIBLE_BAC_PAR_ATELIER.analyseProf.sujetId, 'جسر الباك مربوط بورشة التحليل');
});
