import { describe, expect, it } from 'vitest';
import {
  DEFIS_TEXTE_SCHEMA_V2,
  buildApercuTexte,
  evaluerCorrecteur,
  evaluerDefiTexte,
} from '../../data/methodologie/academie8Min';
import { creerEtatRevanche, ajouterALaRevanche, marquerRevancheReussie } from './MethodoSessionEngine';

describe('DEFIS_TEXTE_SCHEMA_V2 — structure', () => {
  it('3 défis + bonus implicite, conformité SVT', () => {
    expect(DEFIS_TEXTE_SCHEMA_V2).toHaveLength(3);
    const [d1, d2, d3] = DEFIS_TEXTE_SCHEMA_V2;
    expect(d1.etapes.map((e) => e.points)).toEqual([0.75, 2.0, 0.75]);
    expect(d2.etapes.map((e) => e.points)).toEqual([0.5, 1.0, 0.5]);
    for (const d of DEFIS_TEXTE_SCHEMA_V2) {
      for (const e of d.etapes) {
        expect(e.choix).toHaveLength(3);
        expect(e.choix.filter((c) => c.correct)).toHaveLength(1);
      }
      const tout = [d.requis, ...d.etapes.flatMap((e) => e.choix.map((c) => c.texte)), ...(d.segmentsCopie ?? []).map((s) => s.texte)].join('\n');
      expect(tout).not.toContain('ربّما');
      expect(tout).not.toContain('هذا يدلّ على');
      for (const m of tout.matchAll(/NADPH.{0,4}/g)) expect(m[0]).toContain('H⁺');
    }
    expect(d3.segmentsCopie).toHaveLength(4);
    expect(d3.segmentsCopie?.filter((s) => s.cout > 0).map((s) => s.id)).toEqual(['seg1', 'seg3']);
    expect(d3.notesProposees).toEqual([0.5, 1.0, 1.5, 2.0]);
  });
});

describe('notes exactes', () => {
  const bons = (i: number) => DEFIS_TEXTE_SCHEMA_V2[i].etapes.map((e) => e.choix.findIndex((c) => c.correct));

  it('défi 1 texte: 3.50/3.50', () => {
    const r = evaluerDefiTexte(DEFIS_TEXTE_SCHEMA_V2[0], bons(0));
    expect(r.score).toBe(3.5);
    expect(r.max).toBe(3.5);
    expect(r.ok).toBe(true);
  });

  it('défi 2 schéma: 2/2', () => {
    const r = evaluerDefiTexte(DEFIS_TEXTE_SCHEMA_V2[1], bons(1));
    expect(r.score).toBe(2);
    expect(r.max).toBe(2);
    expect(r.ok).toBe(true);
  });

  it('piège NADH détecté avec feedback spécifique', () => {
    const defi = DEFIS_TEXTE_SCHEMA_V2[1];
    const r = evaluerDefiTexte(defi, [bons(1)[0], 1, bons(1)[2]]);
    expect(r.ok).toBe(false);
    expect(r.details[1].points).toBe(0);
    expect(r.erreursPrecises.join(' ')).toContain('NADPH, H⁺');
    expect(r.erreursPrecises.join(' ')).toContain('NADH');
  });

  it('correcteur: seg1+seg3 + note 1.00 = parfait; 2/2 déclaré à tort = échec', () => {
    const defi = DEFIS_TEXTE_SCHEMA_V2[2];
    const parfait = evaluerCorrecteur(defi, ['seg1', 'seg3'], 1.0, false);
    expect(parfait.noteReelle).toBe(1);
    expect(parfait.ok).toBe(true);

    const fauxParfait = evaluerCorrecteur(defi, [], 2.0, true);
    expect(fauxParfait.ok).toBe(false);
    expect(fauxParfait.fautesManquees).toEqual(['seg1', 'seg3']);
  });
});

describe('aperçu + revanche', () => {
  it('buildApercuTexte assemble les 3 choix', () => {
    const defi = DEFIS_TEXTE_SCHEMA_V2[0];
    const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
    const apercu = buildApercuTexte(defi, bons);
    expect(apercu).toContain('نصّك العلمي الكامل');
    for (let i = 0; i < 3; i++) expect(apercu).toContain(defi.etapes[i].choix[bons[i]].texte);
    expect(buildApercuTexte(defi, [null, null, null])).toContain('[؟]');
  });

  it('cycle revanche complet', () => {
    let etat = creerEtatRevanche();
    etat = ajouterALaRevanche(etat, 'texte-albumine');
    etat = marquerRevancheReussie(etat, 'texte-albumine');
    expect(etat.file).toEqual([]);
    expect(etat.terminees).toEqual(['texte-albumine']);
  });
});
