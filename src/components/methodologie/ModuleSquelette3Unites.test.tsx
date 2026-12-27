// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ModuleSquelette3Unites from './ModuleSquelette3Unites';
import { GRAPH_DEFIS } from '../../data/methodologie/academie8Min';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

const click = (sel: string) => act(() => {
  (document.querySelector(sel) as HTMLButtonElement | null)?.click();
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove(); zone = undefined;
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('Station 02 barres — instruction, en-tête, valeurs centrées', () => {
  it('curare : العمود المرجعي (الشاهد), jamais المنحنى dans ①, en-tête propre, barres 25/3 centrées', () => {
    const curare = GRAPH_DEFIS.find((d) => d.id === 'g-curare-ppse')!;
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    // mode banque (1 défi) => M2 direct, intro sautée
    act(() => { root!.render(createElement(ModuleSquelette3Unites, { onQuitter: () => {}, customDefis: [curare] })); });

    const body = document.body.textContent ?? '';
    expect(body).toContain('العمود المرجعي (الشاهد)');
    expect(body).not.toContain('3 دقائق · 3 تحدّيات');
    expect(body).not.toContain('بلا كتابة');
    const header = document.querySelector('[data-testid="methodo-station-header"]')?.textContent ?? '';
    expect(header).toContain('التحدّي');
    expect(header).not.toContain('≈');

    const svg = document.querySelector('[data-testid="squelette-graphe"] svg')!;
    expect(svg).toBeTruthy();
    const rects = Array.from(svg.querySelectorAll('rect')).filter((r) => {
      const fill = r.getAttribute('fill') ?? '';
      return fill.includes('emerald') || fill.includes('danger');
    });
    expect(rects.length).toBe(2);
    const h = rects.map((r) => Number(r.getAttribute('height')));
    expect(h[0]).toBeGreaterThan(h[1] * 5);

    const texts = Array.from(svg.querySelectorAll('text'));
    const v25 = texts.find((t) => t.textContent?.trim() === '25');
    const v3 = texts.find((t) => t.textContent?.trim() === '3');
    expect(v25).toBeTruthy();
    expect(v3).toBeTruthy();
    for (const t of [v25!, v3!]) {
      expect(t.getAttribute('text-anchor') ?? t.getAttribute('textAnchor')).toBe('middle');
      const x = Number(t.getAttribute('x'));
      const rect = rects.find((r) => Number(r.getAttribute('x')) + Number(r.getAttribute('width')) / 2 === x);
      expect(rect).toBeTruthy();
      expect(t.querySelector('tspan')).toBeTruthy();
    }
  });

  it('après soumission avec erreur partielle, le CTA passe à التالي (zéro blocage sur تحقّق) et avance jusqu’à la fin', () => {
    const curare = GRAPH_DEFIS.find((d) => d.id === 'g-curare-ppse')!;
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    let exited = false;
    act(() => {
      root!.render(createElement(ModuleSquelette3Unites, { onQuitter: () => {}, customDefis: [curare], onExitCustom: () => { exited = true; } }));
    });

    // Sélectionne volontairement un mauvais choix à l'étape 3 pour provoquer une erreur partielle
    const firstDom = curare.domaines[0].id;
    click(`[data-testid="squelette-domaine-${firstDom}"]`);
    click('[data-testid="squelette-tendance-moins"]');
    click('[data-testid="squelette-valeur-depart-0"]');
    click('[data-testid="squelette-valeur-arrivee-0"]');
    click('[data-testid="squelette-unite-0"]');
    const wrongConcl = curare.conclusions?.findIndex((c) => !c.correct) ?? 1;
    click(`[data-testid="squelette-conclusion-${wrongConcl}"]`);
    click('[data-testid="squelette-validate-btn"]');

    // Le bouton principal doit passer immédiatement à squelette-next-tour-btn (jamais coincé sur تحقّق)
    expect(document.querySelector('[data-testid="squelette-validate-btn"]')).toBeNull();
    const nextBtn = document.querySelector('[data-testid="squelette-next-tour-btn"]') as HTMLButtonElement | null;
    expect(nextBtn).not.toBeNull();
    expect(document.querySelector('[data-testid="squelette-retry-btn"]')).not.toBeNull();
    // P0-2 & P0-4 : zéro mensonge « جولة الثأر », [تعديل] masqué après soumission
    expect(document.body.textContent ?? '').not.toContain('جولة الثأر');
    const editBtns = Array.from(document.querySelectorAll('button')).filter((b) => b.textContent?.includes('[تعديل]'));
    expect(editBtns).toHaveLength(0);
    act(() => { nextBtn!.click(); });
    expect(exited).toBe(true);
  });

  it('une session de 3 défis (customDefis de longueur 3) affiche module-squelette-done au lieu de onExitCustom()', () => {
    const trio = GRAPH_DEFIS.slice(0, 3);
    expect(trio).toHaveLength(3);
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    let exited = false;
    act(() => {
      root!.render(createElement(ModuleSquelette3Unites, {
        onQuitter: () => {},
        customDefis: trio,
        skipIntro: true,
        onExitCustom: () => { exited = true; },
      }));
    });

    // Parcourir les 3 défis (tri, m2, correcteur) sans blocage
    for (let idx = 0; idx < 3; idx += 1) {
      const triBtns = document.querySelectorAll('[data-testid^="squelette-tri-"][data-testid$="-valide"]');
      const corrParfaite = document.querySelector('[data-testid="squelette-corr-perfect-btn"]') as HTMLButtonElement | null;
      if (triBtns.length > 0) {
        triBtns.forEach((b) => act(() => { (b as HTMLButtonElement).click(); }));
      } else if (corrParfaite) {
        act(() => { corrParfaite.click(); });
        const noteBtn = document.querySelector('[data-testid="squelette-corr-note-1"]') as HTMLButtonElement | null;
        if (noteBtn) act(() => { noteBtn.click(); });
      } else {
        const d = trio[idx];
        const firstDom = d.domaines[0].id;
        click(`[data-testid="squelette-domaine-${firstDom}"]`);
        const tendBtn = document.querySelector('[data-testid^="squelette-tendance-"]') as HTMLButtonElement | null;
        if (tendBtn) act(() => { tendBtn.click(); });
        click('[data-testid="squelette-valeur-depart-0"]');
        click('[data-testid="squelette-valeur-arrivee-0"]');
        click('[data-testid="squelette-unite-0"]');
        const concl0 = document.querySelector('[data-testid="squelette-conclusion-0"]') as HTMLButtonElement | null;
        if (concl0) act(() => { concl0.click(); });
      }
      click('[data-testid="squelette-validate-btn"]');
      click('[data-testid="squelette-next-tour-btn"]');
    }

    expect(exited).toBe(false);
    expect(document.querySelector('[data-testid="module-squelette-done"]')).not.toBeNull();
  });

  it('B2 : squelette-phrase-live est rendu dans focus-shell-footer juste au-dessus de squelette-validate-btn (disabled jusqu’au choix ③)', () => {
    const defi = GRAPH_DEFIS[0];
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    act(() => {
      root!.render(createElement(ModuleSquelette3Unites, { onQuitter: () => {}, customDefis: [defi] }));
    });

    const footer = document.querySelector('[data-testid="focus-shell-footer"]');
    expect(footer).not.toBeNull();
    const live = footer!.querySelector('[data-testid="squelette-phrase-live"]');
    const btn = footer!.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement | null;
    expect(live).not.toBeNull();
    expect(btn).not.toBeNull();
    // phrase-live doit précéder validate-btn dans le DOM du footer
    expect(live!.compareDocumentPosition(btn!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(btn!.disabled).toBe(true);

    // Choix ① puis ② : toujours disabled
    click(`[data-testid="squelette-domaine-${defi.domaines[0].id}"]`);
    expect((document.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement).disabled).toBe(true);
    click('[data-testid="squelette-tendance-baisse"]');
    click('[data-testid="squelette-valeur-depart-0"]');
    click('[data-testid="squelette-valeur-arrivee-2"]');
    click('[data-testid="squelette-unite-0"]');
    expect((document.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement).disabled).toBe(true);

    // Choix ③ : débloqué !
    click('[data-testid="squelette-conclusion-0"]');
    expect((document.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement).disabled).toBe(false);
  });
});
