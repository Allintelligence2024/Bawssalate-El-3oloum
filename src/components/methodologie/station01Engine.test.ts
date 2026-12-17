import { describe, expect, it } from 'vitest';
import {
  DEFIS_POCHES_V2,
  buildApercuPlan,
  evaluerDefiPoches,
  evaluerJetonsPoches,
} from '../../data/methodologie/academie8Min';
import { creerEtatRevanche, ajouterALaRevanche, marquerRevancheReussie } from './MethodoSessionEngine';

describe('tolérance intelligente ①', () => {
  const defi = DEFIS_POCHES_V2[0];

  it('requiredTokens seuls → valide', () => {
    expect(evaluerJetonsPoches(defi, [...defi.requiredTokens]).ok).toBe(true);
  });

  it('required + optional → valide aussi', () => {
    expect(evaluerJetonsPoches(defi, [...defi.requiredTokens, ...defi.optionalContextTokens]).ok).toBe(true);
  });

  it('mot décoratif hors liste → invalide avec diagnostic', () => {
    const res = evaluerJetonsPoches(defi, [...defi.requiredTokens, 'P53A']);
    expect(res.ok).toBe(false);
    expect(res.decoratifs).toEqual(['P53A']);
  });

  it('mot requis manquant → invalide, manquant nommé', () => {
    const res = evaluerJetonsPoches(defi, ['حلّل']);
    expect(res.ok).toBe(false);
    expect(res.manquants).toEqual(['منحنى']);
  });
});

describe('validation ②③ + score /2', () => {
  const bons = (i: number) => ({
    jetons: [...DEFIS_POCHES_V2[i].requiredTokens],
    blocs: DEFIS_POCHES_V2[i].blocs.filter((b) => b.obligatoire).map((b) => b.id),
    amorceIdx: DEFIS_POCHES_V2[i].amorces.findIndex((a) => a.correct),
  });

  it('chaîne complète = 2.00/2 sur les 3 défis', () => {
    for (let i = 0; i < 3; i++) {
      const res = evaluerDefiPoches(DEFIS_POCHES_V2[i], bons(i));
      expect(res.score).toBe(2);
      expect(res.ok).toBe(true);
      expect(res.details.map((d) => d.points)).toEqual([0.5, 1.0, 0.5]);
    }
  });

  it('bloc hors-consigne rejeté avec feedback spécifique', () => {
    const defi = DEFIS_POCHES_V2[0];
    const res = evaluerDefiPoches(defi, { ...bons(0), blocs: [...bons(0).blocs, 'b3'] });
    expect(res.ok).toBe(false);
    expect(res.erreursPrecises.join(' ')).toContain('التفسير داخل سؤال');
    expect(res.score).toBeLessThan(2);
  });

  it('amorce piège rejetée avec feedback', () => {
    const defi = DEFIS_POCHES_V2[1];
    const res = evaluerDefiPoches(defi, { ...bons(1), amorceIdx: 1 });
    expect(res.details[2].ok).toBe(false);
    expect(res.details[2].message).toContain('دون الانطلاق من معطيات الوثيقة');
  });
});

describe('aperçu + revanche + conformité', () => {
  it('buildApercuPlan assemble blocs numérotés + amorce', () => {
    const defi = DEFIS_POCHES_V2[2];
    const apercu = buildApercuPlan(defi, {
      jetons: [...defi.requiredTokens],
      blocs: defi.blocs.filter((b) => b.obligatoire).map((b) => b.id),
      amorceIdx: 0,
    });
    expect(apercu).toContain('مخطّط ورقتك قبل القلم');
    expect(apercu).toContain('1)');
    expect(apercu).toContain('البداية:');
  });

  it('0 mention جيوب/محامي/العين/المخّ dans les libellés défi', () => {
    const tout = DEFIS_POCHES_V2.map((d) =>
      [d.consigneJetons.join(' '), ...d.blocs.map((b) => b.label), ...d.amorces.map((a) => a.texte), d.regleOr].join('\n'),
    ).join('\n');
    expect(tout).not.toContain('جيوب');
    expect(tout).not.toContain('محامي');
    expect(tout).not.toContain('العين');
    expect(tout).not.toContain('المخّ');
    expect(tout).not.toContain('ربّما');
    expect(tout).not.toContain('هذا يدلّ على');
  });

  it('cycle revanche complet', () => {
    let etat = creerEtatRevanche();
    etat = ajouterALaRevanche(etat, 'poches-p53a');
    etat = marquerRevancheReussie(etat, 'poches-p53a');
    expect(etat.file).toEqual([]);
    expect(etat.terminees).toEqual(['poches-p53a']);
  });
});
