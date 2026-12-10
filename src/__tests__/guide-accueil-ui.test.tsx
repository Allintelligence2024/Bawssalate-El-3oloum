// @vitest-environment jsdom
// Humeurs du guide (MascotteKunz) et invitation au compte depuis الرئيسية (Principal)
// après la première micro-victoire.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import MascotteKunz, { HUMEUR_GUIDE } from '../components/MascotteKunz';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = undefined;
  zone?.remove();
  zone = undefined;
});

async function monter(element: React.ReactElement) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  await act(async () => { root!.render(element); });
  return zone;
}

const boutons = () => [...zone!.querySelectorAll('button')];
const parTexte = (motif: string) =>
  boutons().find((b) => (b.textContent ?? '').replace(/\s+/g, ' ').includes(motif));
const clic = async (b: HTMLElement) => {
  await act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
};

describe('les humeurs du guide', () => {
  it('chaque humeur porte un libellé arabe, sans emoji', async () => {
    for (const [humeur, attendu] of Object.entries(HUMEUR_GUIDE)) {
      await monter(createElement(MascotteKunz, { message: 'سطر واحد', humeur: humeur as never }));
      expect(zone!.textContent).toContain(attendu.etiquette);
      expect(/[\u{1F300}-\u{1FAFF}]/u.test(zone!.textContent ?? '')).toBe(false);
      await act(async () => root!.unmount());
      root = undefined;
      zone!.remove();
      zone = undefined;
    }
  });
});

// ── L'invitation au compte passe par الرئيسية (Principal), après une micro-victoire ──
describe('invitation au compte depuis الرئيسية', () => {
  it('n’apparaît pas avant la première victoire, puis une seule fois', async () => {
    const { default: Principal } = await import('../components/Principal');
    const { migrerEtat } = await import('../utils/etat');
    const creer = vi.fn();
    const plusTard = vi.fn();
    const base = { onOuvrirItem: () => {}, onVoirUnite: () => {}, onDemarrerRevision: () => {} };

    const vierge = migrerEtat({});
    await monter(createElement(Principal, { ...base, etat: vierge, onCreerCompte: creer, onMasquerInvitation: plusTard }));
    expect(zone!.textContent).not.toContain('أوّل انتصار');

    await act(async () => root!.unmount());
    root = undefined;
    zone!.remove();

    // Une leçon terminée = la première micro-victoire.
    const avance = migrerEtat({
      progression: {
        'd1-u1-l1-expression-genique': {
          statut: 'terminee',
          phases: [1, 2, 3, 4, 5, 6],
          lue: true,
          minutes: 12,
          derniereSession: '2026-11-20T10:00:00.000Z',
        } as never,
      },
    });
    await monter(createElement(Principal, { ...base, etat: avance, onCreerCompte: creer, onMasquerInvitation: plusTard }));
    const texte = zone!.textContent ?? '';
    expect(texte).toContain('أوّل انتصار');
    const btnCreer = parTexte('أنشئ حسابي') ?? parTexte('سجّل اسمي وولايتي');
    expect(btnCreer).toBeTruthy();
    await clic(btnCreer!);
    expect(creer).toHaveBeenCalledTimes(1);
    const btnPlusTard = parTexte('نكمّل بلا حساب') ?? parTexte('نكمّل هكذا');
    expect(btnPlusTard).toBeTruthy();
    await clic(btnPlusTard!);
    expect(plusTard).toHaveBeenCalledTimes(1);

    await act(async () => root!.unmount());
    root = undefined;
    zone!.remove();

    // Invitation déjà vue : elle ne revient pas.
    const vue = { ...avance, invitationCompteVue: '2026-11-20T11:00:00.000Z' };
    await monter(createElement(Principal, { ...base, etat: vue, onCreerCompte: creer, onMasquerInvitation: plusTard }));
    expect(zone!.textContent).not.toContain('أوّل انتصار');
  });
});
