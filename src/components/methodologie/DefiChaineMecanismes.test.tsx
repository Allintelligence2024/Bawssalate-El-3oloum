// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import DefiChaineMecanismes, { shuffleChainCards } from './DefiChaineMecanismes';
import Module3Poches from './Module3Poches';
import { CHAINES_MECANISMES } from '../../data/methodologie/chainesMecanismes';
import { DEFIS_POCHES_V2 } from '../../data/methodologie/academie8Min';
import { getDueMistakes, loadErrorSrs } from '../../utils/errorSrs';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter(node: React.ReactElement) {
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => { root!.render(node); });
}

const click = (el: Element | null) => act(() => { (el as HTMLButtonElement | null)?.click(); });

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove(); zone = undefined;
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('shuffleChainCards — anti-identité', () => {
  it('200 tirages : jamais l\'ordre identité [0,1,2,3] des 4 étapes', () => {
    for (const chain of CHAINES_MECANISMES) {
      const correct = chain.steps.map((s) => s.id);
      const stepSet = new Set(correct);
      for (let i = 0; i < 200; i++) {
        const shuffled = shuffleChainCards(chain);
        expect(shuffled).toHaveLength(5);
        const shown = shuffled.filter((x) => stepSet.has(x.id)).map((x) => x.id);
        expect(shown).not.toEqual(correct);
        expect(new Set(shuffled.map((x) => x.id)).size).toBe(5);
      }
    }
  });
});

describe('DefiChaineMecanismes — parcours 2 étapes dans FocusShell, verdict calme, SRS', () => {
  it('Étape 1 (0 bouton رتّب, 1 clic = intrus) → Étape 2 (ordre 1→4, retrait 1 tap, validation FocusShell, zéro 🔥 أعد الترتيب)', () => {
    const chain = CHAINES_MECANISMES.find((c) => c.id === 'chain-u5-synapse')!;
    monter(createElement(DefiChaineMecanismes, { chainIdInitiale: chain.id, onFermer: () => {} }));

    expect(document.querySelector('[data-testid="defi-chaine-mecanismes"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="chaine-step-1"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="chaine-step-2"]')).toBeNull();
    // Zéro bouton رتّب empilé à l'étape 1
    expect(Array.from(document.querySelectorAll('button')).filter((b) => (b.textContent ?? '').trim() === 'رتّب')).toHaveLength(0);

    const validateBtn = () => document.querySelector('[data-testid="chaine-validate-btn"]') as HTMLButtonElement;
    expect(validateBtn()).toBeTruthy();
    expect(validateBtn().disabled).toBe(true);
    expect(document.body.innerHTML).not.toContain('border-emerald');
    expect(document.body.innerHTML).not.toContain('bg-rose');

    // Mauvais intrus : une vraie étape (1 clic passe directement à l'étape 2)
    click(document.querySelector(`[data-testid="chaine-card-${chain.steps[0].id}"]`));
    expect(document.querySelector('[data-testid="chaine-step-2"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="chaine-intrus-banner"]')).toBeTruthy();

    // Retirer l'intrus avec تغيير revient à l'étape 1
    click(document.querySelector('[data-testid="chaine-change-intrus-btn"]'));
    expect(document.querySelector('[data-testid="chaine-step-1"]')).toBeTruthy();

    // Re-choisir un mauvais intrus + ajouter puis retirer une étape en 1 tap
    click(document.querySelector(`[data-testid="chaine-card-${chain.steps[0].id}"]`));
    const remainingBtns = () => Array.from(document.querySelectorAll('[data-testid^="chaine-remaining-"]')) as HTMLButtonElement[];
    click(remainingBtns()[0]);
    const placedBefore = document.querySelectorAll('[data-testid^="chaine-placed-"]');
    expect(placedBefore).toHaveLength(1);
    click(placedBefore[0]);
    expect(document.querySelectorAll('[data-testid^="chaine-placed-"]')).toHaveLength(0);

    // Placer les 4 restantes puis valider (erreur -> verdict calme, SRS, zéro 🔥 أعد الترتيب)
    for (let i = 0; i < 4; i++) {
      const rem = remainingBtns()[0];
      if (!rem) break;
      click(rem);
    }
    expect(validateBtn().disabled).toBe(false);
    click(validateBtn());

    expect(document.querySelector('[data-testid="chaine-verdict"]')).toBeTruthy();
    expect(document.body.textContent ?? '').not.toContain('🔥 أعد الترتيب');
    const retry = document.querySelector('[data-testid="chaine-optional-retry-btn"]') as HTMLButtonElement | null;
    expect(retry).toBeTruthy();
    const stored = loadErrorSrs();
    expect(stored.some((x) => x.id === `chain:${chain.id}`)).toBe(true);

    // Retry : bon intrus + bon ordre u5
    click(retry);
    click(document.querySelector(`[data-testid="chaine-card-${chain.intrus.id}"]`));
    for (const s of chain.steps) {
      click(document.querySelector(`[data-testid="chaine-remaining-${s.id}"]`));
    }
    expect(validateBtn().disabled).toBe(false);
    click(validateBtn());
    expect(document.body.textContent).toContain('فكرة الباك');
    expect(document.body.textContent).toContain(chain.bacIdea.replace(/<[^>]+>/g, ''));
    expect(document.querySelector('[data-testid="chaine-next-btn"]')).toBeTruthy();
  });
});

describe('Station 01 — échec écrit dans boussole_error_srs_v1', () => {
  it('un mauvais verdict poches enregistre une erreur station récupérable par getDueMistakes', () => {
    monter(createElement(Module3Poches, { onQuitter: () => {}, customDefis: [DEFIS_POCHES_V2[0]] }));
    click(document.querySelector('[data-testid="poches-token-0"]'));
    click(document.querySelector('[data-testid="poches-confirmer-surlignage-btn"]'));
    click(document.querySelector('[data-testid="poches-piege-c2"]'));
    click(document.querySelector('[data-testid="poches-validate-btn"]'));

    const stored = loadErrorSrs();
    const entry = stored.find((x) => x.id.startsWith('station:poches:'));
    expect(entry).toBeTruthy();
    expect(entry!.source).toBe('station');
    expect(entry!.options).toHaveLength(2);
    expect(entry!.titleAr.trim().length).toBeGreaterThan(0);
    const due = getDueMistakes(Date.now() + 3 * 24 * 60 * 60 * 1000, 10);
    expect(due.some((x) => x.id === entry!.id)).toBe(true);
  });
});
