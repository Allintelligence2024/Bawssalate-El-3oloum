// Helpers checkout Pass Bac — côté front uniquement (endpoint public optionnel).
// IMPORTANT: jamais de clé secrète Chargily ici (pas de VITE_* secret).

import { getPrixPassBac } from './filiere';
import type { PassBacTier } from './passBacCrypto';

export type ChargilyPaymentMethod = 'edahabia' | 'cib';

export interface ChargilyCheckoutRequest {
  amount_dzd: number;
  deviceRef: string;
  support_code: string;
  tier: PassBacTier;
  method: ChargilyPaymentMethod;
  product: 'pass_bac';
  success_url: string;
  failure_url: string;
}

export interface ChargilyCheckoutResponse {
  checkout_url: string;
  checkoutId?: string;
}

export function estCibChargilyActive(): boolean {
  const raw = (import.meta.env.VITE_CHARGILY_CIB_ENABLED as string | undefined)?.trim().toLowerCase();
  return raw === 'true';
}

export function lireChargilyCheckoutUrl(): string | null {
  const raw = (import.meta.env.VITE_CHARGILY_CHECKOUT_URL as string | undefined)?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function lireChargilyParentPayUrl(
  supportCode: string,
  tier: PassBacTier = 'sciences',
): string | null {
  const checkoutUrl = lireChargilyCheckoutUrl();
  if (!checkoutUrl || !supportCode.trim()) return null;
  try {
    const url = new URL(checkoutUrl);
    return `${url.origin}/pay?ref=${encodeURIComponent(supportCode.trim())}&tier=${encodeURIComponent(tier)}`;
  } catch {
    return null;
  }
}

export function creerRequeteCheckoutPassBac(
  supportCode: string,
  method?: ChargilyPaymentMethod,
  tier: PassBacTier = 'sciences',
): ChargilyCheckoutRequest {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const base = origin ? `${origin}/` : '/';
  const resolvedMethod: ChargilyPaymentMethod =
    estCibChargilyActive() && method === 'cib' ? 'cib' : 'edahabia';
  const safeTier: PassBacTier = tier === 'math' ? 'math' : 'sciences';
  return {
    amount_dzd: getPrixPassBac(safeTier),
    deviceRef: supportCode,
    support_code: supportCode,
    tier: safeTier,
    method: resolvedMethod,
    product: 'pass_bac',
    success_url: `${base}?pass_bac=success`,
    failure_url: `${base}?pass_bac=cancel`,
  };
}

export async function demanderCheckoutChargily(
  supportCode: string,
  fetcher: typeof fetch = fetch,
  method?: ChargilyPaymentMethod,
  tier: PassBacTier = 'sciences',
): Promise<ChargilyCheckoutResponse> {
  const endpoint = lireChargilyCheckoutUrl();
  if (!endpoint) {
    throw new Error('CHARGILY_NON_CONFIGURE');
  }
  const res = await fetcher(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(creerRequeteCheckoutPassBac(supportCode, method, tier)),
  });
  if (!res.ok) {
    throw new Error(`CHARGILY_HTTP_${res.status}`);
  }
  const data = (await res.json()) as {
    checkoutUrl?: string;
    checkout_url?: string;
    checkoutId?: string;
  };
  const rawUrl = data.checkoutUrl ?? data.checkout_url;
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new Error('CHARGILY_REPONSE_INVALIDE');
  }
  const checkoutUrl = new URL(rawUrl);
  if (checkoutUrl.protocol !== 'https:' && checkoutUrl.protocol !== 'http:') {
    throw new Error('CHARGILY_URL_INVALIDE');
  }
  return {
    checkout_url: checkoutUrl.toString(),
    checkoutId: typeof data.checkoutId === 'string' ? data.checkoutId : undefined,
  };
}
