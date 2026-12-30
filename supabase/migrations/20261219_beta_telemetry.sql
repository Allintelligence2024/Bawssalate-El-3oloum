-- ════════════════════════════════════════════════════════════════════════════
-- BETA TELEMETRY (offline-first) — fichier idempotent, prêt à exécuter dans Supabase (SQL Editor).
--
-- >>> ACTION AVANT EXÉCUTION <<<
-- Remplacer ci-dessous 'REMPLACER_PAR_EMAIL_ADMIN' par l'email admin EXACT,
-- connecté via Supabase Auth, qui aura le droit de LECTURE (dashboard caché).
-- La policy `admin_select_only` compare `auth.jwt() ->> 'email'` à cette valeur.
-- NE JAMAIS mettre la clé `service_role` côté frontend.
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.beta_telemetry_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  client_ts timestamptz not null,
  device_id text not null,
  tester_label text not null,
  app_version text not null,
  event_type text not null check (event_type in (
    'session_start','screen_view','station_step_result','station_abandoned',
    'bac_action','app_error','beta_feedback'
  )),
  screen text,
  payload jsonb not null default '{}'::jsonb
    check (octet_length(payload::text) <= 4096),
  constraint beta_telemetry_label_len check (
    length(trim(tester_label)) between 1 and 40
  )
);

create index if not exists beta_telemetry_tester_created_idx
  on public.beta_telemetry_events (tester_label, created_at desc);
create index if not exists beta_telemetry_type_created_idx
  on public.beta_telemetry_events (event_type, created_at desc);
create index if not exists beta_telemetry_screen_idx
  on public.beta_telemetry_events (screen);

-- ── RLS stricte ──────────────────────────────────────────────────────────────
alter table public.beta_telemetry_events enable row level security;

drop policy if exists anon_insert_only on public.beta_telemetry_events;
create policy anon_insert_only
  on public.beta_telemetry_events
  for insert to anon, authenticated
  with check (length(trim(tester_label)) between 1 and 40
              and octet_length(payload::text) <= 4096);

drop policy if exists admin_select_only on public.beta_telemetry_events;
create policy admin_select_only
  on public.beta_telemetry_events
  for select to authenticated
  using ((auth.jwt() ->> 'email') = 'REMPLACER_PAR_EMAIL_ADMIN');

-- Aucune policy UPDATE/DELETE : anon ne peut ni modifier ni supprimer, ni lire.

-- ── Vues analytiques (security_invoker: respectent la RLS de l'appelant) ────
create or replace view public.v_beta_tester_summary
with (security_invoker = true) as
select
  tester_label,
  device_id,
  count(*) filter (where event_type = 'session_start') as sessions,
  count(*) filter (where event_type = 'station_step_result'
                    and coalesce((payload ->> 'passedFirstTry')::boolean, false)) as challenges_passed_first_try,
  count(*) filter (where event_type = 'station_step_result'
                    and not coalesce((payload ->> 'passedFirstTry')::boolean, false)) as challenges_failed,
  count(*) filter (where event_type = 'station_abandoned') as abandoned,
  count(*) filter (where event_type = 'app_error') as errors,
  max(screen) as last_screen,
  max(created_at) as last_activity_at
from public.beta_telemetry_events
group by tester_label, device_id;

create or replace view public.v_beta_station_friction
with (security_invoker = true) as
select
  payload ->> 'stationId' as station_id,
  payload ->> 'challengeId' as challenge_id,
  count(*) filter (where event_type = 'station_step_result') as attempts,
  count(*) filter (where event_type = 'station_step_result'
                    and coalesce((payload ->> 'passedFirstTry')::boolean, false)) as passed_first_try,
  case when count(*) filter (where event_type = 'station_step_result') > 0
       then round(100.0 * count(*) filter (where event_type = 'station_step_result'
                    and not coalesce((payload ->> 'passedFirstTry')::boolean, false))
                  / nullif(count(*) filter (where event_type = 'station_step_result'), 0), 1)
       else null end as error_rate_pct,
  count(*) filter (where event_type = 'station_step_result'
                    and coalesce((payload ->> 'wentToRevenge')::boolean, false)) as to_revenge,
  round((avg((payload ->> 'durationSec')::double precision) filter (
    where event_type = 'station_step_result'))::numeric, 1) as avg_duration_sec,
  count(*) filter (where event_type = 'station_abandoned') as abandoned
from public.beta_telemetry_events
where event_type in ('station_step_result', 'station_abandoned')
group by payload ->> 'stationId', payload ->> 'challengeId';

create or replace view public.v_beta_recent_errors_and_feedback
with (security_invoker = true) as
select
  id, created_at, client_ts, tester_label, device_id, app_version,
  event_type, screen, payload
from public.beta_telemetry_events
where event_type in ('app_error', 'beta_feedback')
order by created_at desc;
