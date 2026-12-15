// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FocusShell from '../../components/FocusShell';
import GpsCopieSheet from '../../components/methodologie/GpsCopieSheet';
import HeroProgression from '../../components/progress/HeroProgression';
import { _reinitialiserPileOverlays } from '../../hooks/useOverlayBackGuard';
import { etatVierge } from '../../types';
import { construireArbreAnalyse } from '../arbreAnalyse';
import { enregistrerScoreAutoEpisode } from '../bacEpisodes';
import { assemblerEtatEleve } from '../etatEleve';
import { enregistrerEtapeTexteSchema } from '../methodoStore';
import type { StatsReponses } from '../stats';

function statsVierge(): StatsReponses {
  return {
    justes: 0,
    fausses: 0,
    parSource: {
      phase: { justes: 0, fausses: 0 },
      revision: { justes: 0, fausses: 0 },
      jalon: { justes: 0, fausses: 0 },
      atelier: { justes: 0, fausses: 0 },
      exercice: { justes: 0, fausses: 0 },
    },
    parJour: {},
  };
}

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

async function monter(el: React.ReactElement): Promise<void> {
  if (!zone) {
    zone = document.createElement('div');
    document.body.appendChild(zone);
    root = createRoot(zone);
  }
  await act(async () => {
    root!.render(el);
  });
}

describe('stabilisation vague 1 — back guard + synchronisation مستواي', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    _reinitialiserPileOverlays();
    window.history.replaceState({ base: true }, '', '/');
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount();
      });
    }
    root = undefined;
    zone?.remove();
    zone = undefined;
    vi.restoreAllMocks();
  });

  it('FocusShell pousse un état dans history et ferme sur popstate (history.back)', async () => {
    const onQuitter = vi.fn();
    await monter(
      <FocusShell titre="محطّة 04" onQuitter={onQuitter}>
        <div>contenu</div>
      </FocusShell>,
    );

    const stateApresOuverture = window.history.state as Record<string, unknown> | null;
    expect(typeof stateApresOuverture?.__kunzOverlayId).toBe('number');

    await act(async () => {
      window.history.replaceState({ base: true }, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate', { state: { base: true } }));
    });

    expect(onQuitter).toHaveBeenCalledTimes(1);
  });

  it('GpsCopieSheet ferme sur popstate et nettoie son entrée si fermé manuellement', async () => {
    const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const onFermer = vi.fn();
    await monter(createElement(GpsCopieSheet, { ouvert: true, onFermer }));

    expect(typeof (window.history.state as Record<string, unknown> | null)?.__kunzOverlayId).toBe('number');

    // Fermeture manuelle (bouton ✕) → nettoie l'entrée fantôme sans déclencher onFermer en boucle
    await monter(createElement(GpsCopieSheet, { ouvert: false, onFermer }));
    expect(backSpy).toHaveBeenCalledTimes(1);
    expect(onFermer).not.toHaveBeenCalled();

    // Réouverture puis retour arrière Android (popstate)
    backSpy.mockClear();
    await monter(createElement(GpsCopieSheet, { ouvert: true, onFermer }));
    await act(async () => {
      window.history.replaceState({ base: true }, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate', { state: { base: true } }));
    });
    expect(onFermer).toHaveBeenCalledTimes(1);
    expect(backSpy).not.toHaveBeenCalled();
  });

  it('superposition FocusShell + GpsCopieSheet : le 1er retour ferme uniquement GpsCopieSheet', async () => {
    const onQuitterShell = vi.fn();
    const onFermerGps = vi.fn();

    await monter(
      <div>
        <FocusShell titre="اختبار" onQuitter={onQuitterShell}>
          <div>atelier</div>
        </FocusShell>
        <GpsCopieSheet ouvert onFermer={onFermerGps} />
      </div>,
    );

    const tokenGps = (window.history.state as Record<string, unknown>).__kunzOverlayId as number;
    const tokenShell = tokenGps - 1;

    // Retour arrière → restaure l'état du FocusShell
    await act(async () => {
      window.history.replaceState({ base: true, __kunzOverlayId: tokenShell }, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate', { state: { base: true, __kunzOverlayId: tokenShell } }));
    });

    expect(onFermerGps).toHaveBeenCalledTimes(1);
    expect(onQuitterShell).not.toHaveBeenCalled();

    // Second retour arrière → ferme FocusShell
    await act(async () => {
      window.history.replaceState({ base: true }, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate', { state: { base: true } }));
    });
    expect(onQuitterShell).toHaveBeenCalledTimes(1);
  });

  it('مستواي / HeroProgression incrémente activités, XP et série qualitative après la Station 04', async () => {
    const etat = etatVierge();
    const avant = construireArbreAnalyse(etat, statsVierge());
    expect(avant.racine.activitesTotal).toBe(0);
    expect(avant.racine.xp).toBe(0);
    expect(avant.racine.joursSuite).toBe(0);

    enregistrerEtapeTexteSchema('texte-intro', 1);
    enregistrerEtapeTexteSchema('texte-dev', 1);
    enregistrerEtapeTexteSchema('schema-fleches', 1);
    enregistrerEtapeTexteSchema('schema-titre', 1);

    const eleve = assemblerEtatEleve(etat);
    const apres = construireArbreAnalyse(etat, statsVierge(), undefined, undefined, eleve);

    expect(apres.racine.activitesTotal).toBeGreaterThanOrEqual(4);
    expect(apres.racine.xp).toBeGreaterThan(0);
    expect(apres.racine.joursSuite).toBeGreaterThanOrEqual(1);
    expect(apres.racine.joursSemaine.some((j) => j.estAujourdhui && j.actif)).toBe(true);

    await monter(createElement(HeroProgression, { racine: apres.racine, etatEleve: eleve }));
    const actChip = document.body.querySelector('[data-testid="hero-activities-chip"]');
    const xpChip = document.body.querySelector('[data-testid="hero-xp-chip"]');
    const streakChip = document.body.querySelector('[data-testid="hero-streak-chip"]');
    expect(actChip?.textContent?.trim()).not.toBe('0 نشاط');
    expect(xpChip?.textContent?.trim()).not.toBe('0 XP');
    expect(xpChip?.textContent).toContain('80 XP');
    expect(streakChip?.textContent).not.toContain('ابدأ اليوم');
  });

  it('مستواي incrémente activités, XP et série après un épisode Bac évalué', () => {
    const etat = etatVierge();
    enregistrerScoreAutoEpisode({
      sujetId: '2026-1',
      exercice: 1,
      note: 4.5,
      bareme: 5,
      plein: 5,
      totalIndicateurs: 6,
    });

    const eleve = assemblerEtatEleve(etat);
    const apres = construireArbreAnalyse(etat, statsVierge(), undefined, undefined, eleve);

    expect(apres.racine.activitesTotal).toBeGreaterThanOrEqual(1);
    expect(apres.racine.xp).toBeGreaterThanOrEqual(45);
    expect(apres.racine.joursSuite).toBeGreaterThanOrEqual(1);
  });

  it('bouton Retour matériel Android (Capacitor.Plugins.App.backButton) ferme les overlays en LIFO puis se détache', async () => {
    const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const removeSpy = vi.fn();
    let backCallback: (() => void) | null = null;

    const w = window as unknown as {
      Capacitor?: {
        Plugins?: {
          App?: {
            addListener: (event: 'backButton', cb: () => void) => { remove: () => void };
          };
        };
      };
    };
    w.Capacitor = {
      Plugins: {
        App: {
          addListener: (_event, cb) => {
            backCallback = cb;
            return { remove: removeSpy };
          },
        },
      },
    };

    try {
      const onQuitterShell = vi.fn();
      const onFermerGps = vi.fn();

      await monter(
        <div>
          <FocusShell titre="اختبار كاباسيتور" onQuitter={onQuitterShell}>
            <div>atelier</div>
          </FocusShell>
          <GpsCopieSheet ouvert onFermer={onFermerGps} />
        </div>,
      );

      expect(backCallback).toBeTypeOf('function');

      // 1er appui Retour matériel → ferme GpsCopieSheet uniquement
      await act(async () => {
        backCallback?.();
      });
      expect(onFermerGps).toHaveBeenCalledTimes(1);
      expect(onQuitterShell).not.toHaveBeenCalled();
      expect(removeSpy).not.toHaveBeenCalled();

      // 2e appui Retour matériel → ferme FocusShell et détache le listener natif
      await act(async () => {
        backCallback?.();
      });
      expect(onQuitterShell).toHaveBeenCalledTimes(1);
      expect(removeSpy).toHaveBeenCalledTimes(1);
      expect(backSpy).toHaveBeenCalled();
    } finally {
      delete w.Capacitor;
    }
  });
});

