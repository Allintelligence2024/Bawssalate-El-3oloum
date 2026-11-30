import test from 'node:test';
import assert from 'node:assert/strict';
import { ATELIERS_CARTES, LISTE_ATELIERS_CARTES } from '../data/ateliersCartes';
import { TOUTES_LECONS, UNITE_PAR_ID } from '../data/programme';
import {
  choisirCarteNoeud,
  creerEtatAtelier,
  melangerSansOrdreExact,
  passerAuxLiens,
  progressionAtelier,
  repondreLien,
  repondreVerif,
  suivantLien,
  suivantVerif,
  validerIntegriteSpec,
} from './atelierCarteMoteur';

test('تغطي الورشات الثلاثون كل المجالات والوحدات الـ 11 بفحص سلامة علمي ومصطلحي كامل', () => {
  assert.equal(LISTE_ATELIERS_CARTES.length, 30);

  const idsVus = new Set<string>();
  const unitesVues = new Set<string>();
  const themesVus = new Set<string>();
  let nbCas = 0;

  for (const spec of LISTE_ATELIERS_CARTES) {
    assert.equal(idsVus.has(spec.id), false, `معرّف مكرّر: ${spec.id}`);
    idsVus.add(spec.id);
    unitesVues.add(spec.uniteId);
    themesVus.add(spec.themeSvg);
    if (spec.categorie === 'cas') nbCas += 1;

    assert.ok(UNITE_PAR_ID[spec.uniteId], `وحدة غير صالحة في ${spec.id}: ${spec.uniteId}`);
    assert.ok(TOUTES_LECONS.includes(spec.lessonId), `lessonId غير موجود في البرنامج في ${spec.id}: ${spec.lessonId}`);

    const nbAttendu = spec.themeSvg === 'immunite' ? 6 : 5;
    assert.equal(
      spec.noeuds.length,
      nbAttendu,
      `عدد العقد في ${spec.id} (${spec.themeSvg}) يجب أن يساوي ${nbAttendu}`,
    );

    const erreurs = validerIntegriteSpec(spec);
    assert.deepEqual(erreurs, [], `أخطاء في ورشة ${spec.id}: ${erreurs.join(', ')}`);
  }

  assert.equal(unitesVues.size, 11, 'يجب تغطية كل الوحدات الإحدى عشرة');
  assert.equal(themesVus.size, 8, 'يجب استخدام كل القوالب الثمانية للخرائط');
  assert.ok(nbCas >= 12, `عدد الحالات التطبيقية يجب أن يكون غنيًا (الموجود: ${nbCas})`);
});

test('الخلط المبدئي لا يترك البطاقات أبدًا بالترتيب الصحيح الجاهز في جميع الورشات الـ 30', () => {
  for (const spec of LISTE_ATELIERS_CARTES) {
    const attendus = spec.noeuds.map((n) => n.id);
    const etat = creerEtatAtelier(spec);
    assert.equal(etat.ordreCartes.length, attendus.length);
    assert.notDeepEqual(etat.ordreCartes, attendus);
    assert.deepEqual([...etat.ordreCartes].sort(), [...attendus].sort());
  }

  const base = ['a', 'b', 'c', 'd', 'e'];
  for (let g = 1; g <= 25; g++) {
    assert.notDeepEqual(melangerSansOrdreExact(base, g), base);
  }
});

test('الخطأ يعرض تلميح المستكشف دون إعادة خلط البطاقات العقابية', () => {
  const spec = ATELIERS_CARTES['u5-synapse'];
  const etat0 = creerEtatAtelier(spec, 42);
  const ordreAvant = [...etat0.ordreCartes];
  const mauvaiseCarte = spec.noeuds[2].id;

  const resErreur = choisirCarteNoeud(etat0, spec, mauvaiseCarte);
  assert.equal(resErreur.juste, false);
  assert.equal(resErreur.etapeTerminee, false);
  assert.deepEqual(resErreur.etat.ordreCartes, ordreAvant);
  assert.equal(resErreur.etat.dernierRefusId, mauvaiseCarte);
  assert.equal(resErreur.etat.indiceActif, spec.noeuds[0].indice);
  assert.equal(resErreur.etat.erreursConstruction, 1);
  assert.equal(resErreur.etat.noeudsPlaces.length, 0);
});

test('إتمام المسار الكامل بنقرة واحدة من البناء حتى البطاقة المكتملة (100%)', () => {
  for (const id of ['structure', 'u6-calvin', 'u5-synapse', 'u6-photochimique', 'u7-fermentation']) {
    const spec = ATELIERS_CARTES[id];
    assert.ok(spec, `ورشة مفقودة: ${id}`);
    let etat = creerEtatAtelier(spec, 11);
    assert.equal(progressionAtelier(etat, spec).pourcentage, 0);

    for (let i = 0; i < spec.noeuds.length; i++) {
      const res = choisirCarteNoeud(etat, spec, spec.noeuds[i].id);
      assert.equal(res.juste, true);
      assert.equal(res.etapeTerminee, i === spec.noeuds.length - 1);
      etat = res.etat;
    }
    assert.equal(etat.noeudsPlaces.length, spec.noeuds.length);

    etat = passerAuxLiens(etat, spec);
    assert.equal(etat.phase, 'liens');
    assert.equal(progressionAtelier(etat, spec).etapeNumero, 2);

    for (const lien of spec.liens) {
      const rep = repondreLien(etat, spec, lien.bonneIndex);
      assert.equal(rep.juste, true);
      etat = suivantLien(rep.etat, spec);
    }
    assert.equal(etat.liensReussis, spec.liens.length);
    assert.equal(etat.phase, 'verifier');
    assert.equal(progressionAtelier(etat, spec).etapeNumero, 3);

    for (const q of spec.verification) {
      const rep = repondreVerif(etat, spec, q.bonneIndex);
      assert.equal(rep.juste, true);
      etat = suivantVerif(rep.etat, spec);
    }
    assert.equal(etat.verifsReussies, spec.verification.length);
    assert.equal(etat.phase, 'finale');
    assert.equal(progressionAtelier(etat, spec).pourcentage, 100);
    assert.equal(etat.noeudInspecteId, spec.noeuds[0].id);
  }
});
