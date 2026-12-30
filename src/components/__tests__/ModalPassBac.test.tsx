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
    vi.unstubAllEnvs();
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

    const toggle = document.querySelector('[data-testid="pass-bac-redeem-toggle"]') as HTMLButtonElement;
    await act(async () => { toggle.click(); });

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
    vi.stubEnv('VITE_PASS_BAC_SECRET', PASS_BAC_DEV_SECRET);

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

    const toggle = document.querySelector('[data-testid="pass-bac-redeem-toggle"]') as HTMLButtonElement;
    await act(async () => { toggle.click(); });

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

  it('affiche le titre contextuel unité et les 2 onglets de paiement', async () => {
    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'programme',
        uniteId: 'u4',
        uniteTitre: 'الدفاع عن الذات',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );
    const modal = document.querySelector('[data-testid="modal-pass-bac"]');
    expect(modal?.textContent).toContain('افتح وحدة الدفاع عن الذات وباقي البرنامج');
    const tablist = document.querySelector('[role="tablist"]');
    expect(tablist).toBeTruthy();
    const tabEdahabia = document.querySelector('[data-testid="pass-bac-tab-edahabia"]') as HTMLButtonElement;
    const tabBaridi = document.querySelector('[data-testid="pass-bac-tab-baridimob"]') as HTMLButtonElement;
    expect(tabEdahabia.getAttribute('role')).toBe('tab');
    expect(tabEdahabia.textContent?.trim()).toBe('البطاقة الذهبية');
    expect(modal?.textContent).not.toContain('CIB');
    expect(tabEdahabia.className).toContain('whitespace-nowrap');
    expect(tabBaridi.className).toContain('whitespace-nowrap');
    expect(tabBaridi.getAttribute('aria-selected')).toBe('true');
    expect(tabEdahabia.getAttribute('aria-selected')).toBe('false');

    // Clic sur البطاقة الذهبية sans Chargily → bouton de repli pleine largeur
    await act(async () => { tabEdahabia.click(); });
    expect(tabEdahabia.getAttribute('aria-selected')).toBe('true');
    const fallbackBtn = document.querySelector('[data-testid="btn-pass-bac-edahabia-fallback"]') as HTMLButtonElement;
    expect(fallbackBtn).toBeTruthy();
    expect(fallbackBtn.className).toContain('w-full');
    await act(async () => { fallbackBtn.click(); });
    expect(tabBaridi.getAttribute('aria-selected')).toBe('true');

    // Code appareil présent à l'intérieur du panneau بريدي موب / CCP
    const baridiPanel = document.querySelector('#pass-bac-panel-baridimob');
    expect(baridiPanel?.querySelector('[data-testid="pass-bac-support-code-box"]')).toBeTruthy();

    // Message APK + navigateur dans la note de sauvegarde (accordéon)
    const toggle = document.querySelector('[data-testid="pass-bac-redeem-toggle"]') as HTMLButtonElement;
    await act(async () => { toggle.click(); });
    const backup = document.querySelector('[data-testid="pass-bac-backup-warning"]');
    expect(backup?.textContent).toContain('في حال مسح بيانات التطبيق أو المتصفّح على هذا الهاتف');
  });

  it('affiche les titres contextuels sujets_bac et mode_survie', async () => {
    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'sujets_bac',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );
    expect(document.querySelector('[data-testid="pass-bac-modal-title"]')?.textContent).toContain('مواضيع الباك الرسمية');

    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'mode_survie',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );
    expect(document.querySelector('[data-testid="pass-bac-modal-title"]')?.textContent).toContain('عندي فرض غدًا');
  });

  it('construit le message WhatsApp parent avec le vrai numéro et le contexte réel', async () => {
    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );
    const btn = document.querySelector('[data-testid="btn-pass-bac-parent-whatsapp"]') as HTMLAnchorElement;
    expect(btn).toBeTruthy();
    const href = btn.getAttribute('href') ?? '';
    expect(href).toContain('https://wa.me/213778868729?text=');
    const decoded = decodeURIComponent(href.split('text=')[1] ?? '');
    expect(decoded).toContain('500 دج');
    expect(decoded).toContain('رمز جهازي');
    expect(decoded).toContain(getSupportCode());
    const { PASS_BAC_PAIEMENT } = await import('../../config/paiementPassBac');
    if (PASS_BAC_PAIEMENT.rip) expect(decoded).toContain(PASS_BAC_PAIEMENT.rip);
    if (PASS_BAC_PAIEMENT.ccp) expect(decoded).toContain(PASS_BAC_PAIEMENT.ccp);
    if (PASS_BAC_PAIEMENT.titulaire) expect(decoded).toContain(PASS_BAC_PAIEMENT.titulaire);
  });

  it('toggle code : replié par défaut puis ouvre et refuse un code invalide proprement', async () => {
    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );
    expect(document.querySelector('[data-testid="input-code-pass-bac"]')).toBeNull();
    const toggle = document.querySelector('[data-testid="pass-bac-redeem-toggle"]') as HTMLButtonElement;
    expect(toggle).toBeTruthy();
    await act(async () => { toggle.click(); });
    const input = document.querySelector('[data-testid="input-code-pass-bac"]') as HTMLInputElement;
    expect(input).toBeTruthy();
    const form = input.closest('form')!;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setter.call(input, '0000-0000-0000-0000');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    const err = document.querySelector('[data-testid="erreur-code-pass-bac"]');
    expect(err?.textContent).toBeTruthy();
    expect(document.querySelector('[data-testid="input-code-pass-bac"]')).toBeTruthy();
  });

  it('sélectionne البطاقة الذهبية par défaut et ajoute le lien parent /pay?ref= quand Chargily est configuré', async () => {
    vi.stubEnv('VITE_CHARGILY_CHECKOUT_URL', 'https://boussole-chargily.workers.dev/api/checkout');
    vi.stubEnv('VITE_CHARGILY_CIB_ENABLED', 'false');

    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: etatFree(),
        onFermer: () => {},
      }),
    );

    const tabEdahabia = document.querySelector('[data-testid="pass-bac-tab-edahabia"]') as HTMLButtonElement;
    expect(tabEdahabia.getAttribute('aria-selected')).toBe('true');
    expect(tabEdahabia.textContent?.trim()).toBe('البطاقة الذهبية');

    const cta = document.querySelector('[data-testid="btn-pass-bac-edahabia"]') as HTMLButtonElement;
    expect(cta?.textContent).toContain('ادفع 500 دج بالبطاقة الذهبية — تفعيل فوري');

    const parentBtn = document.querySelector('[data-testid="btn-pass-bac-parent-whatsapp"]') as HTMLAnchorElement;
    const decoded = decodeURIComponent((parentBtn.getAttribute('href') ?? '').split('text=')[1] ?? '');
    expect(decoded).toContain(`https://boussole-chargily.workers.dev/pay?ref=${encodeURIComponent(getSupportCode())}`);
  });

});
