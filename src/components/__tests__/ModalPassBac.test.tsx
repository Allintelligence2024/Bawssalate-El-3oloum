// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ModalPassBac from '../ModalPassBac';
import {
  DATE_EXPIRATION_PASS_BAC,
  MAX_ESSAIS_PASS_BAC,
  SAISON_PASS_BAC,
  reinitialiserRateLimit,
  type PassBacEtat,
} from '../../utils/passBac';
import { PASS_BAC_DEV_SECRET, genererCodePassBac } from '../../utils/passBacCrypto';
import { getSupportCode } from '../../utils/telemetry';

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

function etatFree(): PassBacEtat {
  return {
    actif: false,
    statut: 'free',
    saison: SAISON_PASS_BAC,
    expireLe: DATE_EXPIRATION_PASS_BAC,
  };
}

function etatExpired(): PassBacEtat {
  return {
    actif: false,
    statut: 'expired',
    saison: SAISON_PASS_BAC,
    expireLe: DATE_EXPIRATION_PASS_BAC,
    expiryYear: 2027,
  };
}

describe('ModalPassBac UI', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    reinitialiserRateLimit();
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
    vi.useRealTimers();
  });

  it('affiche صالح حتى 1 جويلية 2027, copie رمز الدعم et ne mentionne aucune carte physique', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );

    const modal = document.querySelector('[data-testid="modal-pass-bac"]');
    expect(modal).toBeTruthy();
    const text = modal!.textContent ?? '';
    expect(text).toContain('صالح حتى 1 جويلية 2027');
    expect(text).not.toMatch(/بطاقة\s*مادية|حكّ|حك |كشط|مكتبة|مكتبات|carte\s*physique|gratter/i);

    const supportCode = document.querySelector('[data-testid="pass-bac-support-code"]')?.textContent?.trim() ?? '';
    expect(supportCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    const btnCopy = document.querySelector('[data-testid="btn-copy-support-code"]') as HTMLButtonElement;
    await act(async () => {
      btnCopy.click();
    });
    expect(writeText).toHaveBeenCalledWith(supportCode);
    expect(btnCopy.textContent).toContain('تمّ النسخ');
  });

  it('rejette un faux code et verrouille 30 s après 5 échecs', async () => {
    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'programme',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );

    const input = document.querySelector('[data-testid="input-code-pass-bac"]') as HTMLInputElement;
    const form = input.closest('form')!;
    const btn = document.querySelector('[data-testid="btn-activer-pass-bac"]') as HTMLButtonElement;

    const saisir = async (val: string) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      await act(async () => {
        setter.call(input, val);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    };

    for (let i = 0; i < MAX_ESSAIS_PASS_BAC; i++) {
      await saisir('0000-0000-0000-0000');
      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
    }

    const erreur = document.querySelector('[data-testid="erreur-code-pass-bac"]');
    expect(erreur?.textContent).toContain('محاولات كثيرة');
    expect(btn.disabled).toBe(true);
    expect(btn.textContent).toMatch(/انتظر\s+\d+\s+ثا/);
  });

  it('active un code valide généré pour le رمز الدعم courant', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-02-10T10:00:00Z'));

    const onActive = vi.fn();
    const supportCode = getSupportCode();
    const validCode = genererCodePassBac({
      serial: 7,
      expiryYear: 2027,
      supportCode,
      secret: PASS_BAC_DEV_SECRET,
    });

    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: etatFree(),
        onFermer: () => {},
        onActive,
      }),
    );

    const input = document.querySelector('[data-testid="input-code-pass-bac"]') as HTMLInputElement;
    const form = input.closest('form')!;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setter.call(input, validCode);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(onActive).toHaveBeenCalledTimes(1);
    const activeBanner = document.querySelector('[data-testid="pass-bac-active-banner"]');
    expect(activeBanner).toBeTruthy();
    expect(activeBanner?.textContent).toContain('مُفعّل');
    expect(activeBanner?.textContent).toContain('1 جويلية');
  });

  it('affiche l’état expiré au 1er juillet 2027', async () => {
    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: etatExpired(),
        onFermer: () => {},
      }),
    );

    const banner = document.querySelector('[data-testid="pass-bac-expired-banner"]');
    expect(banner).toBeTruthy();
    expect(banner?.textContent).toContain('انتهت صلاحية اشتراك دورة');
    expect(banner?.textContent).toContain('1 جويلية');
  });
});
