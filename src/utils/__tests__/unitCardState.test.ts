import { describe, expect, it } from 'vitest';
import { computeUnitCardVisual } from '../unitCardState';

describe('computeUnitCardVisual — vérité absolue des cartes الوحدات', () => {
  it('retourne 0% neutre « لم يبدأ » (jamais 25% ni rouge) pour une unité vierge', () => {
    const res = computeUnitCardVisual({
      leconsTerminees: 0,
      leconsTotal: 5,
      erreursOuvertes: 0,
      meilleurScorePct: null,
    });
    expect(res).toEqual({
      percent: 0,
      status: 'non_commence',
      labelAr: 'لم يبدأ',
      tone: 'neutral',
    });
  });

  it('passe en danger « قيد المراجعة » uniquement avec une erreur ouverte réelle (et 0% si aucune leçon/score)', () => {
    const res = computeUnitCardVisual({
      leconsTerminees: 0,
      leconsTotal: 5,
      erreursOuvertes: 1,
      meilleurScorePct: null,
    });
    expect(res.tone).toBe('danger');
    expect(res.status).toBe('a_revoir');
    expect(res.labelAr).toBe('قيد المراجعة');
    expect(res.percent).toBe(0);
  });

  it('passe en danger « قيد المراجعة » si un score réel est inférieur à 50%', () => {
    const res = computeUnitCardVisual({
      leconsTerminees: 1,
      leconsTotal: 4,
      erreursOuvertes: 0,
      meilleurScorePct: 35,
    });
    expect(res.tone).toBe('danger');
    expect(res.status).toBe('a_revoir');
    expect(res.labelAr).toBe('قيد المراجعة');
    expect(res.percent).toBe(35);
  });

  it('passe en emerald « متمكّن » pour 5/5 leçons + score 90%', () => {
    const res = computeUnitCardVisual({
      leconsTerminees: 5,
      leconsTotal: 5,
      erreursOuvertes: 0,
      meilleurScorePct: 90,
    });
    expect(res).toEqual({
      percent: 100,
      status: 'maitrise',
      labelAr: 'متمكّن',
      tone: 'emerald',
    });
  });

  it('passe en amber « في التقدّم » lorsqu’une leçon est faite sans erreur ni échec', () => {
    const res = computeUnitCardVisual({
      leconsTerminees: 2,
      leconsTotal: 5,
      erreursOuvertes: 0,
      meilleurScorePct: null,
    });
    expect(res).toEqual({
      percent: 40,
      status: 'en_cours',
      labelAr: 'في التقدّم',
      tone: 'amber',
    });
  });
});
