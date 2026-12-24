// @vitest-environment jsdom
// Tests UI Path B de la Station 03 : 1 seule histoire scientifique · 2 étapes · surbrillance multi-mots sans auto-saut.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ModuleStyloRouge from './ModuleStyloRouge';
import { ENQUETE_DEFIS } from '../../data/methodologie/academie8Min';
import { DEFIS_PREUVE_DOC } from '../../data/methodologie/preuveDocDefis';
import {
  buildCorrecteurFromEnquete,
  buildEquationRaisonnement,
} from './raisonnementEngine';
import { CLE_ERROR_LOG } from '../../utils/errorLog';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter(node: React.ReactElement) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => {
    root!.render(node);
  });
}

function click(sel: string) {
  const el = document.querySelector(sel) as HTMLButtonElement | null;
  if (!el) throw new Error(`Element not found: ${sel}`);
  act(() => {
    el.click();
  });
}

afterEach(async () => {
  if (root) {
    await act(async () => {
      root!.unmount();
    });
  }
  root = undefined;
  zone?.remove();
  zone = undefined;
  localStorage.clear();
});

describe('Station 03 — Path B (1 histoire · 2 étapes · multi-mots sans auto-saut)', () => {
  it('enchaîne Step 1 (multi-mots sans auto-saut) → Step 2 M2 sur le MÊME probleme sans revanche forcée', () => {
    const onTerminer = vi.fn();
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        onTerminer,
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm2',
      }),
    );

    expect(document.querySelector('[data-testid="stylo-ecran-zero"]')).toBeTruthy();
    click('[data-testid="stylo-ecran-zero-start-btn"]');

    // Step 1 : الخطوة 1 من 2 · أثبتها من الوثيقة
    expect(document.querySelector('[data-testid="methodo-station-header"]')?.textContent).toContain('الخطوة 1 من 2');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;
    expect(document.querySelector('[data-testid="preuve-doc-stage"]')?.innerHTML).not.toContain('emerald');

    // Sélection multi-mots sans auto-saut sur l'affirmation ①
    const aff0 = pd.affirmations[0];
    if (aff0.sourceAttendue === 'unproven') {
      click('[data-testid="preuve-unproven-btn"]');
      expect(document.querySelector('[data-testid="preuve-tab-0"]')?.getAttribute('aria-selected')).toBe('true');
    } else {
      const [s0, s1] = aff0.span!;
      for (let i = s0; i <= Math.min(s1, s0 + 2); i += 1) {
        click(`[data-testid="preuve-${aff0.sourceAttendue}-word-${i}"]`);
      }
      // Toujours sur ① (zéro auto-saut !) + 1 seul badge ① fusionné
      expect(document.querySelector('[data-testid="preuve-tab-0"]')?.getAttribute('aria-selected')).toBe('true');
      expect(document.querySelectorAll('[data-testid="preuve-run-badge-0"]')).toHaveLength(1);
    }

    // Erreur volontaire sur ② pour vérifier : errorLog avec vrai unitId 'u1', navigation libre vers Step 2
    click('[data-testid="preuve-next-claim-btn"]');
    const aff1 = pd.affirmations[1];
    if (aff1.sourceAttendue === 'unproven') {
      click('[data-testid="preuve-docA-word-0"]');
    } else {
      click('[data-testid="preuve-unproven-btn"]');
    }
    click('[data-testid="preuve-next-claim-btn"]');
    const aff2 = pd.affirmations[2];
    if (aff2.sourceAttendue === 'unproven') {
      click('[data-testid="preuve-unproven-btn"]');
    } else {
      click(`[data-testid="preuve-${aff2.sourceAttendue}-word-${aff2.acceptedWordIndexes![0]}"]`);
    }

    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="preuve-verdict"]')?.textContent).toContain('1.00 / 1.50');
    const rawLog = localStorage.getItem(CLE_ERROR_LOG) ?? '[]';
    expect(rawLog).toContain('"u1"');
    expect(rawLog).not.toContain('"u6"');

    // Bouton الخطوة التالية TOUJOURS libre (zéro otage !)
    click('[data-testid="stylo-next-copy-btn"]');
    expect(document.querySelector('[data-testid="methodo-station-header"]')?.textContent).toContain('الخطوة 2 من 2');
    expect(document.querySelector('[data-testid="stylo-probleme"]')?.textContent).toContain(pd.probleme);

    // M2 sur pd.enquete (même histoire !)
    const eq = buildEquationRaisonnement(pd.enquete);
    click(`[data-testid="stylo-choix-0-${eq.etapes[0].correctIndex}"]`);
    click(`[data-testid="stylo-choix-1-${eq.etapes[1].correctIndex}"]`);
    click(`[data-testid="stylo-choix-2-${eq.etapes[2].correctIndex}"]`);
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).toBeTruthy();

    // Fin directe après 2 étapes (zéro 3e étape forcée)
    click('[data-testid="stylo-next-copy-btn"]');
    expect(document.querySelector('[data-testid="module-stylo-rouge-done"]')).toBeTruthy();
    expect(onTerminer).toHaveBeenCalledTimes(1);
  });

  it('Step 2 en M3 ouvre الشكل (أ) و(ب) par défaut sur le MÊME probleme', () => {
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm3',
      }),
    );

    click('[data-testid="stylo-ecran-zero-start-btn"]');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;
    pd.affirmations.forEach((aff, i) => {
      if (aff.sourceAttendue === 'unproven') click('[data-testid="preuve-unproven-btn"]');
      else click(`[data-testid="preuve-${aff.sourceAttendue}-word-${aff.acceptedWordIndexes![0]}"]`);
      if (i < 2) click('[data-testid="preuve-next-claim-btn"]');
    });
    click('[data-testid="stylo-validate-fix-btn"]');
    click('[data-testid="stylo-next-copy-btn"]');

    expect(document.querySelector('[data-testid="correcteur-raisonnement-stage"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="stylo-corr-docs-toggle"]')?.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('[data-testid="correcteur-raisonnement-stage"]')?.textContent).toContain(pd.probleme);

    const cor = buildCorrecteurFromEnquete(pd.enquete);
    cor.segments.forEach((s, i) => {
      if (s.cout > 0) click(`[data-testid="stylo-corr-seg-${i}"]`);
    });
    click(`[data-testid="stylo-corr-note-${String(cor.noteReelle).replace('.', '_')}"]`);
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="stylo-corr-bareme"]')?.textContent).toContain('2.00 / 2.00');
  });

  it('mode banque (1 défi) ouvre directement M2 sans intro', () => {
    const defi = ENQUETE_DEFIS[0];
    monter(createElement(ModuleStyloRouge, { onQuitter: () => {}, customDefis: [defi] }));

    expect(document.querySelector('[data-testid="stylo-ecran-zero"]')).toBeNull();
    expect(document.querySelector('[data-testid="equation-raisonnement-stage"]')).toBeTruthy();
  });
});
