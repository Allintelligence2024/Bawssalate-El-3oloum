// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import DossierExerciceDrawer from './DossierExerciceDrawer';
import { VISUELS_PREUVE_DOC, DEFIS_PREUVE_DOC } from '../../data/methodologie/preuveDocDefis';

let root: Root | undefined;
let host: HTMLDivElement | undefined;

function renderNode(node: React.ReactNode) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => {
    root!.render(node);
  });
  return host;
}

afterEach(async () => {
  if (root) {
    await act(async () => {
      root!.unmount();
    });
  }
  root = undefined;
  host?.remove();
  host = undefined;
});

describe('DossierExerciceDrawer', () => {
  it('ouvre le tiroir, n’affiche que les onglets non vides, rend DocumentSvtVisuel et ferme proprement', () => {
    const pd = DEFIS_PREUVE_DOC[0];
    const visuel = VISUELS_PREUVE_DOC[pd.id];
    const container = renderNode(
      createElement(DossierExerciceDrawer, {
        defaultTab: 'docs',
        sanadText: pd.probleme,
        visuel,
        docA: pd.docA,
        docB: pd.docB,
        reponsesValidees: [{ titre: 'ادّعاء 1', texte: 'نتيجة مصادَق عليها' }],
      }),
    );

    expect(container.querySelector('[data-testid="dossier-exercice-drawer"]')).toBeNull();
    act(() => {
      (container.querySelector('[data-testid="dossier-exercice-btn"]') as HTMLButtonElement).click();
    });

    // P0-6 : rendu via createPortal dans document.body (hors du conteneur parent)
    expect(container.querySelector('[data-testid="dossier-exercice-drawer"]')).toBeNull();
    expect(document.body.querySelector('[data-testid="dossier-exercice-drawer"]')).not.toBeNull();
    expect(document.body.querySelector('[data-testid="dossier-tab-sanad"]')).not.toBeNull();
    expect(document.body.querySelector('[data-testid="dossier-tab-docs"]')).not.toBeNull();
    expect(document.body.querySelector('[data-testid="dossier-tab-answers"]')).not.toBeNull();

    act(() => {
      (document.body.querySelector('[data-testid="dossier-tab-docs"]') as HTMLButtonElement).click();
    });
    expect(document.body.querySelector('[data-testid="document-svt-visuel"]')).not.toBeNull();

    act(() => {
      (document.body.querySelector('[data-testid="dossier-tab-answers"]') as HTMLButtonElement).click();
    });
    expect(document.body.querySelector('[data-testid="dossier-panel-answers"]')?.textContent).toContain('نتيجة مصادَق عليها');

    act(() => {
      (document.body.querySelector('[data-testid="dossier-exercice-close"]') as HTMLButtonElement).click();
    });
    expect(document.body.querySelector('[data-testid="dossier-exercice-drawer"]')).toBeNull();
  });

  it('ferme le tiroir via la touche Escape', () => {
    const container = renderNode(
      createElement(DossierExerciceDrawer, {
        sanadText: 'سند تجريبي',
      }),
    );
    act(() => {
      (container.querySelector('[data-testid="dossier-exercice-btn"]') as HTMLButtonElement).click();
    });
    expect(document.body.querySelector('[data-testid="dossier-exercice-drawer"]')).not.toBeNull();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(document.body.querySelector('[data-testid="dossier-exercice-drawer"]')).toBeNull();
  });

  it('masque l’onglet إجاباتي quand aucune réponse validée n’est fournie', () => {
    const container = renderNode(
      createElement(DossierExerciceDrawer, {
        sanadText: 'سند تجريبي فقط',
      }),
    );
    act(() => {
      (container.querySelector('[data-testid="dossier-exercice-btn"]') as HTMLButtonElement).click();
    });
    expect(document.body.querySelector('[data-testid="dossier-panel-sanad"]')).not.toBeNull();
    expect(document.body.querySelector('[data-testid="dossier-tab-answers"]')).toBeNull();
    expect(document.body.querySelector('[data-testid="dossier-tab-docs"]')).toBeNull();
  });
});
