import { useEffect, useMemo, useState } from 'react';

type SupabaseLike = {
  auth: {
    getSession: () => Promise<{ data: { session: { user: { email?: string } } | null } }>;
    signInWithPassword: (args: { email: string; password: string }) => Promise<{ error: unknown }>;
    signOut: () => Promise<unknown>;
  };
  from: (t: string) => {
    select: (cols: string) => {
      order: (col: string, o?: { ascending?: boolean }) => Promise<{ data: unknown[] | null; error: unknown }>;
    };
  };
};

async function getClient(): Promise<SupabaseLike | null> {
  try {
    const url = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim();
    const key = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
    if (!url || !key) return null;
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(url, key) as unknown as SupabaseLike;
  } catch { return null; }
}

interface Row { tester_label: string; device_id: string; app_version: string; event_type: string; screen: string | null; payload: Record<string, unknown>; created_at: string; client_ts: string; }

const STATIONS = ['poches', 'squelette', 'stylo', 'texte_schema'] as const;

export default function BetaAdminDashboard() {
  const [client, setClient] = useState<SupabaseLike | null>(null);
  const [emailUser, setEmailUser] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refuse, setRefuse] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [periode, setPeriode] = useState<'24h' | '7d' | 'all'>('7d');
  const [testeur, setTesteur] = useState('Tous');
  const [selectionne, setSelectionne] = useState<string | null>(null);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    void (async () => {
      const c = await getClient();
      setClient(c);
      if (!c) { setCharge(true); return; }
      const { data } = await c.auth.getSession();
      setEmailUser(data.session?.user?.email ?? null);
      setCharge(true);
    })();
  }, []);

  async function charger() {
    if (!client) return;
    const { data, error } = await client.from('beta_telemetry_events').select('*').order('created_at', { ascending: false });
    if (error || !data) { setRefuse(true); return; }
    setRows((data as Row[]));
  }

  useEffect(() => { if (emailUser) void charger(); }, [emailUser]); // eslint-disable-line react-hooks/exhaustive-deps

  async function connecter() {
    if (!client) return;
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) { setRefuse(true); return; }
    const { data } = await client.auth.getSession();
    setEmailUser(data.session?.user?.email ?? email);
  }

  const filtrees = useMemo(() => {
    const now = Date.now();
    const ms = periode === '24h' ? 24 * 3600e3 : periode === '7d' ? 7 * 24 * 3600e3 : Infinity;
    return rows.filter((r) => {
      if (testeur !== 'Tous' && r.tester_label !== testeur) return false;
      return Date.now() - new Date(r.created_at).getTime() <= ms;
    });
  }, [rows, periode, testeur]);

  const testeurs = useMemo(() => [...new Set(rows.map((r) => r.tester_label))].sort(), [rows]);

  const parTesteur = useMemo(() => {
    const map = new Map<string, { label: string; last: string; screen: string; ok: number; ko: number; abandons: number; bugs: number; sessions: number }>();
    for (const r of filtrees) {
      const cur = map.get(r.tester_label) ?? { label: r.tester_label, last: r.created_at, screen: r.screen ?? '', ok: 0, ko: 0, abandons: 0, bugs: 0, sessions: 0 };
      if (new Date(r.created_at) > new Date(cur.last)) { cur.last = r.created_at; cur.screen = r.screen ?? cur.screen; }
      if (r.event_type === 'session_start') cur.sessions += 1;
      if (r.event_type === 'station_step_result') { if ((r.payload as { passedFirstTry?: boolean }).passedFirstTry) cur.ok += 1; else cur.ko += 1; }
      if (r.event_type === 'station_abandoned') cur.abandons += 1;
      if (r.event_type === 'app_error' || r.event_type === 'beta_feedback') cur.bugs += 1;
      map.set(r.tester_label, cur);
    }
    return [...map.values()].sort((a, b) => +new Date(b.last) - +new Date(a.last));
  }, [filtrees]);

  const kpis = useMemo(() => {
    const steps = filtrees.filter((r) => r.event_type === 'station_step_result');
    const ok = steps.filter((r) => (r.payload as { passedFirstTry?: boolean }).passedFirstTry).length;
    return {
      testeurs: new Set(filtrees.map((r) => r.tester_label)).size,
      sessions: filtrees.filter((r) => r.event_type === 'session_start').length,
      taux: steps.length ? Math.round((ok / steps.length) * 100) : 0,
      bugs: filtrees.filter((r) => r.event_type === 'app_error' || r.event_type === 'beta_feedback').length,
    };
  }, [filtrees]);

  const friction = useMemo(() => STATIONS.map((s) => {
    const rs = filtrees.filter((r) => r.event_type === 'station_step_result' && (r.payload as { stationId?: string }).stationId === s);
    const ok = rs.filter((r) => (r.payload as { passedFirstTry?: boolean }).passedFirstTry).length;
    const revenge = rs.filter((r) => (r.payload as { wentToRevenge?: boolean }).wentToRevenge).length;
    const durs = rs.map((r) => Number((r.payload as { durationSec?: number }).durationSec ?? 0)).filter(Boolean);
    return { station: s, pctOk: rs.length ? Math.round((ok / rs.length) * 100) : 0, pctRevenge: rs.length ? Math.round((revenge / rs.length) * 100) : 0, duree: durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : 0 };
  }), [filtrees]);

  const timeline = useMemo(() => selectionne ? filtrees.filter((r) => r.tester_label === selectionne).sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)) : [], [filtrees, selectionne]);

  function exporterCsv() {
    const head = 'created_at,tester_label,device_id,app_version,event_type,screen,payload';
    const lines = filtrees.map((r) => [r.created_at, r.tester_label, r.device_id, r.app_version, r.event_type, r.screen ?? '', JSON.stringify(r.payload).replace(/"/g, '""')].map((c) => `"${c}"`).join(','));
    const blob = new Blob([[head, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'beta-telemetry.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  async function deconnecter() {
    await client?.auth.signOut();
    setEmailUser(null);
    setRows([]);
  }

  if (!charge) return <div className="p-6 text-sm font-bold">Chargement…</div>;

  if (!emailUser) {
    return (
      <div dir="ltr" data-testid="beta-admin-login" className="mx-auto max-w-sm space-y-3 p-6">
        <h1 className="text-lg font-black">Admin Bêta</h1>
        <label className="block text-xs font-bold">Email admin
          <input data-testid="admin-email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border px-3" />
        </label>
        <label className="block text-xs font-bold">Mot de passe
          <input data-testid="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border px-3" />
        </label>
        {refuse && <p data-testid="admin-refuse" className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">Accès refusé — vérifiez la policy RLS admin dans Supabase</p>}
        <button type="button" data-testid="admin-login-btn" onClick={() => void connecter()} className="min-h-[44px] w-full rounded-xl bg-emerald-700 px-4 text-sm font-black text-white">Connexion</button>
      </div>
    );
  }

  return (
    <div dir="ltr" data-testid="beta-admin-dashboard" className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-lg font-black">Bêta Admin</h1>
        <select data-testid="admin-periode" value={periode} onChange={(e) => setPeriode(e.target.value as never)} className="min-h-[40px] rounded-lg border px-2">
          <option value="24h">24h</option><option value="7d">7 jours</option><option value="all">Tout</option>
        </select>
        <select data-testid="admin-testeur-filter" value={testeur} onChange={(e) => setTesteur(e.target.value)} className="min-h-[40px] rounded-lg border px-2">
          <option>Tous</option>
          {testeurs.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button type="button" data-testid="admin-refresh" onClick={() => void charger()} className="min-h-[40px] rounded-lg border px-3 text-sm font-bold">Actualiser</button>
        <button type="button" data-testid="admin-export-csv" onClick={exporterCsv} className="min-h-[40px] rounded-lg border px-3 text-sm font-bold">Exporter CSV</button>
        <button type="button" data-testid="admin-logout" onClick={() => void deconnecter()} className="min-h-[40px] rounded-lg border px-3 text-sm font-bold">Déconnexion</button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div data-testid="kpi-testeurs" className="rounded-2xl border p-3"><p className="text-xs font-bold text-slate-500">Testeurs actifs</p><p className="text-2xl font-black">{kpis.testeurs}</p></div>
        <div data-testid="kpi-sessions" className="rounded-2xl border p-3"><p className="text-xs font-bold text-slate-500">Sessions totales</p><p className="text-2xl font-black">{kpis.sessions}</p></div>
        <div data-testid="kpi-taux" className="rounded-2xl border p-3"><p className="text-xs font-bold text-slate-500">Taux réussite 1er coup</p><p className="text-2xl font-black">{kpis.taux}%</p></div>
        <div data-testid="kpi-bugs" className="rounded-2xl border p-3"><p className="text-xs font-bold text-slate-500">Erreurs / Signalements</p><p className="text-2xl font-black">{kpis.bugs}</p></div>
      </div>

      <section>
        <h2 className="font-black">Qui bloque où ?</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <thead><tr className="text-left text-xs text-slate-500"><th>Testeur</th><th>Dernière activité</th><th>Dernier écran</th><th>Sessions</th><th>Réussis</th><th>Échecs</th><th>Abandons</th><th>Bugs</th></tr></thead>
          <tbody>
            {parTesteur.map((t) => (
              <tr key={t.label} data-testid={`admin-row-${t.label}`} onClick={() => setSelectionne(t.label)} className="cursor-pointer border-t hover:bg-slate-50">
                <td className="py-1.5 font-bold">{t.label}</td><td>{new Date(t.last).toLocaleString()}</td><td>{t.screen}</td><td>{t.sessions}</td><td>{t.ok}</td><td>{t.ko}</td><td>{t.abandons}</td><td>{t.bugs}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {selectionne && (
          <div data-testid="admin-timeline" className="mt-3 rounded-2xl border p-3">
            <p className="text-sm font-black">Timeline — {selectionne}</p>
            <ul className="mt-2 space-y-1 text-xs">
              {timeline.map((r, i) => <li key={i}>• {new Date(r.created_at).toLocaleTimeString()} — {r.event_type} · {r.screen ?? ''} · {JSON.stringify(r.payload).slice(0, 120)}</li>)}
            </ul>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-black">Friction par Station & Défi</h2>
        <svg viewBox="0 0 640 170" className="mt-2 w-full" role="img" aria-label="Friction stations">
          {friction.map((f, i) => {
            const x = i * 160 + 20;
            return (
              <g key={f.station}>
                <text x={x} y={14} fontSize="11" fontWeight="700">{f.station}</text>
                <rect x={x} y={130 - f.pctOk} width="54" height={f.pctOk} fill="#047857" rx="4" />
                <rect x={x + 60} y={130 - f.pctRevenge} width="54" height={f.pctRevenge} fill="#d97706" rx="4" />
                <text x={x} y={148} fontSize="10">OK {f.pctOk}%</text>
                <text x={x + 60} y={148} fontSize="10">Revanche {f.pctRevenge}%</text>
                <text x={x} y={164} fontSize="10">{f.duree}s moy.</text>
              </g>
            );
          })}
          <line x1="0" y1="130" x2="640" y2="130" stroke="#94a3b8" />
        </svg>
      </section>

      <section>
        <h2 className="font-black">Bugs &amp; Retours</h2>
        <ul className="mt-2 space-y-1.5 text-xs">
          {filtrees.filter((r) => r.event_type === 'app_error' || r.event_type === 'beta_feedback').slice(0, 30).map((r, i) => (
            <li key={i} className="rounded-lg border p-2">
              <span className={`rounded px-1.5 py-0.5 font-black text-white ${r.event_type === 'app_error' ? 'bg-red-600' : 'bg-amber-600'}`}>{r.event_type === 'app_error' ? 'Crash' : 'Retour élève'}</span>{' '}
              <b>{r.tester_label}</b> · {r.screen ?? '—'} · {String((r.payload as { message?: string }).message ?? (r.payload as { text?: string }).text ?? '').slice(0, 140)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
