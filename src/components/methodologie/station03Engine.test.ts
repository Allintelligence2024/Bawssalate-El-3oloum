import { describe, expect, it } from 'vitest';
import {
  ENQUETE_DEFIS,
  buildReasoningPreview,
  evaluateReasoningChallenge,
} from '../../data/methodologie/academie8Min';
import { creerEtatRevanche, ajouterALaRevanche, marquerRevancheReussie } from './MethodoSessionEngine';

describe('ENQUETE_DEFIS — structure', () => {
  it('exactement 3 défis, docA/docB, 3 choix par étape, 0 mention interdite', () => {
    expect(ENQUETE_DEFIS).toHaveLength(3);
    for (const defi of ENQUETE_DEFIS) {
      expect(defi.docA.length).toBeGreaterThan(10);
      expect(defi.docB.length).toBeGreaterThan(10);
      expect(defi.etapes).toHaveLength(3);
      for (const e of defi.etapes) {
        expect(e.choix).toHaveLength(3);
        expect(e.choix.filter((c) => c.correct)).toHaveLength(1);
      }
      const tout = [defi.probleme, defi.docA, defi.docB, ...defi.etapes.flatMap((e) => e.choix.map((c) => c.texte))].join('\n');
      expect(tout).not.toContain('ربّما');
      expect(tout).not.toContain('هذا يدلّ على');
      for (const m of tout.matchAll(/NADPH/g)) {
        void m;
      }
      const nadphSnippets = [...tout.matchAll(/NADPH.{0,4}/g)].map((m) => m[0]);
      for (const snip of nadphSnippets) expect(snip).toContain('H⁺');
    }
  });
});

describe('evaluateReasoningChallenge', () => {
  const bons = (i: number) => ENQUETE_DEFIS[i].etapes.map((e) => e.choix.findIndex((c) => c.correct));

  it('2.00/2 uniquement si ①②③ tous exacts', () => {
    for (let i = 0; i < 3; i++) {
      const res = evaluateReasoningChallenge(ENQUETE_DEFIS[i], bons(i));
      expect(res.note).toBe(2);
      expect(res.ok).toBe(true);
      expect(res.details.map((d) => d.points)).toEqual([0.5, 0.75, 0.75]);
    }
  });

  it('diagnostics spécifiques + notes partielles exactes', () => {
    // trop_tot en ① (défi 1, choix 1)
    const r1 = evaluateReasoningChallenge(ENQUETE_DEFIS[0], [1, bons(0)[1], bons(0)[2]]);
    expect(r1.details[0].diagnostic).toBe('trop_tot');
    expect(r1.details[0].points).toBe(0);
    expect(r1.note).toBe(1.5);

    // raccourci en ② (défi 1, choix 1)
    const r2 = evaluateReasoningChallenge(ENQUETE_DEFIS[0], [bons(0)[0], 1, bons(0)[2]]);
    expect(r2.details[1].diagnostic).toBe('raccourci');
    expect(r2.details[1].points).toBe(0);
    expect(r2.note).toBe(1.25);

    // validation_incomplete en ③ (défi 3, choix 1)
    const r3 = evaluateReasoningChallenge(ENQUETE_DEFIS[2], [bons(2)[0], bons(2)[1], 1]);
    expect(r3.details[2].diagnostic).toBe('validation_incomplete');
    expect(r3.details[2].message).toContain('نفي الفرضية (ف2)');
    expect(r3.note).toBe(1.25);
  });
});

describe('buildReasoningPreview', () => {
  it('assemble les 3 choix exacts en paragraphe lisible', () => {
    const defi = ENQUETE_DEFIS[0];
    const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
    const preview = buildReasoningPreview(defi, bons);
    expect(preview).toContain('جوابك الجاهز للمصحّح');
    for (let i = 0; i < 3; i++) {
      expect(preview).toContain(defi.etapes[i].choix[bons[i]].texte);
    }
    const vide = buildReasoningPreview(defi, [null, null, null]);
    expect(vide).toContain('[؟]');
  });
});

describe('cycle revanche', () => {
  it('échec -> file -> réussite en revanche -> vide', () => {
    let etat = creerEtatRevanche();
    etat = ajouterALaRevanche(etat, 'enquete-atrazin');
    expect(etat.file).toEqual(['enquete-atrazin']);
    etat = marquerRevancheReussie(etat, 'enquete-atrazin');
    expect(etat.file).toEqual([]);
    expect(etat.terminees).toEqual(['enquete-atrazin']);
  });
});
