// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import EtapeLectureSanad, {
  type SanadPicks,
  type SanadValidationPayload,
} from './EtapeLectureSanad';
import { DEFIS_SANAD } from '../../data/methodologie/sanadDefis';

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

describe('EtapeLectureSanad — multi-mots (1–6), zéro auto-saut, anti-triche et Rayon X', () => {
  it('permet de surligner 3 mots consécutifs sous ① sans auto-saut, 1 badge fusionné, bloque le 7e mot', () => {
    const defi = DEFIS_SANAD[0]; // u1
    mount(0);

    const words = Array.from(document.querySelectorAll('[data-testid^="sanad-word-"]'));
    expect(words.length).toBeGreaterThanOrEqual(35);
    for (const w of words) {
      expect(w.className).toContain('border-0');
      expect(w.className).not.toContain('emerald');
      expect(w.className).not.toContain('rose');
    }

    // Sélectionner 3 mots consécutifs dans domaine -> la loupe RESTE sur ① (zéro auto-saut !)
    const [dStart, dEnd] = defi.cles.domaine.span;
    const dPhrase: number[] = [];
    for (let i = dStart; i <= Math.min(dEnd, dStart + 2); i += 1) dPhrase.push(i);
    for (const idx of dPhrase) {
      click(`[data-testid="sanad-word-${idx}"]`);
    }
    expect(document.querySelector('[data-testid="sanad-lens-domaine"]')?.getAttribute('aria-selected')).toBe('true');
    expect(document.querySelectorAll('[data-testid="sanad-run-badge-domaine"]')).toHaveLength(1);

    // Tenter de sélectionner jusqu'à 7 mots -> le 7e est bloqué
    const extraIdxs: number[] = [];
    for (let i = 0; i < words.length && extraIdxs.length < 4; i += 1) {
      if (!dPhrase.includes(i)) extraIdxs.push(i);
    }
    for (const idx of extraIdxs) click(`[data-testid="sanad-word-${idx}"]`);
    expect(document.querySelector('[data-testid="sanad-limit-notice"]')?.textContent).toContain('6 كلمات');
    // Retirer les mots en trop pour revenir à une phrase valide
    for (const idx of extraIdxs.slice(0, 3)) click(`[data-testid="sanad-word-${idx}"]`);

    // Passer manuellement à ② via le bouton التالي ←
    click('[data-testid="sanad-next-lens-btn"]');
    expect(document.querySelector('[data-testid="sanad-lens-facteur"]')?.getAttribute('aria-selected')).toBe('true');
    click(`[data-testid="sanad-word-${defi.cles.facteur.acceptedWordIndexes[0]}"]`);
    // Toujours sur ②
    expect(document.querySelector('[data-testid="sanad-lens-facteur"]')?.getAttribute('aria-selected')).toBe('true');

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
