import { describe, expect, it } from 'vitest';
import { CHAINES_MECANISMES } from './chainesMecanismes';
import { UNITES } from '../programme';

describe('chainesMecanismes — intégrité 11/11', () => {
  it('couvre exactement les 11 unités du programme (u1 → u11)', () => {
    const progIds = UNITES.map((u) => u.id).sort();
    const chainIds = CHAINES_MECANISMES.map((c) => c.unitId).sort();
    expect(progIds).toEqual(['u1', 'u10', 'u11', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9']);
    expect(chainIds).toEqual(progIds);
    expect(CHAINES_MECANISMES).toHaveLength(11);
  });

  it('chaque chaîne : 4 étapes + 1 intrus + explication + bacIdea non vides', () => {
    for (const c of CHAINES_MECANISMES) {
      expect(c.steps, c.id).toHaveLength(4);
      expect(c.intrus.text.trim().length, c.id).toBeGreaterThan(0);
      expect(c.explicationIntrus.trim().length, c.id).toBeGreaterThan(0);
      expect(c.bacIdea.trim().length, c.id).toBeGreaterThan(0);
      expect(c.question.trim().length, c.id).toBeGreaterThan(0);
      for (const s of c.steps) expect(s.text.trim().length, `${c.id}/${s.id}`).toBeGreaterThan(0);
    }
  });

  it('conformité ONEC : formes réduites uniquement dans la bonne unité', () => {
    const byUnit = (id: string) => {
      const c = CHAINES_MECANISMES.find((x) => x.unitId === id)!;
      return [...c.steps.map((s) => s.text), c.intrus.text, c.explicationIntrus, c.bacIdea, c.question].join('\n');
    };
    const u6 = byUnit('u6');
    expect(u6).toContain('NADPH, H⁺');
    expect(u6.match(/NADPH(?!,\s*H⁺)/g) ?? []).toEqual([]);
    const u7 = byUnit('u7');
    expect(u7).toContain('NADH, H⁺');
    expect(u7).toContain('FADH₂');
    expect(u7.match(/NADH(?!,\s*H⁺)/g) ?? []).toEqual([]);
    const all = CHAINES_MECANISMES.map((c) => byUnit(c.unitId)).join('\n');
    expect(all).not.toContain('ربّما');
    expect(all).not.toContain('ربما');
    expect(all).not.toContain('هذا يدلّ على');
    expect(all).not.toContain('يدل على');
  });
});
