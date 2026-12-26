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

describe('Défi 2 barres — piège « أعمدة ≠ زمن » (g-curare-ppse)', () => {
  it('sélectionner يتناقص مع الزمن échoue avec le message spécifique', () => {
    const defi = GRAPH_DEFIS[1];
    expect(defi.id).toBe('g-curare-ppse');
    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'temps',
      valeurDepart: '25',
      valeurArrivee: '3',
      unite: 'mV',
      conclusionIdx: 0,
    });
    expect(res.ok).toBe(false);
    expect(res.erreursPrecises.join(' ')).toContain('أعمدة وليست زمنًا');
    expect(res.details.find((d) => d.piece.startsWith('②'))?.points).toBe(0);
  });

  it('chaîne correcte barres = 1.00/1 (25 / 3 / mV)', () => {
    const defi = GRAPH_DEFIS[1];
    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'moins',
      valeurDepart: '25',
      valeurArrivee: '3',
      unite: 'mV',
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

describe('Zéro hardcoding — défi barres synthétique arbitraire', () => {
  it('valide une barre arbitraire avec décimaux (0.60 vs 0.02, unité غ) sans hardcoding', () => {
    const defi: any = {
      id: 'g-synth',
      uniteLabel: 'test',
      consigne: 'قارن.',
      type: 'barres',
      courbe: [],
      points: [],
      ruptureAttendueId: 'p-temoin',
      tendanceAttendue: 'baisse',
      valeurDepartAttendue: '0.60',
      valeurArriveeAttendue: '0.02',
      uniteAttendue: 'غ',
      choixValeurs: ['0.60', '0.02'],
      choixUnites: ['غ', 'mg'],
      regleOr: 'r',
      sujetLabel: 'كتلة',
      domaines: [
        { id: 'temoin', label: 'شاهد اصطناعي', labelCourt: 'شاهد (0.60)', tendanceAttendue: 'stable', valeurAttendue: '0.60', valeurDepartAttendue: '0.60', valeurArriveeAttendue: '0.60' },
        { id: 'apres', label: 'معالجة اصطناعية', labelCourt: 'معالجة (0.02)', tendanceAttendue: 'baisse', valeurAttendue: '0.02', valeurDepartAttendue: '0.60', valeurArriveeAttendue: '0.02' },
      ],
      axeXLabel: 'الحالة',
      axeYLabel: 'كتلة (غ)',
      yMin: 0,
      yMax: 1,
      graduationsY: [0, 0.5, 1],
      courbeValeurs: [
        { x: 18, val: 0.6, etiquette: '0.60' },
        { x: 82, val: 0.02, etiquette: '0.02' },
      ],
      etiquettesX: [
        { x: 18, label: 'الشاهد' },
        { x: 82, label: 'المعالجة' },
      ],
      tendancesChoix: [
        { id: 'moins', label: 'أقلّ بكثير من الشاهد' },
        { id: 'temps', label: 'يتناقص تدريجيًا مع الزمن ↘' },
        { id: 'plus', label: 'أكبر من الشاهد' },
      ],
      conclusions: [
        { texte: 'المعالجة تخفض الكتلة.', correct: true },
        { texte: 'الكتلة 0.02 بدل 0.60.', correct: false, feedback: 'تكرار.' },
        { texte: 'لأنّ الإنزيم توقّف.', correct: false, feedback: 'تفسير.' },
      ],
    };

    const res = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'moins',
      valeurDepart: '0.6',
      valeurArrivee: '0.02',
      unite: 'غ',
      conclusionIdx: 0,
    });
    expect(res.score).toBe(1);
    expect(res.ok).toBe(true);

    const piege = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'temps',
      valeurDepart: '0.6',
      valeurArrivee: '0.02',
      unite: 'غ',
      conclusionIdx: 0,
    });
    expect(piege.ok).toBe(false);
    expect(piege.erreursPrecises.join(' ')).toContain('أعمدة وليست زمنًا');
  });

  it('valide une barre traitée SUPÉRIEURE au témoin (plus/hausse) et refuse moins', () => {
    const defi: any = {
      id: 'g-barres-hausse',
      uniteLabel: 'test',
      consigne: 'قارن.',
      type: 'barres',
      courbe: [],
      points: [],
      ruptureAttendueId: 'p-temoin',
      tendanceAttendue: 'hausse',
      valeurDepartAttendue: '12',
      valeurArriveeAttendue: '48',
      uniteAttendue: 'و.إ',
      choixValeurs: ['12', '48'],
      choixUnites: ['و.إ', 'mg'],
      regleOr: 'r',
      sujetLabel: 'نشاط',
      domaines: [
        { id: 'temoin', label: 'الشاهد', labelCourt: 'شاهد (12)', tendanceAttendue: 'stable', valeurAttendue: '12', valeurDepartAttendue: '12', valeurArriveeAttendue: '12' },
        { id: 'traite', label: 'المعالج', labelCourt: 'معالج (48)', tendanceAttendue: 'hausse', valeurAttendue: '48', valeurDepartAttendue: '12', valeurArriveeAttendue: '48' },
      ],
      axeXLabel: 'الحالة',
      axeYLabel: 'نشاط',
      yMin: 0,
      yMax: 60,
      graduationsY: [0, 30, 60],
      courbeValeurs: [
        { x: 18, val: 12, etiquette: '12' },
        { x: 82, val: 48, etiquette: '48' },
      ],
      etiquettesX: [
        { x: 18, label: 'الشاهد' },
        { x: 82, label: 'المعالج' },
      ],
      tendancesChoix: [
        { id: 'moins', label: 'أقلّ من الشاهد' },
        { id: 'plus', label: 'أكبر من الشاهد' },
      ],
      conclusions: [
        { texte: 'المعالجة ترفع النشاط.', correct: true },
        { texte: 'النشاط 48 بدل 12.', correct: false, feedback: 'تكرار.' },
      ],
    };

    const okRes = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'plus',
      valeurDepart: '12',
      valeurArrivee: '48',
      unite: 'و.إ',
      conclusionIdx: 0,
    });
    expect(okRes.score).toBe(1);
    expect(okRes.ok).toBe(true);

    const wrongRes = validerStation02(defi, {
      ...CHOIX_VIDE_S02,
      domaineId: 'temoin',
      tendanceId: 'moins',
      valeurDepart: '12',
      valeurArrivee: '48',
      unite: 'و.إ',
      conclusionIdx: 0,
    });
    expect(wrongRes.ok).toBe(false);
    expect(wrongRes.details.find((d) => d.piece.startsWith('②'))?.points).toBe(0);
  });
});
