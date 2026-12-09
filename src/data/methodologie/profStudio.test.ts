// اختبارات وحدة لمحركات التفاعل المتقدّم:
// 1) مختبر التحليل الحقيقي على المنحنى (evaluerAnalyseProf + رادار الكلمات الممنوعة)
// 2) تقييم صياغة المشكل العلمي (evaluerProblemeScientifique)
// 3) تقييم إعادة التحرير الوزارية الحرّة (evaluerReecritureMinisterielle)
// 4) محلّل تعليمة الباك الفوري (analyserConsigneBac)

import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  CAS_ANALYSE_PROF,
  detecterMotsInterdits,
  evaluerAnalyseProf,
  evaluerProblemeScientifique,
  evaluerReecritureMinisterielle,
} from './analyseProf';
import { analyserConsigneBac, EXEMPLES_CONSIGNES_XRAY } from './analyseurConsigne';

test('evaluerAnalyseProf donne 2.00/2.00 sur les modèles ministériels des 3 courbes BAC', () => {
  assert.equal(CAS_ANALYSE_PROF.length, 3);
  for (const cas of CAS_ANALYSE_PROF) {
    assert.equal(cas.pointsCritiques.length, 3, `3 points critiques pour ${cas.id}`);
    const res = evaluerAnalyseProf(cas, cas.modele20);
    assert.equal(res.noteTotale, 2, `modèle 20/20 doit scorer 2.00 sur ${cas.id}`);
    assert.equal(res.reussi, true);
    assert.equal(res.motsInterdits.length, 0);
  }
});

test('evaluerAnalyseProf détecte et pénalise les mots interdits BAC (المنحنى ينزل / يدل على / لأن)', () => {
  const cas = CAS_ANALYSE_PROF[0];
  const brouillonPiege = {
    definition: cas.modele20.definition,
    deconstruction:
      'نلاحظ أن المنحنى ينزل من 100% إلى 0% عند 8 µg/mL لأن الدواء يموت الإنزيم وهذا يدل على توقف البروتين.',
    relation: cas.modele20.relation,
    conclusion: cas.modele20.conclusion,
  };
  const res = evaluerAnalyseProf(cas, brouillonPiege);
  assert.ok(res.motsInterdits.length >= 3, 'doit détecter المنحنى ينزل + يدل على + يموت + لأن');
  assert.ok(res.penaliteMotsInterdits > 0);
  assert.equal(res.reussi, false);
  assert.ok(res.noteTotale < 2);
});

test('detecterMotsInterdits attrape les formulations interdites sans faux positif sur une réponse propre', () => {
  assert.equal(
    detecterMotsInterdits('تتناقص نسبة تركيب البروتين من 100% إلى 0% عند 8 µg/mL.', true).length,
    0,
  );
  assert.ok(detecterMotsInterdits('المنحنى يصعد ثم ينزل', false).length >= 1);
  assert.ok(detecterMotsInterdits('ربما الإنزيم يموت عند 60 درجة', false).length >= 2);
});

test('evaluerProblemeScientifique accepte كيف ...؟ et rejette هل ...؟', () => {
  const bon = evaluerProblemeScientifique(
    'كيف يؤثر المضاد الحيوي الريفامبيسين على تركيب البروتين عند البكتيريا؟',
    ['الريفامبيسين', 'تركيب', 'البروتين'],
  );
  assert.equal(bon.ok, true);
  assert.equal(bon.aOuvertureValide, true);
  assert.equal(bon.aPointInterrogation, true);

  const mauvaisHal = evaluerProblemeScientifique(
    'هل يؤثر الريفامبيسين على تركيب البروتين؟',
    ['الريفامبيسين', 'تركيب', 'البروتين'],
  );
  assert.equal(mauvaisHal.ok, false);
  assert.equal(mauvaisHal.aQuestionFermeeHal, true);

  const sansPoint = evaluerProblemeScientifique(
    'كيف يؤثر الريفامبيسين على تركيب البروتين',
    ['الريفامبيسين', 'تركيب', 'البروتين'],
  );
  assert.equal(sansPoint.ok, false);
  assert.equal(sansPoint.aPointInterrogation, false);
});

test('evaluerReecritureMinisterielle mesure la couverture des mots-clés et bloque les expressions interdites', () => {
  const ok = evaluerReecritureMinisterielle(
    'تتكسّر الروابط الضعيفة فتتغيّر البنية الفراغية للموقع الفعّال ولا يتشكّل المعقّد ES.',
    ['الروابط', 'البنية الفراغية', 'الموقع الفعال'],
  );
  assert.equal(ok.ok, true);
  assert.equal(ok.score, 100);

  const ko = evaluerReecritureMinisterielle(
    'الإنزيم يموت بسبب الحرارة ويدل على توقفه.',
    ['الروابط', 'البنية الفراغية', 'الموقع الفعال'],
  );
  assert.equal(ko.ok, false);
  assert.ok(ko.motsInterditsDetectes.length >= 2);
});

test('analyserConsigneBac détecte correctement tâche simple, complexe, verbe caméléon et plan', () => {
  const simple = analyserConsigneBac('سمّ البيانات المرقّمة من 1 إلى 6 في الوثيقة (1)، ثمّ حدّد مقرّ الظاهرة.');
  assert.equal(simple.typeTache, 'simple');
  assert.ok(simple.verbesDetectes.some((v) => v.id === 'v01'));
  assert.ok(simple.verbesDetectes.some((v) => v.id === 'v02'));
  assert.ok(simple.planFeuilleExamen.length >= 2);

  const complexe = analyserConsigneBac(
    'باستغلالك للوثيقة (2)، صادق على صحّة فرضياتك المقترحة حول تأثير الدواء.',
  );
  assert.equal(complexe.typeTache, 'complexe');
  assert.ok(complexe.verbesDetectes.some((v) => v.id === 'v20'));
  assert.ok(complexe.planFeuilleExamen.some((s) => s.includes('المصادقة')));

  const cameleon = analyserConsigneBac(
    'باستغلالك لمعطيات أشكال الوثيقة (2)، حدّد بدقّة آلية تفلّت الخلايا السرطانية.',
  );
  assert.equal(cameleon.typeTache, 'complexe');
  assert.ok(cameleon.alerteCameleon !== null && cameleon.alerteCameleon.includes('حِربائي'));

  const vide = analyserConsigneBac('   ');
  assert.equal(vide.scoreConfiance, 'inconnu');
  assert.equal(vide.verbesDetectes.length, 0);

  // التحقّق من كل الأمثلة السريعة الثمانية
  assert.equal(EXEMPLES_CONSIGNES_XRAY.length, 8);
  for (const ex of EXEMPLES_CONSIGNES_XRAY) {
    const res = analyserConsigneBac(ex.consigne);
    assert.equal(res.scoreConfiance, 'eleve', `confiance élevée attendue pour ${ex.id}`);
    assert.ok(res.planFeuilleExamen.length >= 2, `plan généré pour ${ex.id}`);
  }
});
