// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BETA_OUTBOX_MAX,
  CLE_BETA_OUTBOX,
  chargerProfilBeta,
  enregistrerProfilBeta,
  flushBetaTelemetry,
  lireOutbox,
  trackBetaEvent,
  _resetBetaTest,
} from './betaTelemetry';

beforeEach(() => {
  localStorage.clear();
  _resetBetaTest();
  vi.stubEnv('VITE_BETA_MODE', 'true');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://test.supabase.invalid');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test');
});
afterEach(() => { vi.unstubAllEnvs(); });

describe('beta outbox', () => {
  it('queues offline and caps at 300 FIFO', () => {
    enregistrerProfilBeta('T01');
    for (let i = 0; i < 305; i++) trackBetaEvent('screen_view', { i });
    expect(lireOutbox().length).toBe(BETA_OUTBOX_MAX);
    expect((lireOutbox()[0].payload as { i?: number }).i).toBe(5);
  });

  it('ignores events without profile', () => {
    trackBetaEvent('screen_view', {});
    expect(lireOutbox()).toEqual([]);
  });

  it('flushes by batches of 25 and empties only after 2xx', async () => {
    enregistrerProfilBeta('Sara');
    for (let i = 0; i < 60; i++) trackBetaEvent('screen_view', { i });
    const calls: number[] = [];
    const fetchOk = (async (_url: string, init?: { body?: string }) => {
      calls.push(JSON.parse(String(init?.body)).length);
      return { ok: true } as Response;
    }) as unknown as typeof fetch;
    const r = await flushBetaTelemetry({ fetchImpl: fetchOk });
    expect(r.ok).toBe(true);
    expect(r.flushed).toBe(60);
    expect(calls).toEqual([25, 25, 10]);
    expect(lireOutbox()).toEqual([]);
    expect(localStorage.getItem(CLE_BETA_OUTBOX)).toBeNull();
  });

  it('keeps queue intact on network failure', async () => {
    enregistrerProfilBeta('Sara');
    trackBetaEvent('app_error', { message: 'boom' });
    const fetchKo = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
    const r = await flushBetaTelemetry({ fetchImpl: fetchKo });
    expect(r.ok).toBe(false);
    expect(lireOutbox().length).toBe(1);
  });

  it('keeps queue when HTTP non-2xx', async () => {
    enregistrerProfilBeta('Sara');
    trackBetaEvent('screen_view', {});
    const fetchErr = (async () => ({ ok: false }) as Response) as unknown as typeof fetch;
    const r = await flushBetaTelemetry({ fetchImpl: fetchErr });
    expect(r.ok).toBe(false);
    expect(lireOutbox().length).toBe(1);
  });

  it('profile roundtrip', () => {
    const p = enregistrerProfilBeta('  T01  ');
    expect(p.testerLabel).toBe('T01');
    expect(chargerProfilBeta()?.testerLabel).toBe('T01');
  });
});
