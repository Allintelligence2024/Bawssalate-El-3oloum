import { describe, expect, it } from 'vitest';
import { noterStrict, roundQuarter, type StrictSpec } from './strictOnecScore';

const SPEC2: StrictSpec = {
  requiredGroups: [
    { id: 'analyser', labelAr: 'الفعل الإجرائي «حلّل»', planStepAr: 'قراءة القيم بالوحدة دون تفسير', tokenIds: ['حلّل'] },
    { id: 'conclure', labelAr: 'الفعل الإجرائي «استنتج»', planStepAr: 'استنتاج مباشر في نهاية التحليل', tokenIds: ['استنتج'] },
  ],
  toleratedTokenIds: ['منحنى', 'ثمّ'],
};

const ALL_WORDS = ['حلّل', 'منحنى', 'تغيّر', 'نسبة', 'تشكل', 'ARNm', 'بدلالة', 'تركيز', 'α-أمانيتين،', 'ثمّ', 'استنتج', 'تأثير', 'هذه', 'المادة', 'على', 'الخلية', 'الحيّة.'];

describe('noterStrict — barème 0.25 / 0', () => {
  it('0 mot surligné + ② faux → 0.00', () => {
    const r = noterStrict(SPEC2, [], false);
    expect(r.scoreTotal).toBe(0);
    expect(r.maxTotal).toBe(0.75);
    expect(r.isMastered).toBe(false);
  });

  it('1 seul requis trouvé sur 2 + 0 bruit + ② faux → 0.25 (gain partiel strict)', () => {
    const r = noterStrict(SPEC2, ['حلّل'], false);
    expect(r.scoreEtape1).toBe(0.25);
    expect(r.scoreTotal).toBe(0.25);
    expect(r.groupesValides).toEqual(['analyser']);
    expect(r.groupesManques).toEqual(['conclure']);
  });

  it('2 requis + 1 tolerated + 0 bruit + ② juste → 0.75 / 0.75 isMastered', () => {
    const r = noterStrict(SPEC2, ['حلّل', 'استنتج', 'منحنى'], true);
    expect(r.scoreTotal).toBe(0.75);
    expect(r.maxTotal).toBe(0.75);
    expect(r.isMastered).toBe(true);
    expect(r.toleratedSelectionnes).toEqual(['منحنى']);
    expect(r.noiseTokenIds).toEqual([]);
  });

  it('2 requis + 1 noise + ② juste → 0.50 / 0.75, non maîtrisé', () => {
    const r = noterStrict(SPEC2, ['حلّل', 'استنتج', 'الخلية'], true);
    expect(r.scoreEtape1).toBe(0.25);
    expect(r.scoreTotal).toBe(0.5);
    expect(r.isMastered).toBe(false);
    expect(r.noiseTokenIds).toEqual(['الخلية']);
  });

  it('anti-spam : 100 % des mots surlignés + ② faux → 0.00 ; avec ② juste → 0.25 uniquement', () => {
    const faux = noterStrict(SPEC2, ALL_WORDS, false);
    expect(faux.scoreTotal).toBe(0);
    const juste = noterStrict(SPEC2, ALL_WORDS, true);
    expect(juste.scoreTotal).toBe(0.25);
    expect(juste.scoreEtape1).toBe(0);
    expect(juste.isMastered).toBe(false);
  });

  it('tous les scores sont des multiples exacts de 0.25, jamais négatifs', () => {
    const cases = [[], ['حلّل'], ALL_WORDS, ['حلّل', 'استنتج', 'منحنى', 'ثمّ', 'نسبة']];
    for (const sel of cases) {
      for (const e2 of [true, false]) {
        const r = noterStrict(SPEC2, sel, e2);
        for (const v of [r.scoreEtape1, r.scoreTotal]) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v * 4).toBe(Math.round(v * 4));
        }
        expect(roundQuarter(0.26)).toBe(0.25);
      }
    }
  });
});
