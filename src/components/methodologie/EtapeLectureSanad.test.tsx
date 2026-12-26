// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import EtapeLectureSanad, {
  type SanadPicks,
  type SanadValidationPayload,
} from './EtapeLectureSanad';
import { DEFIS_SANAD } from '../../data/methodologie/sanadDefis';
import { evaluateSanadTap, tokenizeSanad } from './sanadEngine';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function Harness({ defiIndex = 0 }: { defiIndex?: number }) {
  const defi = DEFIS_SANAD[defiIndex];
  const [picks, setPicks] = useState<SanadPicks>({
    domaine: null,
    facteur: null,
    objectif: null,
  });
  const [deductionIdx, setDeductionIdx] = useState<0 | 1 | 2 | null>(null);
  const [validation, setValidation] = useState<SanadValidationPayload | null>(null);
  return createElement(EtapeLectureSanad, {
    defi,
    picks,
    onChangePicks: setPicks,
    deductionIdx,
    onChangeDeduction: setDeductionIdx,
    validation,
    showStandaloneFooter: true,
    onStandaloneValidate: setValidation,
  });
}

function mount(defiIndex = 0) {
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => {
    root!.render(createElement(Harness, { defiIndex }));
  });
}

const click = (sel: string) =>
  act(() => {
    (document.querySelector(sel) as HTMLButtonElement | null)?.click();
  });

beforeEach(() => {
  localStorage.clear();
});

afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove();
  zone = undefined;
  document.body.innerHTML = '';
});

describe('EtapeLectureSanad — sélection par plage en 2 clics (sans limite 6 mots) & anti-triche', () => {
  it('sélectionne une plage contiguë de 8+ mots en 2 clics (zéro limite 6 mots), 1 badge fusionné', () => {
    const defi = DEFIS_SANAD[0]; // u1
    mount(0);

    const words = Array.from(document.querySelectorAll('[data-testid^="sanad-word-"]'));
    expect(words.length).toBeGreaterThanOrEqual(35);
    for (const w of words) {
      expect(w.className).toContain('border-0');
      expect(w.className).not.toContain('emerald');
      expect(w.className).not.toContain('rose');
    }

    // 2 clics : début puis fin à +8 mots -> sélectionne toute la plage contiguë de 9 mots sans erreur de limite !
    const dCore = defi.cles.domaine.acceptedWordIndexes[0];
    const startIdx = Math.max(0, dCore - 2);
    const endIdx = Math.min(words.length - 1, startIdx + 8);
    click(`[data-testid="sanad-word-${startIdx}"]`);
    expect(document.querySelector('[data-testid="sanad-range-hint"]')).not.toBeNull();
    click(`[data-testid="sanad-word-${endIdx}"]`);
    expect(document.querySelector('[data-testid="sanad-range-hint"]')).toBeNull();
    expect(document.querySelector('[data-testid="sanad-lens-domaine"]')?.getAttribute('aria-selected')).toBe('true');
    expect(document.querySelectorAll('[data-testid="sanad-run-badge-domaine"]')).toHaveLength(1);
    const selectedCount = document.querySelectorAll('[data-testid^="sanad-word-"][aria-pressed="true"]').length;
    expect(selectedCount).toBe(endIdx - startIdx + 1);
    expect(selectedCount).toBeGreaterThanOrEqual(8);

    // Passer manuellement à ② via التالي ←
    click('[data-testid="sanad-next-lens-btn"]');
    expect(document.querySelector('[data-testid="sanad-lens-facteur"]')?.getAttribute('aria-selected')).toBe('true');
    click(`[data-testid="sanad-word-${defi.cles.facteur.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-word-' + defi.cles.facteur.acceptedWordIndexes[0] + '"]'); // Re-tap clears
    click(`[data-testid="sanad-word-${defi.cles.facteur.acceptedWordIndexes[0]}"]`);

    // Passer manuellement à ③
    click('[data-testid="sanad-next-lens-btn"]');
    expect(document.querySelector('[data-testid="sanad-lens-objectif"]')?.getAttribute('aria-selected')).toBe('true');
    click(`[data-testid="sanad-word-${defi.cles.objectif.acceptedWordIndexes[0]}"]`);

    expect(document.querySelector('[data-testid="sanad-deduction-card"]')).not.toBeNull();
    click(`[data-testid="sanad-deduction-${defi.deduction.correctIndex}"]`);
    click('[data-testid="sanad-hint-btn"]');
    expect(document.querySelector('[data-testid="sanad-hint-text"]')?.textContent).toBeTruthy();

    // Validation → Rayon X + verdict 1.00 / 1.00
    click('[data-testid="sanad-validate-btn"]');
    const xray = document.querySelector('[data-testid="sanad-xray-paragraph"]');
    expect(xray).not.toBeNull();
    expect(document.querySelector('[data-testid="sanad-verdict"]')?.textContent).toContain('1.00 / 1.00');
  });

  it('110/110 DEFIS_SANAD : une plage de 8–12 mots englobant la cible obtient correct, et 100% du texte est rejeté', () => {
    expect(DEFIS_SANAD.length).toBeGreaterThanOrEqual(110);
    for (const defi of DEFIS_SANAD) {
      const toks = tokenizeSanad(defi.texteBrut);
      const total = toks.length;
      const allIdxs = Array.from({ length: total }, (_, i) => i);

      for (const cleId of ['domaine', 'facteur', 'objectif'] as const) {
        const cle = defi.cles[cleId];
        const core = cle.acceptedWordIndexes[0];
        const otherCores = (['domaine', 'facteur', 'objectif'] as const)
          .filter((id) => id !== cleId)
          .flatMap((id) => defi.cles[id].acceptedWordIndexes);
        const spanLen = cle.span[1] - cle.span[0] + 1;
        const lo = Math.max(0, core - 4);
        const hi = Math.min(total - 1, lo + 9); // 10 mots si possible
        const range: number[] = [];
        for (let i = lo; i <= hi; i += 1) range.push(i);
        const overlapsOther = range.length > spanLen + 5 && range.some((idx) => otherCores.includes(idx));
        expect(evaluateSanadTap(defi, cleId, range).status, `${defi.id}:${cleId}`).toBe(
          overlapsOther ? 'miss' : 'correct',
        );
        expect(evaluateSanadTap(defi, cleId, allIdxs).status, `${defi.id}:${cleId}:100%`).toBe('miss');
      }
    }
  });

  it('un tap sur un mot de décor affiche son retour calme piegesDecor après تحقّق', () => {
    const defi = DEFIS_SANAD[0];
    mount(0);
    click(`[data-testid="sanad-word-${defi.cles.domaine.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${defi.piegesDecor[0].wordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${defi.cles.objectif.acceptedWordIndexes[0]}"]`);
    click(`[data-testid="sanad-deduction-${defi.deduction.correctIndex}"]`);
    click('[data-testid="sanad-validate-btn"]');

    const verdict = document.querySelector('[data-testid="sanad-verdict"]')?.textContent ?? '';
    expect(verdict).toContain('0.75 / 1.00');
    expect(verdict).toContain(defi.piegesDecor[0].feedbackAr);
  });
});
