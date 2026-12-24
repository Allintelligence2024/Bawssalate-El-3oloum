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

describe('EtapeLectureSanad — anti-triche, auto-enchaînement et Rayon X', () => {
  it('aucun style vert/rouge avant تحقّق et auto-enchaînement ① → ② → ③ en 3 taps', () => {
    const defi = DEFIS_SANAD[0]; // u1
    mount(0);

    // Tous les mots bruts ont zéro bordure / zéro vert / zéro rouge
    const words = Array.from(document.querySelectorAll('[data-testid^="sanad-word-"]'));
    expect(words.length).toBeGreaterThanOrEqual(35);
    for (const w of words) {
      expect(w.className).toContain('border-0');
      expect(w.className).not.toContain('emerald');
      expect(w.className).not.toContain('rose');
    }

    expect(document.querySelector('[data-testid="sanad-deduction-card"]')).toBeNull();
    expect((document.querySelector('[data-testid="sanad-validate-btn"]') as HTMLButtonElement).disabled).toBe(true);

    // Tap 1 → ① المجال, puis passe automatiquement à ② المتدخّل
    click(`[data-testid="sanad-word-${defi.cles.domaine.acceptedWordIndexes[0]}"]`);
    expect(document.querySelector('[data-testid="sanad-lens-facteur"]')?.getAttribute('aria-selected')).toBe('true');

    // Tap 2 → ② المتدخّل, puis passe automatiquement à ③ الهدف
    click(`[data-testid="sanad-word-${defi.cles.facteur.acceptedWordIndexes[0]}"]`);
    expect(document.querySelector('[data-testid="sanad-lens-objectif"]')?.getAttribute('aria-selected')).toBe('true');

    // Tap 3 → ③ الهدف : la carte de déduction apparaît, zéro vert avant تحقّق
    click(`[data-testid="sanad-word-${defi.cles.objectif.acceptedWordIndexes[0]}"]`);
    expect(document.querySelector('[data-testid="sanad-deduction-card"]')).not.toBeNull();
    expect((document.querySelector('[data-testid="sanad-validate-btn"]') as HTMLButtonElement).disabled).toBe(true);

    const selectedWords = Array.from(document.querySelectorAll('[data-testid^="sanad-word-"][aria-pressed="true"]'));
    expect(selectedWords).toHaveLength(3);
    for (const w of selectedWords) {
      expect(w.className).toContain('bg-sky-500/20');
      expect(w.className).not.toContain('emerald');
      expect(w.className).not.toContain('rose');
    }

    // Sélection d'une option de déduction → neutre/bleu, active تحقّق
    const optBtn = document.querySelector(`[data-testid="sanad-deduction-${defi.deduction.correctIndex}"]`) as HTMLButtonElement;
    click(`[data-testid="sanad-deduction-${defi.deduction.correctIndex}"]`);
    expect(optBtn.className).toContain('bg-sky-500/15');
    expect(optBtn.className).not.toContain('emerald');
    expect((document.querySelector('[data-testid="sanad-validate-btn"]') as HTMLButtonElement).disabled).toBe(false);

    // Hint toggle fonctionne
    click('[data-testid="sanad-hint-btn"]');
    expect(document.querySelector('[data-testid="sanad-hint-text"]')?.textContent).toBeTruthy();

    // Validation → Rayon X + verdict 1.00 / 1.00
    click('[data-testid="sanad-validate-btn"]');
    const xray = document.querySelector('[data-testid="sanad-xray-paragraph"]');
    expect(xray).not.toBeNull();
    const fluffs = xray!.querySelectorAll('[data-xray-kind="fluff"]');
    expect(fluffs.length).toBeGreaterThan(0);
    for (const f of Array.from(fluffs)) {
      expect(f.className).toContain('opacity-35');
    }
    expect(xray!.querySelector('[data-xray-kind="domaine"]')?.className).toContain('opacity-100');
    expect(xray!.querySelector('[data-xray-kind="facteur"]')?.className).toContain('opacity-100');
    expect(xray!.querySelector('[data-xray-kind="objectif"]')?.className).toContain('opacity-100');
    expect(document.querySelector('[data-testid="sanad-verdict"]')?.textContent).toContain('1.00 / 1.00');
  });

  it('un tap sur un mot de décor affiche son retour calme piegesDecor après تحقّق', () => {
    const defi = DEFIS_SANAD[0];
    mount(0);
    click(`[data-testid="sanad-word-${defi.cles.domaine.acceptedWordIndexes[0]}"]`);
    click(`[data-testid="sanad-word-${defi.piegesDecor[0].wordIndexes[0]}"]`);
    click(`[data-testid="sanad-word-${defi.cles.objectif.acceptedWordIndexes[0]}"]`);
    click(`[data-testid="sanad-deduction-${defi.deduction.correctIndex}"]`);
    click('[data-testid="sanad-validate-btn"]');

    const verdict = document.querySelector('[data-testid="sanad-verdict"]')?.textContent ?? '';
    expect(verdict).toContain('0.75 / 1.00');
    expect(verdict).toContain(defi.piegesDecor[0].feedbackAr);
  });
});
