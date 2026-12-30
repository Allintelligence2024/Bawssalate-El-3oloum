import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  creerRequeteCheckoutPassBac,
  demanderCheckoutChargily,
  estCibChargilyActive,
  lireChargilyCheckoutUrl,
  lireChargilyParentPayUrl,
} from '../passBacCheckout';

describe('passBacCheckout', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('retourne null quand VITE_CHARGILY_CHECKOUT_URL absent/invalide', () => {
    expect(lireChargilyCheckoutUrl()).toBeNull();
    expect(lireChargilyParentPayUrl('5C49-F66D')).toBeNull();
  });

  it('masque CIB par défaut et l’active uniquement si VITE_CHARGILY_CIB_ENABLED=true', () => {
    expect(estCibChargilyActive()).toBe(false);
    expect(creerRequeteCheckoutPassBac('5C49-F66D', 'cib').method).toBe('edahabia');

    vi.stubEnv('VITE_CHARGILY_CIB_ENABLED', 'true');
    expect(estCibChargilyActive()).toBe(true);
    expect(creerRequeteCheckoutPassBac('5C49-F66D', 'cib').method).toBe('cib');
  });

  it('dérive le lien parent /pay?ref=...&tier=... depuis VITE_CHARGILY_CHECKOUT_URL', () => {
    vi.stubEnv('VITE_CHARGILY_CHECKOUT_URL', 'https://boussole-chargily.workers.dev/api/checkout');
    expect(lireChargilyParentPayUrl('5C49-F66D')).toBe(
      'https://boussole-chargily.workers.dev/pay?ref=5C49-F66D&tier=sciences',
    );
    expect(lireChargilyParentPayUrl('5C49-F66D', 'math')).toBe(
      'https://boussole-chargily.workers.dev/pay?ref=5C49-F66D&tier=math',
    );
  });

  it('accepte { checkoutUrl } retourné par le Worker Cloudflare', async () => {
    vi.stubEnv('VITE_CHARGILY_CHECKOUT_URL', 'https://boussole-chargily.workers.dev/api/checkout');
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ checkoutUrl: 'https://pay.chargily.net/test/abc', checkoutId: 'chk_1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const out = await demanderCheckoutChargily('5C49-F66D', fetcher);
    expect(out).toEqual({ checkout_url: 'https://pay.chargily.net/test/abc', checkoutId: 'chk_1' });
  });

  it('construit une requête checkout sans secret frontend', () => {
    const req = creerRequeteCheckoutPassBac('ABCD-EF12');
    expect(req).toMatchObject({
      amount_dzd: 500,
      deviceRef: 'ABCD-EF12',
      support_code: 'ABCD-EF12',
      method: 'edahabia',
      product: 'pass_bac',
    });
    expect(req.success_url).toContain('pass_bac=success');
    expect(req.failure_url).toContain('pass_bac=cancel');
    expect(JSON.stringify(req)).not.toMatch(/secret|sk_|private/i);
  });
});
