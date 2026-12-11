// اختبارات وحدة (node:test) لإعادة تصميم شاشة التقدّم «مستواي» (رحلة المستكشف نحو 20/20):
//   1. توحيد دقّة الإجابات مع صيّاد الفخاخ وورشات المنهجية V2 (لا «0 محاولة» عند وجود نشاط)
//   2. حساب رتب المستكشف الـ 5 والأهداف المصغّرة القابلة للفوز
//   3. كرات زخم الأسبوع الـ 7 (نشط / راحة محمية / اليوم)
//   4. ضمان صفر `<svg>` وصفر استيراد لمكتبات أيقونات SVG في مكوّنات التقدّم الأربعة

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { calculerProgressionRang, RANGS_EXPLORATEUR } from '../data/progressAssets';
import type { Etat } from '../types';
import { construireArbreAnalyse } from './arbreAnalyse';
import type { StatsReponses } from './stats';

function statsVierge(): StatsReponses {
  return {
    justes: 0,
    fausses: 0,
    parSource: {
      phase: { justes: 0, fausses: 0 },
      revision: { justes: 0, fausses: 0 },
      jalon: { justes: 0, fausses: 0 },
      atelier: { justes: 0, fausses: 0 },
      exercice: { justes: 0, fausses: 0 },
    },
    parJour: {},
  };
}

function etatBase(overrides: Partial<Etat> = {}): Etat {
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
    ...overrides,
  };
}

describe('Mostaway Progress Redesign — Accuracy Sync & Momentum', () => {
  it('unifie les pièges Fakh dans reponsesTotal / parSourceUnifiee même si kunz_stats_v1 est vide', () => {
    const etat = etatBase({
      fakh: { 'u1-p1': true, 'u1-p2': true },
    });
    const arbre = construireArbreAnalyse(etat, statsVierge(), {}, '2026-05-10');

    assert.equal(arbre.competences.fakhCount, 2);
    assert.ok(
      arbre.competences.reponsesTotal >= 2,
      `attendu >= 2 tentatives unifiées, obtenu ${arbre.competences.reponsesTotal}`,
    );
    assert.ok(arbre.competences.reponsesJustes >= 2);
    assert.ok(arbre.competences.parSourceUnifiee.exercice.justes >= 2);
  });

  it('ne gonfle pas les stats si kunz_stats_v1 comptabilise déjà les exercices', () => {
    const stats = statsVierge();
    stats.justes = 3;
    stats.fausses = 1;
    stats.parSource.exercice = { justes: 3, fausses: 1 };
    const etat = etatBase({
      fakh: { 'u1-p1': true, 'u1-p2': true },
    });

    const arbre = construireArbreAnalyse(etat, stats, {}, '2026-05-10');
    assert.equal(arbre.competences.reponsesJustes, 3);
    assert.equal(arbre.competences.reponsesFausses, 1);
    assert.equal(arbre.competences.reponsesTotal, 4);
  });

  it('construit exactement 7 jours de momentum avec actif, repos et estAujourdhui', () => {
    const etat = etatBase({
      journal: ['2026-05-08', '2026-05-10'],
      rythmeBienveillant: { joursRepos: ['2026-05-09'] },
    });
    const arbre = construireArbreAnalyse(etat, statsVierge(), {}, '2026-05-10');
    const jours = arbre.racine.joursSemaine;

    assert.equal(jours.length, 7);
    assert.equal(jours[6].iso, '2026-05-10');
    assert.equal(jours[6].estAujourdhui, true);
    assert.equal(jours[6].actif, true);
    assert.equal(jours[5].iso, '2026-05-09');
    assert.equal(jours[5].repos, true);
    assert.equal(jours[5].actif, false);
    assert.equal(jours[4].iso, '2026-05-08');
    assert.equal(jours[4].actif, true);
  });
});

describe('Mostaway Progress Redesign — Explorer Ranks & Micro-Goals', () => {
  it('couvre les 5 rangs avec un micro-objectif motivant et une barre non-nulle dès le départ', () => {
    const r1 = calculerProgressionRang(2, 2);
    assert.equal(r1.rangActuel.id, 'rank-1-debutant');
    assert.equal(r1.rangSuivant?.id, 'rank-2-explorateur');
    assert.equal(r1.activitesRestantes, 3);
    assert.ok(r1.objectifCourt.includes('مكتشف'));
    assert.ok(r1.pctVersSuivant >= 14 && r1.pctVersSuivant < 100);

    const r2 = calculerProgressionRang(5, 50);
    assert.equal(r2.rangActuel.id, 'rank-2-explorateur');

    const r3 = calculerProgressionRang(15, 200);
    assert.equal(r3.rangActuel.id, 'rank-3-analyste');

    const r4 = calculerProgressionRang(35, 900);
    assert.equal(r4.rangActuel.id, 'rank-4-expert');

    const r5 = calculerProgressionRang(75, 4200);
    assert.equal(r5.rangActuel.id, 'rank-5-champion');
    assert.equal(r5.rangSuivant, null);
    assert.equal(r5.pctVersSuivant, 100);
    assert.equal(RANGS_EXPLORATEUR.length, 5);
  });
});

describe('Mostaway Progress Redesign — Strict Zero-SVG Architecture', () => {
  const fichiersProgres = [
    'src/components/ArbreAnalyse.tsx',
    'src/components/progress/HeroProgression.tsx',
    'src/components/progress/PodsMaitrise.tsx',
    'src/components/progress/CartesDomaines.tsx',
  ];

  it('aucun <svg> ni import d’icônes SVG (lucide-react / Icones) dans les 4 composants de progression', () => {
    for (const chemin of fichiersProgres) {
      const code = readFileSync(new URL(`../../${chemin}`, import.meta.url), 'utf8');
      assert.equal(
        /<svg[\s>]/i.test(code),
        false,
        `${chemin} contient un élément <svg> interdit`,
      );
      assert.equal(
        code.includes('lucide-react'),
        false,
        `${chemin} importe lucide-react (SVG interdit)`,
      );
      assert.equal(
        /from\s+['"].*Icones['"]/.test(code),
        false,
        `${chemin} importe Icones SVG interdit`,
      );
    }
  });
});
