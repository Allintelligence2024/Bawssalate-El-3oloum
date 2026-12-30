-- =============================================================================
-- HYBRID BACKEND LOT 2 : Profils élèves & synchronisation compacte (invités + comptes)
-- Migration idempotente et légère (optimisée pour le quota gratuit 500 Mo Supabase)
-- =============================================================================

-- 1. Table public.student_profiles
create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  device_ref text not null check (length(trim(device_ref)) between 8 and 128),
  username text not null check (length(trim(username)) between 2 and 64),
  wilaya_code smallint not null check (wilaya_code between 1 and 58),
  wilaya_name text not null check (length(trim(wilaya_name)) between 2 and 64),
  birth_date date not null,
  usual_svt_note numeric(4,2) check (usual_svt_note is null or usual_svt_note between 0 and 20),
  usual_svt_band text check (usual_svt_band is null or usual_svt_band in ('<10', '10-12', '12-15', '15+')),
  filiere text not null default 'sciences' check (filiere in ('sciences', 'math')),
  auth_provider text not null default 'email' check (auth_provider in ('email', 'google', 'facebook', 'offline_local')),
  updated_at timestamptz not null default now()
);

alter table public.student_profiles
  add column if not exists filiere text not null default 'sciences' check (filiere in ('sciences', 'math'));

create index if not exists student_profiles_device_ref_idx
  on public.student_profiles (device_ref);

-- 2. Table public.student_activity_sync (1 ligne compacte upsertée par appareil / élève)
create table if not exists public.student_activity_sync (
  device_ref text primary key check (length(trim(device_ref)) between 8 and 128),
  user_id uuid references auth.users(id) on delete set null,
  answers_json jsonb not null default '[]'::jsonb,
  mistakes_json jsonb not null default '[]'::jsonb,
  progress_summary jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now(),
  constraint student_activity_sync_size_chk check (
    octet_length(answers_json::text)
    + octet_length(mistakes_json::text)
    + octet_length(progress_summary::text) <= 131072
  )
);

create index if not exists student_activity_sync_user_id_idx
  on public.student_activity_sync (user_id)
  where user_id is not null;

-- 3. RLS activé sur les deux tables
alter table public.student_profiles enable row level security;
alter table public.student_activity_sync enable row level security;

-- Policies student_profiles : l'utilisateur authentifié accède uniquement à sa propre ligne
drop policy if exists student_profiles_select_own on public.student_profiles;
create policy student_profiles_select_own
  on public.student_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists student_profiles_insert_own on public.student_profiles;
create policy student_profiles_insert_own
  on public.student_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists student_profiles_update_own on public.student_profiles;
create policy student_profiles_update_own
  on public.student_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists student_profiles_delete_own on public.student_profiles;
create policy student_profiles_delete_own
  on public.student_profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Policies student_activity_sync : l'utilisateur authentifié accède uniquement à ses propres lignes
drop policy if exists student_activity_sync_select_own on public.student_activity_sync;
create policy student_activity_sync_select_own
  on public.student_activity_sync
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists student_activity_sync_insert_own on public.student_activity_sync;
create policy student_activity_sync_insert_own
  on public.student_activity_sync
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists student_activity_sync_update_own on public.student_activity_sync;
create policy student_activity_sync_update_own
  on public.student_activity_sync
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists student_activity_sync_delete_own on public.student_activity_sync;
create policy student_activity_sync_delete_own
  on public.student_activity_sync
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 4. RPC sécurisée pour les invités anonymes (et fusion automatique si auth.uid() présent)
-- Validation stricte : payload combiné <= 128 KB (131072 octets)
create or replace function public.sync_guest_activity(
  p_device_ref text,
  p_answers jsonb default '[]'::jsonb,
  p_mistakes jsonb default '[]'::jsonb,
  p_progress jsonb default '{}'::jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_device text := trim(coalesce(p_device_ref, ''));
  v_answers jsonb := coalesce(p_answers, '[]'::jsonb);
  v_mistakes jsonb := coalesce(p_mistakes, '[]'::jsonb);
  v_progress jsonb := coalesce(p_progress, '{}'::jsonb);
  v_size integer;
  v_existing_user uuid;
  v_uid uuid := auth.uid();
begin
  if length(v_device) < 8 or length(v_device) > 128 then
    raise exception 'invalid device_ref' using errcode = '22023';
  end if;

  v_size := octet_length(v_answers::text)
          + octet_length(v_mistakes::text)
          + octet_length(v_progress::text);

  if v_size > 131072 then
    raise exception 'payload exceeds 128 KB limit' using errcode = '22001';
  end if;

  select user_id into v_existing_user
  from public.student_activity_sync
  where device_ref = v_device;

  -- Protection anti-écrasement : un invité ne peut pas écraser une ligne déjà liée à un compte.
  if v_existing_user is not null and (v_uid is null or v_existing_user <> v_uid) then
    return false;
  end if;

  insert into public.student_activity_sync (
    device_ref,
    user_id,
    answers_json,
    mistakes_json,
    progress_summary,
    synced_at
  )
  values (
    v_device,
    coalesce(v_existing_user, v_uid),
    v_answers,
    v_mistakes,
    v_progress,
    now()
  )
  on conflict (device_ref) do update set
    user_id = coalesce(public.student_activity_sync.user_id, excluded.user_id),
    answers_json = excluded.answers_json,
    mistakes_json = excluded.mistakes_json,
    progress_summary = excluded.progress_summary,
    synced_at = now();

  return true;
end;
$$;

revoke all on function public.sync_guest_activity(text, jsonb, jsonb, jsonb) from public;
grant execute on function public.sync_guest_activity(text, jsonb, jsonb, jsonb) to anon, authenticated;

-- 5. RPC utilitaire pour rattacher l'activité locale (device_ref) lors de la connexion
create or replace function public.claim_device_activity(p_device_ref text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_device text := trim(coalesce(p_device_ref, ''));
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if length(v_device) < 8 or length(v_device) > 128 then
    raise exception 'invalid device_ref' using errcode = '22023';
  end if;

  update public.student_activity_sync
  set user_id = v_uid, synced_at = now()
  where device_ref = v_device and user_id is null;

  return true;
end;
$$;

revoke all on function public.claim_device_activity(text) from public;
grant execute on function public.claim_device_activity(text) to authenticated;
