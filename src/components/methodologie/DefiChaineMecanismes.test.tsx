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

function cardButton(label: string, match: string): HTMLButtonElement | null {
  const btns = Array.from(document.querySelectorAll('button')).filter((b) => (b.textContent ?? '').trim() === label);
  for (const b of btns) {
    const card = b.closest('div')?.parentElement;
    if (card?.textContent?.includes(match)) return b;
  }
  return null;
}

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

describe('DefiChaineMecanismes — verdict, retry, SRS', () => {
  it('bouton désactivé avant 4 cartes, aucune couleur verdict avant تحقّق, mauvais ordre → 🔥 + SRS, puis réussite après retry', () => {
    const chain = CHAINES_MECANISMES.find((c) => c.id === 'chain-u5-synapse')!;
    monter(createElement(DefiChaineMecanismes, { chainIdInitiale: chain.id, onFermer: () => {} }));

    const validateBtn = () => Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('تحقّق من الترتيب')) as HTMLButtonElement;
    expect(validateBtn()).toBeTruthy();
    expect(validateBtn().disabled).toBe(true);
    expect(zone!.innerHTML).not.toContain('border-emerald');
    expect(zone!.innerHTML).not.toContain('bg-rose');

    // Mauvais intrus : une vraie étape (première étape)
    const firstStepText = chain.steps[0].text.replace(/<[^>]+>/g, '').slice(0, 18);
    click(cardButton('دخيل', firstStepText));
    // Mauvais ordre : afficher les cartes restantes dans l'ordre d'écran (anti-identité ⇒ ≠ correct)
    for (let i = 0; i < 4; i++) {
      const b = Array.from(document.querySelectorAll('button')).find((x) => (x.textContent ?? '').trim() === 'رتّب');
      if (!b) break;
      click(b);
    }
    expect(validateBtn().disabled).toBe(false);
    click(validateBtn());

    const retry = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('أعد الترتيب'));
    expect(retry).toBeTruthy();
    const stored = loadErrorSrs();
    expect(stored.some((x) => x.id === `chain:${chain.id}`)).toBe(true);

    // Retry : vider puis réussir avec le bon intrus + le bon ordre u5
    click(retry!);
    const intrusSlice = chain.intrus.text.replace(/<[^>]+>/g, '').slice(0, 18);
    click(cardButton('دخيل', intrusSlice));
    const orderSlices = [
      'وصول كمون العمل',
      'وهجرة الحويصلات',
      'تثبّت ACh على مستقبلاته',
      'تدفّق داخلي',
    ];
    for (const slice of orderSlices) click(cardButton('رتّب', slice));
    expect(validateBtn().disabled).toBe(false);
    click(validateBtn());
    expect(document.body.textContent).toContain('فكرة الباك');
    expect(document.body.textContent).toContain(chain.bacIdea.replace(/<[^>]+>/g, ''));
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
