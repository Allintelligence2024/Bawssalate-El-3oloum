// اختبارات وحدة (node:test) لمحرّكات الجيل الثاني V2:
//   1) رادار تسرب النقاط (Point-Leak Radar — 6 سلال أخطاء وزارية ONEC)
//   2) الحزام 2 — تركيب لبنات الإجابة العلمية باللمس (Tap-to-Assemble Sentence Blocks)
//   3) تقطيع الأفعال الأدائية وإشارات الاستغلال لورقة X-Ray السياقية
//   4) تصحيح ورقة تلميذ 11/20 ← 18.5/20 داخل ورشة الأشعّة

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUCKETS_FUITES_ONEC,
  ORDRE_BUCKETS,
  ajouterFuiteDansStore,
  ajouterReparationDansStore,
  calculerRadarFuites,
  classerErreurEnBucket,
  creerStockageRadarVide,
} from './radarFuites';
import {
  DEFIS_BRIQUES_REPONSE,
  validerAssemblageBriques,
} from '../data/methodologie/briquesReponse';
import {
  segmenterConsigneXRay,
  trouverFicheVerbeParId,
} from './xrayConsigneSegments';
import {
  COPIES_ELEVES_11_SUR_20,
  calculerNoteCopieEleve,
} from '../data/methodologie/copieEleve11Sur20';

describe('V2 Point-Leak Radar (رادار تسرب النقاط)', () => {
  it('définit exactement les 6 catégories universelles ONEC avec pistes et ateliers cibles', () => {
    assert.equal(ORDRE_BUCKETS.length, 6);
    assert.equal(Object.keys(BUCKETS_FUITES_ONEC).length, 6);
    for (const id of ORDRE_BUCKETS) {
      const b = BUCKETS_FUITES_ONEC[id];
      assert.ok(b.titreCourt.length > 0);
      assert.ok(b.pisteCible.length > 0);
      assert.ok(b.vueCible.length > 0);
      assert.ok(b.perteParSujetBase > 0);
      assert.ok(b.plafondPerte >= b.perteParSujetBase);
    }
  });

  it('retourne un état de départ propre quand aucune erreur n’est encore enregistrée', () => {
    const resume = calculerRadarFuites(creerStockageRadarVide());
    assert.equal(resume.estDebutant, true);
    assert.equal(resume.topFuites.length, 0);
    assert.equal(resume.perteEstimeeSur20, 0);
    assert.ok(resume.messageRadar.includes('ابدأ'));
  });

  it('classe les fuites par perte estimée et réduit le poids après réparation', () => {
    let store = creerStockageRadarVide();
    store = ajouterFuiteDansStore(store, 'analyse_vs_interpretation', 'bac', 'خطأ 1');
    store = ajouterFuiteDansStore(store, 'analyse_vs_interpretation', 'briques', 'خطأ 2');
    store = ajouterFuiteDansStore(store, 'analyse_vs_interpretation', 'session3min', 'خطأ 3');
    store = ajouterFuiteDansStore(store, 'temoin_et_chiffres', 'fakh', 'خطأ 4');

    const avant = calculerRadarFuites(store);
    assert.equal(avant.estDebutant, false);
    assert.equal(avant.ciblePrincipale.id, 'analyse_vs_interpretation');
    assert.equal(avant.topFuites.length, 2);
    assert.ok(avant.perteEstimeeSur20 >= 1.5);
    assert.ok(avant.messageRadar.includes('أنت تخسر تقريبًا'));

    // بعد 4 تمارين إصلاح ناجحة في نفس السلة يقلّ النزيف تلقائيًّا
    let storeRepare = store;
    for (let i = 0; i < 4; i += 1) {
      storeRepare = ajouterReparationDansStore(storeRepare, 'analyse_vs_interpretation');
    }
    const apres = calculerRadarFuites(storeRepare);
    assert.ok(apres.perteEstimeeSur20 < avant.perteEstimeeSur20);
  });

  it('classifie correctement les erreurs courantes dans les bonnes catégories', () => {
    assert.equal(
      classerErreurEnBucket('حلّل', 'خلطت بين التحليل والتفسير في المنحنى'),
      'analyse_vs_interpretation',
    );
    assert.equal(
      classerErreurEnBucket('قارن', 'نسيت الشاهد والأرقام والوحدة'),
      'temoin_et_chiffres',
    );
    assert.equal(
      classerErreurEnBucket('نص علمي', 'نسيت المشكل العلمي والخاتمة في النص العلمي'),
      'lacunes_texte_scientifique',
    );
    assert.equal(
      classerErreurEnBucket('صياغة', 'كتبت الإنزيم يموت ويتخرب بالدارجة'),
      'formulation_non_scientifique',
    );
  });
});

describe('V2 Belt 2 — Briques de réponse par toucher (تركيب اللبنات)', () => {
  it('couvre les 4 compétences clés du Bac SVT avec briques justes et briques pièges', () => {
    assert.equal(DEFIS_BRIQUES_REPONSE.length, 4);
    const competences = DEFIS_BRIQUES_REPONSE.map((d) => d.competence);
    assert.deepEqual(competences, ['حلّل', 'فسّر', 'صادق', 'نص علمي']);
    for (const defi of DEFIS_BRIQUES_REPONSE) {
      const justes = defi.briques.filter((b) => !b.estPiege);
      const pieges = defi.briques.filter((b) => Boolean(b.estPiege));
      assert.equal(justes.length, defi.ordreExact.length);
      assert.ok(justes.length >= 4, `${defi.id} doit avoir au moins 4 briques justes`);
      assert.ok(pieges.length >= 2, `${defi.id} doit avoir au moins 2 briques pièges`);
      for (const p of pieges) {
        assert.ok(p.raisonPiege && p.raisonPiege.length > 5);
        assert.ok(p.bucketFuite);
      }
    }
  });

  it('attribue 20/20 pour le bon assemblage ordonné et détecte les pièges ou le désordre', () => {
    const defiAnalyse = DEFIS_BRIQUES_REPONSE[0];
    const idsParfaits = defiAnalyse.ordreExact;

    const resOk = validerAssemblageBriques(defiAnalyse, idsParfaits);
    assert.equal(resOk.valide, true);
    assert.equal(resOk.noteSur20, 20);
    assert.equal(resOk.piegesChoisis.length, 0);
    assert.equal(resOk.ordreInverse, false);

    // إضافة لبنة فخّ يجب أن تُسقط النتيجة وتُعيد سلة التسرب
    const piege = defiAnalyse.briques.find((b) => Boolean(b.estPiege))!;
    const resPiege = validerAssemblageBriques(defiAnalyse, [...idsParfaits.slice(0, 2), piege.id]);
    assert.equal(resPiege.valide, false);
    assert.equal(resPiege.piegesChoisis.length, 1);
    assert.ok(resPiege.bucketsTouches.includes(piege.bucketFuite!));

    // عكس الترتيب الصحيح يجب أن يُنبّه على الترتيب
    const resInverse = validerAssemblageBriques(defiAnalyse, [...idsParfaits].reverse());
    assert.equal(resInverse.valide, false);
    assert.equal(resInverse.ordreInverse, true);
  });
});

describe('V2 Contextual X-Ray Consigne Segments (تقطيع التعليمة السياقي)', () => {
  it('détecte les verbes d’action et les indices d’exploitation sans perdre aucun caractère', () => {
    const consigne =
      'باستغلالك للوثيقة (1)، حلّل النتائج التجريبية ثمّ فسّر آلية تأثير الدواء وصادق على الفرضية.';
    const segments = segmenterConsigneXRay(consigne);
    const reconstruit = segments.map((s) => s.texte).join('');
    assert.equal(reconstruit, consigne);

    const interactifs = segments.filter((s) => s.estInteractif);
    assert.ok(interactifs.length >= 4, 'doit repérer باستغلالك للوثيقة + حلّل + فسّر + صادق');
    assert.ok(interactifs.some((s) => s.estCueExploitation));
    assert.ok(interactifs.some((s) => s.verbeId === 'v06'));
    assert.ok(interactifs.some((s) => s.verbeId === 'v12'));
    assert.ok(interactifs.some((s) => s.verbeId === 'v20'));

    const fiche = trouverFicheVerbeParId('v06');
    assert.ok(fiche && fiche.verbe.includes('حلّل'));
  });
});

describe('V2 Copie Élève 11/20 → 18.5/20 (صحّح ورقة تلميذ)', () => {
  it('élève la note de 11.00 à 18.50 au fur et à mesure que les 3 erreurs sont corrigées', () => {
    assert.ok(COPIES_ELEVES_11_SUR_20.length >= 2);
    for (const copie of COPIES_ELEVES_11_SUR_20) {
      const debut = calculerNoteCopieEleve(copie, []);
      assert.equal(debut.noteActuelle, 11);
      assert.equal(debut.termine, false);

      const ids = copie.fautes.map((f) => f.id);
      assert.equal(ids.length, 3);
      const milieu = calculerNoteCopieEleve(copie, [ids[0]]);
      assert.equal(milieu.noteActuelle, 13.5);

      const fin = calculerNoteCopieEleve(copie, ids);
      assert.equal(fin.noteActuelle, 18.5);
      assert.equal(fin.termine, true);
    }
  });
});
