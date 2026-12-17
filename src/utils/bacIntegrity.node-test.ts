import test from 'node:test';
import assert from 'node:assert/strict';

import { FIGURES_SUJETS, figuresDe } from '../data/figuresSujets';
import { SUJETS_OFFICIELS } from '../data/sujetsOfficiels';
import { VERBES_ADAIYA_26 } from '../data/methodologie/kitfiMethodo';
import {
  evaluerBrouillonBoussole,
  preparerBoussoleConsigne,
} from './boussoleSujet';
import { analyserTexteScientifique } from './analyseTexteScientifique';
import { SUJETS_TEXTE_SCIENTIFIQUE } from '../data/textesScientifiques';

test('Bac 2026 S2 Ex1 possède le schéma thylakoïde avec الوسط (أ)=الحشوة et الوسط (ب)=تجويف التيلاكويد', () => {
  const figs = figuresDe('2026-2');
  const thylakoide = figs.find((f) => f.cle === '2026-2-e1-thylakoide');
  assert.ok(thylakoide, 'Figure 2026-2-e1-thylakoide manquante');
  assert.equal(thylakoide.type, 'schema');
  if (thylakoide.type === 'schema') {
    assert.equal(thylakoide.schema, 'thylakoide-2026-2');
  }
  assert.match(thylakoide.legende, /الوسط \(أ\).*الحشوة/);
  assert.match(thylakoide.legende, /الوسط \(ب\).*تجويف التيلاكويد/);

  for (const liste of Object.values(FIGURES_SUJETS)) {
    for (const f of liste) {
      assert.match(f.cle, /^\d{4}-\d-e\d-[a-z0-9]+$/);
    }
  }
});

test('VERBES_ADAIYA_26 conserve exactement 26 verbes et le classifieur BAC détecte مثِّل/اذكر/تعرَّف sans faux سمِّ', () => {
  assert.equal(VERBES_ADAIYA_26.length, 26);

  const s2026_1 = SUJETS_OFFICIELS.find((s) => s.id === '2026-1');
  const s2026_2 = SUJETS_OFFICIELS.find((s) => s.id === '2026-2');
  assert.ok(s2026_1 && s2026_2);

  const q2026_1 = s2026_1.exercices[0].parties[0].consignes[0];
  const g1 = preparerBoussoleConsigne(q2026_1.verbe, q2026_1.texte);
  assert.ok(!g1.verbesBadges.includes('سمِّ'), '2026-1 Ex1 ne doit pas afficher سمِّ');
  assert.ok(g1.verbesBadges.some((v) => v.includes('مث')), `Attendu مثِّل, reçu ${g1.verbesBadges.join(',')}`);
  assert.ok(g1.verbesBadges.some((v) => v.includes('اذكر')), `Attendu اذكر, reçu ${g1.verbesBadges.join(',')}`);

  const q2026_2 = s2026_2.exercices[0].parties[0].consignes[0];
  const g2 = preparerBoussoleConsigne(q2026_2.verbe, q2026_2.texte);
  assert.ok(!g2.verbesBadges.includes('سمِّ'), '2026-2 Ex1 ne doit pas afficher سمِّ');
  assert.ok(g2.verbesBadges.some((v) => v.includes('اذكر')), `Attendu اذكر, reçu ${g2.verbesBadges.join(',')}`);
  assert.ok(g2.verbesBadges.some((v) => v.includes('تعر')), `Attendu تعرَّف, reçu ${g2.verbesBadges.join(',')}`);
});

test('evaluerBrouillonBoussole rejette un gabarit fraîchement inséré mais valide une vraie réponse élève', () => {
  const guide = preparerBoussoleConsigne(
    'بيِّن',
    'بيّن كيف يؤثّر مبيد الأوكسيفلورفين على المرحلة الكيموضوئية اعتمادًا على الوثيقة.',
  );

  const resVide = evaluerBrouillonBoussole(guide.modeleRedaction, guide);
  assert.equal(resVide.estGabaritVide, true);
  assert.equal(resVide.scoreCriteres, 0);
  assert.ok(resVide.criteres.every((c) => !c.ok));

  const vraieReponse =
    'انطلاقًا من الوثيقة، نلاحظ تناقص إنتاج ATP وتراكم البروتونات في تجويف التيلاكويد بتركيز 45% عند وجود المبيد. وذلك لأنّ المبيد يثبّط ناقل الإلكترونات مما يمنع تدرّج البروتونات وبالتالي يتوقّف التركيب الضوئي. ومنه نستنتج أنّ المبيد يوقف التفاعلات الكيموضوئية.';
  const resOk = evaluerBrouillonBoussole(vraieReponse, guide);
  assert.equal(resOk.estGabaritVide, false);
  assert.ok(resOk.scoreCriteres >= 2, `Score attendu >= 2, reçu ${resOk.scoreCriteres}`);
});

test('analyserTexteScientifique rejette un gabarit non complété et valide un vrai texte scientifique', () => {
  const sujet = SUJETS_TEXTE_SCIENTIFIQUE[0];
  const gabarit = [
    sujet.guidePlan.intro,
    sujet.guidePlan.probleme,
    'أوّلًا، … لأنّ … ممّا يؤدّي إلى …',
    'ثانيًا، … بفضل … وبالتالي …',
    'خلاصة: ومنه نستنتج أنّ',
  ].join('\n');

  const resGabarit = analyserTexteScientifique(gabarit, sujet.concepts, {
    exigerStructureComplete: true,
    gabaritReference: gabarit,
  });
  assert.equal(resGabarit.estGabaritNonComplete, true);
  assert.equal(resGabarit.noteEstimeeSur5, 0);
  assert.equal(resGabarit.structure.introduction, false);
  assert.equal(resGabarit.structure.probleme, false);
  assert.equal(resGabarit.structure.corps, false);
  assert.equal(resGabarit.structure.conclusion, false);

  const resModele = analyserTexteScientifique(sujet.modeleComplet, sujet.concepts, {
    exigerStructureComplete: true,
    gabaritReference: gabarit,
  });
  assert.equal(resModele.estGabaritNonComplete, false);
  assert.ok(resModele.noteEstimeeSur5 >= 3.5, `Attendu >= 3.5, reçu ${resModele.noteEstimeeSur5}`);
  assert.equal(resModele.structure.probleme, true);
  assert.equal(resModele.structure.corps, true);
  assert.equal(resModele.structure.conclusion, true);
});
