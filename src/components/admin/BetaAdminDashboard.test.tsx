// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockRows = [
  { tester_label: 'Sara', device_id: 'd1', app_version: '1', event_type: 'session_start', screen: 'principal', payload: {}, created_at: new Date().toISOString(), client_ts: new Date().toISOString() },
  { tester_label: 'Sara', device_id: 'd1', app_version: '1', event_type: 'station_step_result', screen: 'poches', payload: { stationId: 'poches', passedFirstTry: true }, created_at: new Date().toISOString(), client_ts: new Date().toISOString() },
  { tester_label: 'Sara', device_id: 'd1', app_version: '1', event_type: 'app_error', screen: 'bac', payload: { message: 'boom' }, created_at: new Date().toISOString(), client_ts: new Date().toISOString() },
];

const mockClient = {
  auth: {
    getSession: vi.fn(async () => ({ data: { session: { user: { email: 'admin@exemple.dz' } } } })),
    signInWithPassword: vi.fn(async () => ({ error: null })),
    signOut: vi.fn(async () => ({})),
  },
  from: () => ({
    select: () => ({
      order: async () => ({ data: mockRows, error: null }),
    }),
  }),
};

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => mockClient,
}));

import BetaAdminDashboard from './BetaAdminDashboard';

function monter(ui: React.ReactElement) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => { root.render(ui); });
  return { host, root };
}
const roots: Root[] = []; const hosts: HTMLElement[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) act(() => r.unmount());
  for (const h of hosts.splice(0)) h.remove();
  document.body.innerHTML = '';
});

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://test.supabase.invalid');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test');
});

describe('BetaAdminDashboard', () => {
  it('renders KPIs/table with mocked authenticated data', async () => {
    const { host, root } = monter(<BetaAdminDashboard />);
    roots.push(root); hosts.push(host);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
    expect(host.querySelector('[data-testid="beta-admin-dashboard"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="kpi-testeurs"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="admin-row-Sara"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="admin-export-csv"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="admin-periode"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="admin-testeur-filter"]')).toBeTruthy();
  });
});
