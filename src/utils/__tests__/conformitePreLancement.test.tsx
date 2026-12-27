// @vitest-environment jsdom
import { readFileSync, statSync } from 'node:fs';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  APP_VERSION,
  PRIVACY_POLICY_VERSION,
  PRIVACY_URL,
  SUPPORT_EMAIL,
  buildSupportReportUrl,
} from '../../config/support';
import {
  CLE_CONSENT_V1,
  CLE_TELEMETRY_QUEUE,
  MAX_TELEMETRY_QUEUE,
  _reinitialiserTelemetrieTest,
  chargerConsentement,
  definirTelemetrieActivee,
  doitAfficherConsentement,
  enregistrerConsentement,
  flushTelemetryQueue,
  getAnonDeviceId,
  getSupportCode,
  hasTelemetryConsent,
  lireFileTelemetrie,
  trackTelemetryEvent,
} from '../telemetry';
import { enregistrerErreurBoucle } from '../errorLog';
import { enregistrerEtapeTexteSchema } from '../methodoStore';
import { activerPassBacParCode } from '../passBac';
import { genererCodePassBac } from '../passBacCrypto';
import ConsentementModal from '../../components/ConsentementModal';
import ModalPassBac from '../../components/ModalPassBac';
import Ana from '../../components/Ana';
import { etatVierge } from '../../types';
import { _reinitialiserPileOverlays } from '../../hooks/useOverlayBackGuard';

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

describe('conformité pré-lancement — support, confidentialité, consentement & télémétrie', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    sessionStorage.clear();
    _reinitialiserTelemetrieTest();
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

  it('support.ts génère un lien mailto pré-rempli propre avec version, sujet, exercice et code support', () => {
    expect(PRIVACY_URL).toBe('/privacy.html');
    expect(PRIVACY_POLICY_VERSION).toBe('2026-12-v1');
    const url = buildSupportReportUrl({
      screen: 'bac_bilan',
      sujetId: '2026-1',
      ex: 2,
      supportCode: 'A4F9-2B1C',
    });
    expect(url.startsWith(`mailto:${SUPPORT_EMAIL}?`)).toBe(true);
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain(APP_VERSION);
    expect(decoded).toContain('2026-1');
    expect(decoded).toContain('التمرين 2');
    expect(decoded).toContain('A4F9-2B1C');
  });

  it('public/privacy.html existe, est autonome, léger (< 10 Ko) et contient les 4 sections honnêtes', () => {
    const taille = statSync('public/privacy.html').size;
    expect(taille).toBeGreaterThan(500);
    expect(taille).toBeLessThan(10 * 1024);

    const html = readFileSync('public/privacy.html', 'utf8');
    expect(html).toContain('lang="ar" dir="rtl"');
    expect(html).toContain('prefers-color-scheme: dark');
    expect(html).toContain('1. طبيعة التطبيق (إخلاء مسؤولية)');
    expect(html).toContain('2. البيانات التي تُحفظ وتُرسل لتحسين التطبيق');
    expect(html).toContain('3. ما لا نفعله أبدًا');
    expect(html).toContain('4. حقوقك والتواصل');
    expect(html).not.toMatch(/https?:\/\/fonts\.|cdn\.|<script/i);
  });

  it('migration SQL telemetry_events active RLS insert-only pour anon et valide payload + event_type', () => {
    const sql = readFileSync('supabase/migrations/20261214_telemetry_events.sql', 'utf8');
    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS public\.telemetry_events/i);
    expect(sql).toMatch(/ENABLE ROW LEVEL SECURITY/i);
    expect(sql).toMatch(/CREATE POLICY "anon_insert_only"\s+ON public\.telemetry_events\s+FOR INSERT\s+TO anon\s+WITH CHECK \(true\)/i);
    expect(sql).toMatch(/octet_length\(payload::text\)\s*<=\s*4096/i);
    expect(sql).toContain("'bac_answer'");
    expect(sql).toContain("'methodo_complete'");
    expect(sql).toContain("'lesson_done'");
    expect(sql).toContain("'error_logged'");
    expect(sql).toContain("'session_open'");
    expect(sql).not.toMatch(/FOR\s+(SELECT|UPDATE|DELETE|ALL)\s+TO\s+anon/i);
  });

  it('telemetry.ts applique une garde de consentement absolue, plafond FIFO 100 et anonymisation stricte', () => {
    expect(doitAfficherConsentement()).toBe(true);
    expect(hasTelemetryConsent()).toBe(false);

    // Sans consentement : rien n'est stocké
    trackTelemetryEvent('bac_answer', {
      sujetId: '2026-1',
      exercice: 1,
      questionId: 'q1',
      atelier: 'clozeGlobal',
      scorePct: 80,
      attempts: 1,
      competence: 'texte',
    });
    expect(lireFileTelemetrie()).toHaveLength(0);

    // Consentement refusant la télémétrie : toujours 0 événement
    enregistrerConsentement(false);
    expect(doitAfficherConsentement()).toBe(false);
    expect(hasTelemetryConsent()).toBe(false);
    trackTelemetryEvent('error_logged', { source: 'bac', competence: 'demarche', uniteId: 'u1' });
    expect(lireFileTelemetrie()).toHaveLength(0);

    // Activation de la télémétrie
    definirTelemetrieActivee(true);
    expect(hasTelemetryConsent()).toBe(true);
    const id1 = getAnonDeviceId();
    const id2 = getAnonDeviceId();
    expect(id1).toBe(id2);
    expect(getSupportCode()).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    // Injection de champs PII inattendus : doivent être filtrés
    trackTelemetryEvent('lesson_done', {
      uniteId: 'u1',
      lessonId: 'd1-u1-l1',
      scorePct: 100,
      ...({ email: 'secret@example.com', nom: 'Amine', texteLibre: 'copie' } as Record<string, unknown>),
    } as Parameters<typeof trackTelemetryEvent<'lesson_done'>>[1]);

    const file = lireFileTelemetrie();
    expect(file).toHaveLength(1);
    expect(file[0].payload).toEqual({ uniteId: 'u1', lessonId: 'd1-u1-l1', scorePct: 100 });
    expect(JSON.stringify(file[0])).not.toContain('secret@example.com');

    // Plafond FIFO strict à 100 événements
    for (let i = 0; i < MAX_TELEMETRY_QUEUE + 15; i += 1) {
      trackTelemetryEvent('error_logged', { source: 'bac', competence: 'consigne', uniteId: `u${(i % 9) + 1}` });
    }
    expect(lireFileTelemetrie()).toHaveLength(MAX_TELEMETRY_QUEUE);

    // Désactivation ultérieure : purge la file locale non envoyée
    definirTelemetrieActivee(false);
    expect(localStorage.getItem(CLE_TELEMETRY_QUEUE)).toBeNull();
  });

  it('errorLog et methodoStore alimentent la file de télémétrie uniquement si consentie', () => {
    enregistrerConsentement(true);
    enregistrerErreurBoucle({
      id: 'err-1',
      uniteId: 'u1',
      competence: 'documents',
      sourceType: 'bac',
      sourceId: '2026-1:e2:q1',
      titre: 'titre',
      detail: 'detail',
    });

    enregistrerEtapeTexteSchema('e1', 1);
    enregistrerEtapeTexteSchema('e2', 1);
    enregistrerEtapeTexteSchema('e3', 1);
    enregistrerEtapeTexteSchema('e4', 1);

    const types = lireFileTelemetrie().map((e) => e.event_type);
    expect(types).toContain('error_logged');
    expect(types).toContain('methodo_complete');
  });

  it('flushTelemetryQueue n’envoie rien hors-ligne, échoue silencieusement sans env Supabase et préserve la file', async () => {
    enregistrerConsentement(true);
    trackTelemetryEvent('session_open', { appVersion: APP_VERSION, isStandalone: false, darkMode: false });

    const onLineOrig = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
    try {
      const okOffline = await flushTelemetryQueue({ forceBypassStartupGuard: true });
      expect(okOffline).toBe(false);
      expect(lireFileTelemetrie()).toHaveLength(1);
    } finally {
      if (onLineOrig) Object.defineProperty(Navigator.prototype, 'onLine', onLineOrig);
      else Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => true });
    }

    const okOnlineNoEnv = await flushTelemetryQueue({ forceBypassStartupGuard: true });
    expect(okOnlineNoEnv).toBe(false);
    expect(lireFileTelemetrie()).toHaveLength(1);
  });

  it('ConsentementModal respecte <= 65 mots, ouvre la politique complète (back guard) et ne revient plus après validation', async () => {
    expect(doitAfficherConsentement()).toBe(true);
    const onValider = vi.fn();
    await monter(createElement(ConsentementModal, { ouvert: true, onValider }));

    const modal = document.querySelector('[data-testid="consentement-modal"]');
    expect(modal).toBeTruthy();
    const mots = (modal!.textContent ?? '').trim().split(/\s+/).filter(Boolean);
    expect(mots.length).toBeLessThanOrEqual(65);
    expect(modal!.querySelector('textarea')).toBeNull();

    // Ouverture de la politique complète hors-ligne puis fermeture via popstate (back guard)
    const btnPolitique = document.querySelector('[data-testid="btn-lire-politique-complete"]') as HTMLButtonElement;
    await act(async () => {
      btnPolitique.click();
    });
    expect(document.querySelector('[data-testid="privacy-policy-sheet"]')).toBeTruthy();

    await act(async () => {
      window.history.replaceState({ base: true }, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate', { state: { base: true } }));
    });
    expect(document.querySelector('[data-testid="privacy-policy-sheet"]')).toBeNull();

    // Choix secondaire : continuer sans télémétrie -> ne revient plus au rechargement
    const btnRefus = document.querySelector('[data-testid="btn-consent-decline-telemetry"]') as HTMLButtonElement;
    await act(async () => {
      btnRefus.click();
    });
    expect(onValider).toHaveBeenCalledTimes(1);
    const saved = chargerConsentement();
    expect(saved?.accepted).toBe(true);
    expect(saved?.telemetryEnabled).toBe(false);
    expect(saved?.version).toBe(PRIVACY_POLICY_VERSION);
    expect(localStorage.getItem(CLE_CONSENT_V1)).toBeTruthy();
    expect(doitAfficherConsentement()).toBe(false);

    // Changement de version de la politique -> redemande le consentement
    localStorage.setItem(
      CLE_CONSENT_V1,
      JSON.stringify({ accepted: true, telemetryEnabled: true, version: '2025-01-v0', acceptedAt: '2025-01-01T00:00:00Z' }),
    );
    expect(doitAfficherConsentement()).toBe(true);
  });

  it('Ana.tsx affiche la carte الدعم والخصوصية avec toggle télémétrie, code support, politique et notice ONEC', async () => {
    enregistrerConsentement(true);
    await monter(
      createElement(Ana, {
        etat: etatVierge(),
        onEffacerCarnet: () => {},
        onNom: () => {},
        onDateBac: () => {},
        onSupprimerNote: () => {},
        onReinitialiser: () => {},
        onRestaurer: () => {},
        onConsentementSync: () => {},
        onObjectif: () => {},
        onModeIntensif: () => {},
        onTailleTexte: () => {},
        theme: 'light',
        onChangerTheme: () => {},
        onOuvrirDiagnostic: () => {},
        onOuvrirLecon: () => {},
        onDemarrerRevision: () => {},
        onBasculerFavori: () => {},
        onRappel: () => {},
        onAllerExercices: () => {},
        onOuvrirConfidentialite: () => {},
        onOuvrirFiche: () => {},
        onOuvrirEntraineur: () => {},
      }),
    );

    const card = document.querySelector('[data-testid="ana-support-privacy-card"]');
    expect(card).toBeTruthy();
    expect(card!.textContent).toContain('الدعم والخصوصية');
    expect(card!.textContent).toContain('ONEC');

    const toggle = document.querySelector('[data-testid="ana-telemetry-toggle"]') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-checked')).toBe('true');

    await act(async () => {
      toggle.click();
    });
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(hasTelemetryConsent()).toBe(false);

    const reportLink = document.querySelector('[data-testid="ana-btn-support-report"]') as HTMLAnchorElement;
    expect(reportLink.getAttribute('href')).toContain('mailto:');
  });

  it('ModalPassBac affiche l’avertissement de sauvegarde et le code masqué/copiable quand actif', async () => {
    const codeValide = genererCodePassBac({
      serial: 1,
      expiryYear: 2027,
      supportCode: getSupportCode(),
      secret: 'BOUSSOLE-DEV-ONLY-SECRET-NOT-FOR-PROD-2027',
    });
    const res = activerPassBacParCode(codeValide, { nowMs: Date.UTC(2027, 0, 15) });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    await monter(
      createElement(ModalPassBac, {
        ouvert: true,
        raison: 'general',
        passEtat: res.etat,
        onFermer: () => {},
      }),
    );

    const warning = document.querySelector('[data-testid="pass-bac-backup-warning"]');
    expect(warning?.textContent).toContain('احتفظ برمز التفعيل الخاصّ بك');
    const codeBox = document.querySelector('[data-testid="pass-bac-code-box"]');
    expect(codeBox).toBeTruthy();
    expect(codeBox?.textContent).toContain(res.etat.codeMasque ?? '');
    expect(document.querySelector('[data-testid="btn-copy-pass-code"]')).toBeTruthy();
  });
});
