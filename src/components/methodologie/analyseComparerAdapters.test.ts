import { describe, expect, it } from 'vitest';
import { GRAPH_DEFIS, type DefiGraphe } from '../../data/methodologie/academie8Min';
import { BANQUE_UNITES } from '../../data/methodologie/banqueUnitesMethodo';
import {
  type BucketTri,
  buildCorrecteurAnalyse,
  buildTriAnalyse,
  evaluerCorrecteurAnalyse,
  evaluerTriAnalyse,
} from './analyseComparerAdapters';

const ALL: DefiGraphe[] = [
  ...GRAPH_DEFIS,
  ...BANQUE_UNITES.flatMap((u) => u.defis)
    .filter((d) => d.engine === 'squelette')
    .map((d) => d.defi as DefiGraphe),
];

describe('analyseComparerAdapters — couverture 34/34 DefiGraphe', () => {
  it('collecte 34 défis squelette (3 GRAPH_DEFIS + 31 banque)', () => {
    expect(GRAPH_DEFIS.length).toBe(3);
    expect(ALL.length).toBe(34);
  });

  it('buildTriAnalyse : 4 cartes uniques (2 valide + 2 refuse), sans [؟]/undefined/NaN, whyAr > 8', () => {
    for (const defi of ALL) {
      const cards = buildTriAnalyse(defi);
      expect(cards).toHaveLength(4);
      const ids = new Set(cards.map((c) => c.id));
      expect(ids.size).toBe(4);
      const textes = new Set(cards.map((c) => c.texte));
      expect(textes.size).toBe(4);
      const valides = cards.filter((c) => c.bucket === 'valide');
      const refuses = cards.filter((c) => c.bucket === 'refuse');
      expect(valides).toHaveLength(2);
      expect(refuses).toHaveLength(2);
      for (const c of cards) {
        expect(c.texte.length).toBeGreaterThan(10);
        expect(c.whyAr.length).toBeGreaterThan(8);
        expect(c.texte).not.toContain('[؟]');
        expect(c.texte).not.toContain('undefined');
        expect(c.texte).not.toContain('NaN');
        expect(c.whyAr).not.toContain('undefined');
        expect(c.whyAr).not.toContain('NaN');
      }
    }
  });

  it('buildCorrecteurAnalyse : 4 segments, noteReelle ∈ {0.25,0.5,0.75,1}, cohérence 1-Σcout', () => {
    const notes = new Set<number>();
    for (const defi of ALL) {
      const corr = buildCorrecteurAnalyse(defi);
      expect(corr.segments).toHaveLength(4);
      for (const s of corr.segments) {
        expect(s.texte.trim().length).toBeGreaterThan(8);
        expect([0, 0.25]).toContain(s.cout);
        expect(s.explication.trim().length).toBeGreaterThan(5);
        expect(s.texte).not.toContain('undefined');
        expect(s.texte).not.toContain('NaN');
      }
      expect([0.25, 0.5, 0.75, 1]).toContain(corr.noteReelle);
      const somme = Number((1 - corr.segments.reduce((a, b) => a + b.cout, 0)).toFixed(2));
      expect(corr.noteReelle).toBe(somme);
      expect(corr.notesProposees).toEqual([0.25, 0.5, 0.75, 1]);
      notes.add(corr.noteReelle);
    }
    // anti-devinette: au moins 3 notes différentes sur les 34
    expect(notes.size).toBeGreaterThanOrEqual(3);
    expect(notes.has(0.5)).toBe(true);
    expect(notes.has(0.75)).toBe(true);
    expect(notes.has(1)).toBe(true);
  });
});

describe('evaluerTriAnalyse', () => {
  it('4/4 correct = 1.00, 3/4 = 0.75, 0/4 = 0', () => {
    const defi = GRAPH_DEFIS[0];
    const cartes = buildTriAnalyse(defi);
    const parfait: Record<string, BucketTri | null> = {};
    for (const c of cartes) parfait[c.id] = c.bucket;
    const res = evaluerTriAnalyse(cartes, parfait);
    expect(res.ok).toBe(true);
    expect(res.score).toBe(1);
    expect(res.details.every((d) => d.ok)).toBe(true);

    // 3/4
    const presque: Record<string, BucketTri | null> = { ...parfait, [cartes[0].id]: cartes[0].bucket === 'valide' ? 'refuse' : 'valide' };
    const res3 = evaluerTriAnalyse(cartes, presque);
    expect(res3.score).toBe(0.75);
    expect(res3.ok).toBe(false);

    // 0/4
    const nul: Record<string, BucketTri | null> = {};
    for (const c of cartes) nul[c.id] = c.bucket === 'valide' ? 'refuse' : 'valide';
    const res0 = evaluerTriAnalyse(cartes, nul);
    expect(res0.score).toBe(0);
  });
});

describe('evaluerCorrecteurAnalyse', () => {
  it('copie parfaite 1/1, faute manquée, faux positif, exact', () => {
    // find a perfect (note 1.00) and a non-perfect
    const allCorr = ALL.map((d) => ({ d, c: buildCorrecteurAnalyse(d) }));
    const perfect = allCorr.find((x) => x.c.noteReelle === 1)!;
    const imperfect = allCorr.find((x) => x.c.noteReelle < 1)!;
    expect(perfect).toBeTruthy();
    expect(imperfect).toBeTruthy();

    // perfect exact
    const okPerfect = evaluerCorrecteurAnalyse(perfect.c, [], 1, true);
    expect(okPerfect.ok).toBe(true);
    expect(okPerfect.score).toBe(1);

    // imperfect exact
    const fautifs = imperfect.c.segments.filter((s) => s.cout > 0).map((s) => s.id);
    const okImp = evaluerCorrecteurAnalyse(imperfect.c, fautifs, imperfect.c.noteReelle, false);
    expect(okImp.ok).toBe(true);
    expect(okImp.score).toBe(1);

    // faute manquée (aucun segment choisi, note prétendue 1.0)
    const manque = evaluerCorrecteurAnalyse(imperfect.c, [], 1, true);
    expect(manque.ok).toBe(false);
    expect(manque.segmentsExact).toBe(false);

    // faux positif sur perfect (on coche un segment sain)
    const fauxPos = evaluerCorrecteurAnalyse(perfect.c, [perfect.c.segments[0].id], 1, false);
    expect(fauxPos.ok).toBe(false);
    expect(fauxPos.segmentsExact).toBe(false);

    // segments exacts mais note décalée
    const noteOff = evaluerCorrecteurAnalyse(imperfect.c, fautifs, 1, false);
    expect(noteOff.ok).toBe(false);
    expect(noteOff.segmentsExact).toBe(true);
    expect(noteOff.noteExacte).toBe(false);
    expect(noteOff.score).toBe(0.5);
  });

  it('P0-1 : buildCorrecteurAnalyse ne code plus « الإنزيم » en dur sur des défis non enzymatiques', () => {
    const nonEnz = ALL.filter((d) =>
      d.unitId !== 'u3' && !d.id.startsWith('u3-') && d.id !== 'u2-anfinsen-ribonuclease' && !/إنزيم|انزيم|كمون|ريبونوكلياز/.test(`${d.consigne} ${d.sujetLabel}`),
    );
    expect(nonEnz.length).toBeGreaterThan(5);
    for (const d of nonEnz) {
      const corr = buildCorrecteurAnalyse(d);
      const joined = corr.segments.map((s) => s.texte).join(' ');
      expect(joined, `${d.id} (${d.unitId}) contient الإنزيم hardcodé`).not.toContain('الإنزيم');
    }
  });
});
