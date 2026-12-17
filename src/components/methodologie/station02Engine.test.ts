import { describe, expect, it } from 'vitest';
import { GRAPH_DEFIS } from '../../data/methodologie/academie8Min';
import { projectionY } from './methodoDeepEngines';
import { CHOIX_VIDE_S02, etape2Complete, validerStation02, type ChoixStation02 } from './station02Engine';

describe('projection Y Station 02', () => {
  it('y(100) < y(0) strictement, sans collision', () => {
    const opts = { yMin: 0, yMax: 100, plotTop: 44, plotHeight: 150 };
    const y100 = projectionY(100, opts);
    const y75 = projectionY(75, opts);
    const y0 = projectionY(0, opts);
    expect(y100).toBeLessThan(y75);
    expect(y75).toBeLessThan(y0);
    expect(y100).toBe(44);
    expect(y0).toBe(194);
  });
});

describe('mode ثبات = 1 seule valeur', () => {
  it('etape2Complete avec valeurStable seule', () => {
    const defi = GRAPH_DEFIS[0];
    const choix: ChoixStation02 = { ...CHOIX_VIDE_S02, domaineId: 'avant', tendanceId: 'stable', valeurStable: '100', unite: 'و.إ' };
    expect(etape2Complete(defi, choix)).toBe(true);
  });
});

describe('Défi 2 barres — piège « أعمدة ≠ زمن »', () => {
  it('sélectionner يتناقص مع الزمن échoue avec le message spécifique', () => {
    const defi = GRAPH_DEFIS[1];
    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'temps',
      valeurDepart: '25',
      valeurArrivee: '2',
      unite: 'µmol·m⁻²·s⁻¹',
      conclusionIdx: 0,
    });
    expect(res.ok).toBe(false);
    expect(res.erreursPrecises.join(' ')).toContain('أعمدة وليست زمنًا');
    expect(res.details.find((d) => d.piece.startsWith('②'))?.points).toBe(0);
  });

  it('chaîne correcte barres = 1.00/1', () => {
    const defi = GRAPH_DEFIS[1];
    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'moins',
      valeurDepart: '25',
      valeurArrivee: '2',
      unite: 'µmol·m⁻²·s⁻¹',
      conclusionIdx: 0,
    });
    expect(res.score).toBe(1);
    expect(res.ok).toBe(true);
  });
});

describe('Barème ONEC 0.25 + 0.50 + 0.25 et pièges d’استنتاج', () => {
  it('défi 1 correct = 1.00/1 avec le détail exact', () => {
    const defi = GRAPH_DEFIS[0];
    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'apres',
      tendanceId: 'baisse',
      valeurDepart: '100',
      valeurArrivee: '0',
      unite: 'و.إ',
      conclusionIdx: 0,
    });
    expect(res.score).toBe(1);
    expect(res.details.map((d) => d.points)).toEqual([0.25, 0.5, 0.25]);
  });

  it('piège A (répétition) et piège B (تفسير) détectés avec feedbacks distincts', () => {
    const defi = GRAPH_DEFIS[0];
    const base: ChoixStation02 = {
      ...CHOIX_VIDE_S02,
      domaineId: 'apres',
      tendanceId: 'baisse',
      valeurDepart: '100',
      valeurArrivee: '0',
      unite: 'و.إ',
    };
    const rep = validerStation02(defi, { ...base, conclusionIdx: 1 });
    const taf = validerStation02(defi, { ...base, conclusionIdx: 2 });
    expect(rep.score).toBe(0.75);
    expect(rep.details[2].message).toContain('تكرار');
    expect(taf.score).toBe(0.75);
    expect(taf.details[2].message).toContain('تفسيرية');
    expect(rep.details[2].message).not.toBe(taf.details[2].message);
  });

  it('défi 3 courbe en V correct = 1.00/1', () => {
    const defi = GRAPH_DEFIS[2];
    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'p20',
      tendanceId: 'v',
      valeurDepart: '15',
      valeurMin: '7.5',
      valeurArrivee: '15',
      unite: 'و.إ',
      conclusionIdx: 0,
    });
    expect(res.score).toBe(1);
    expect(res.ok).toBe(true);
  });
});
