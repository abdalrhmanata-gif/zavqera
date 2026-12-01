-- Done from the email, and a photo as proof (1 Dec 2026).
--
-- 1. A link that marks one step done without signing in.
--    The email someone gets when a teammate gives them a step now carries a
--    link to /done/<token>. Opening it shows the step; pressing "Mark done"
--    finishes it, with an optional note, link or photo. A reader who opens the
--    link (or a mail scanner that prefetches it) changes nothing: only the
--    POST does.
--    - The token is 32 random bytes. Only its SHA-256 is stored, in a private
--      table no client role can read.
--    - It works for 30 days, for that one step, and only while the step is
--      open and still belongs to the person it was sent to, and that person
--      can still edit the workspace. Change the owner and the old link stops.
--    - Completing goes through private.complete_mission_action as the step's
--      owner: for that one transaction the function sets the request's user
--      to the owner, so every check, the history entry and its actor are
--      exactly the ones a signed-in "Mark done" gets.
--
-- 2. A photo as proof.
--    mission_actions.evidence_photo_path points at a JPEG in the private
--    bucket step-proof. Nobody chooses where a file goes: the database hands
--    out a single-use upload slot (<mission>/<step>/<random>.jpg, 30 minutes)
--    to someone who may finish the step, and storage accepts an upload only
--    into an open slot. Reading a photo needs read access to its Mission.
--    The app shows it through a short-lived signed URL.
--
-- Additive only: one nullable column, two private tables, one bucket, new
-- functions and storage policies. No existing function body changes, and the
-- signatures the MCP tools call are untouched.

-- 0. Column ---------------------------------------------------------------------

alter table public.mission_actions
  add column if not exists evidence_photo_path text;

alter table public.mission_actions
  drop constraint if exists mission_actions_evidence_photo_path_shape,
  add constraint mission_actions_evidence_photo_path_shape
    check (evidence_photo_path is null or evidence_photo_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$');

-- Readable like the other proof columns; never written directly (no INSERT or
-- UPDATE privilege on it), only through the functions below.
grant select (evidence_photo_path) on public.mission_actions to authenticated;

-- 1. Tables ---------------------------------------------------------------------

create table if not exists private.step_done_links (
  token_hash bytea primary key,
  action_id uuid not null references public.mission_actions (id) on delete cascade,
  assignee_id uuid not null references auth.users (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists step_done_links_action_idx on private.step_done_links (action_id);
alter table private.step_done_links enable row level security;
revoke all on private.step_done_links from public, anon, authenticated;

create table if not exists private.step_photo_slots (
  path text primary key,
  action_id uuid not null references public.mission_actions (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists step_photo_slots_action_idx on private.step_photo_slots (action_id, created_at);
alter table private.step_photo_slots enable row level security;
revoke all on private.step_photo_slots from public, anon, authenticated;

-- 2. Bucket ---------------------------------------------------------------------

-- Plain Postgres (the CI isolation harnesses) has no storage schema; there
-- the bucket and its policies are skipped and everything else still applies.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('step-proof', 'step-proof', false, 5242880, array['image/jpeg'])
    on conflict (id) do update
      set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'];
  end if;
end;
$$;

-- 3. Helpers --------------------------------------------------------------------

-- plpgsql, not sql: its body is checked when it runs, so plain Postgres
-- without pgcrypto (the CI harnesses) can still apply this migration.
create or replace function private.step_link_hash(p_token text)
returns bytea
language plpgsql
immutable
set search_path = pg_catalog
as $$
begin
  return extensions.digest(convert_to(p_token, 'UTF8'), 'sha256');
end;
$$;

-- The link, its step and its Mission, or nothing. state says why not:
-- 'invalid' (no such link), 'expired', 'gone' (the step changed hands, the
-- person left, or the Mission is closed), 'done' or 'cancelled' (the step is
-- finished), 'open'.
create or replace function private.read_step_done_link(p_token text)
returns table (state text, action_id uuid, assignee_id uuid, mission_id uuid, workspace_id uuid)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_link private.step_done_links;
  v_action public.mission_actions;
  v_mission public.missions;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{43}$' then
    return query select 'invalid'::text, null::uuid, null::uuid, null::uuid, null::uuid;
    return;
  end if;
  select * into v_link from private.step_done_links where token_hash = private.step_link_hash(p_token);
  if not found then
    return query select 'invalid'::text, null::uuid, null::uuid, null::uuid, null::uuid;
    return;
  end if;
  select * into v_action from public.mission_actions where id = v_link.action_id;
  select * into v_mission from public.missions where id = v_action.mission_id;
  if v_action.status = 'COMPLETED' then
    return query select 'done'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  elsif v_action.status = 'CANCELLED' then
    return query select 'cancelled'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  elsif v_link.expires_at <= timezone('utc', now()) then
    return query select 'expired'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  elsif v_action.assignee_id is distinct from v_link.assignee_id
     or not private.can_edit_workspace(v_mission.workspace_id, v_link.assignee_id)
     or v_mission.status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    return query select 'gone'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  else
    return query select 'open'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  end if;
end;
$$;

-- A new upload slot for a step, at most 20 a day per step.
create or replace function private.new_step_photo_slot(p_action_id uuid)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_mission_id uuid;
  v_path text;
begin
  select mission_id into v_mission_id from public.mission_actions where id = p_action_id;
  if v_mission_id is null then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  if (select count(*) from private.step_photo_slots
       where action_id = p_action_id and created_at > timezone('utc', now()) - interval '1 day') >= 20 then
    raise exception 'PHOTO_LIMIT_REACHED' using errcode = '22023';
  end if;
  v_path := v_mission_id::text || '/' || p_action_id::text || '/' || gen_random_uuid()::text || '.jpg';
  insert into private.step_photo_slots (path, action_id, expires_at)
  values (v_path, p_action_id, timezone('utc', now()) + interval '30 minutes');
  return v_path;
end;
$$;

-- Puts an uploaded photo on a step: the slot must be this step's, unused and
-- not expired, and the file must be in storage.
create or replace function private.attach_step_photo(p_action_id uuid, p_path text)
returns public.mission_actions
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_slot private.step_photo_slots;
  v_action public.mission_actions;
begin
  -- The slot takes uploads for 30 minutes; a slow upload on a phone may
  -- finish near the end, so attaching is allowed 30 minutes longer.
  select * into v_slot from private.step_photo_slots where path = p_path for update;
  if not found or v_slot.action_id <> p_action_id or v_slot.used_at is not null
     or v_slot.expires_at <= timezone('utc', now()) - interval '30 minutes' then
    raise exception 'PHOTO_NOT_ACCEPTED' using errcode = '22023';
  end if;
  if not exists (select 1 from storage.objects where bucket_id = 'step-proof' and name = p_path) then
    raise exception 'PHOTO_NOT_UPLOADED' using errcode = '22023';
  end if;
  update private.step_photo_slots set used_at = timezone('utc', now()) where path = p_path;
  update public.mission_actions
     set evidence_photo_path = p_path,
         version = version + 1
   where id = p_action_id
  returning * into v_action;
  return v_action;
end;
$$;

-- 4. Signed-in functions ----------------------------------------------------------

-- A link for the step's owner, made by whoever gave them the step. Returns
-- the token once; only its hash is kept.
create or replace function public.create_step_done_link(p_action_id uuid)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_action public.mission_actions;
  v_workspace_id uuid;
  v_token text;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  select * into v_action from public.mission_actions where id = p_action_id;
  select workspace_id into v_workspace_id from public.missions where id = v_action.mission_id;
  if v_action.id is null or v_workspace_id is null or not private.can_edit_workspace(v_workspace_id, auth.uid()) then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  if v_action.assignee_id is null or v_action.status in ('COMPLETED', 'CANCELLED') then
    return null;
  end if;
  v_token := rtrim(translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/', '-_'), '=');
  insert into private.step_done_links (token_hash, action_id, assignee_id, created_by, expires_at)
  values (private.step_link_hash(v_token), v_action.id, v_action.assignee_id, auth.uid(), timezone('utc', now()) + interval '30 days');
  return v_token;
end;
$$;

create or replace function public.create_step_photo_slot(p_action_id uuid)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_workspace_id uuid;
  v_status text;
  v_mission_status text;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  select m.workspace_id, a.status, m.status into v_workspace_id, v_status, v_mission_status
    from public.mission_actions a
    join public.missions m on m.id = a.mission_id
   where a.id = p_action_id;
  if v_workspace_id is null or not private.can_edit_workspace(v_workspace_id, auth.uid()) then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  if v_status = 'CANCELLED' or v_mission_status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    raise exception 'PHOTO_NOT_ACCEPTED' using errcode = '22023';
  end if;
  return private.new_step_photo_slot(p_action_id);
end;
$$;

-- Puts a photo on a step that is done (right after "Mark done", or later).
create or replace function public.set_step_photo(p_action_id uuid, p_expected_version bigint, p_path text)
returns public.mission_actions
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_action public.mission_actions;
  v_mission_id uuid;
  v_workspace_id uuid;
  v_mission_status text;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  select mission_id into v_mission_id from public.mission_actions where id = p_action_id;
  if v_mission_id is not null then
    perform pg_advisory_xact_lock(hashtextextended('zavqera:mission:' || v_mission_id::text, 0));
  end if;
  select a.* into v_action from public.mission_actions a where a.id = p_action_id for update;
  select workspace_id, status into v_workspace_id, v_mission_status from public.missions where id = v_action.mission_id;
  if v_action.id is null or not private.can_edit_workspace(v_workspace_id, auth.uid()) then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  if p_expected_version is null or p_expected_version <> v_action.version then
    raise exception 'STALE_VERSION'
      using errcode = 'P0001',
            detail = json_build_object('expected_version', p_expected_version, 'actual_version', v_action.version)::text;
  end if;
  if v_action.status <> 'COMPLETED' or v_mission_status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    raise exception 'PHOTO_NOT_ACCEPTED' using errcode = '22023';
  end if;
  return private.attach_step_photo(p_action_id, p_path);
end;
$$;

-- 5. Link functions (no sign-in) ----------------------------------------------------

-- What the /done page shows. Nothing about the Mission leaves unless the
-- link is real.
create or replace function public.step_done_link_preview(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_link record;
  v_title text;
  v_objective text;
  v_due date;
  v_note text;
  v_url text;
  v_photo boolean;
begin
  select * into v_link from private.read_step_done_link(p_token);
  if v_link.state = 'invalid' then
    return jsonb_build_object('state', 'invalid');
  end if;
  select a.title, m.objective, d.due_on, a.evidence_note, a.evidence_url, a.evidence_photo_path is not null
    into v_title, v_objective, v_due, v_note, v_url, v_photo
    from public.mission_actions a
    join public.missions m on m.id = a.mission_id
    left join public.action_due_dates d on d.action_id = a.id
   where a.id = v_link.action_id;
  return jsonb_build_object(
    'state', v_link.state,
    'title', v_title,
    'objective', v_objective,
    'due_on', v_due,
    'proof_note', case when v_link.state = 'done' then v_note end,
    'proof_url', case when v_link.state = 'done' then v_url end,
    'has_photo', case when v_link.state = 'done' then v_photo end
  );
end;
$$;

create or replace function public.create_step_photo_slot_by_link(p_token text)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_link record;
begin
  select * into v_link from private.read_step_done_link(p_token);
  if v_link.state <> 'open' then
    raise exception 'LINK_NOT_USABLE' using errcode = '42501';
  end if;
  return private.new_step_photo_slot(v_link.action_id);
end;
$$;

create or replace function public.complete_step_by_link(
  p_token text,
  p_evidence_note text default null,
  p_evidence_url text default null,
  p_photo_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_link record;
  v_version bigint;
  v_claims text := current_setting('request.jwt.claims', true);
  v_sub text := current_setting('request.jwt.claim.sub', true);
  v_role text := current_setting('request.jwt.claim.role', true);
begin
  select * into v_link from private.read_step_done_link(p_token);
  if v_link.state = 'invalid' then
    raise exception 'LINK_NOT_USABLE' using errcode = '42501';
  end if;
  if v_link.state = 'done' then
    return jsonb_build_object('state', 'done');
  end if;
  if v_link.state <> 'open' then
    raise exception 'LINK_NOT_USABLE' using errcode = '42501', detail = v_link.state;
  end if;

  -- Same lock order as every other step change: Mission lock, then the row.
  perform pg_advisory_xact_lock(hashtextextended('zavqera:mission:' || v_link.mission_id::text, 0));
  select version into v_version from public.mission_actions where id = v_link.action_id for update;

  -- Act as the step's owner for the rest of this transaction only.
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_link.assignee_id, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', v_link.assignee_id::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);

  perform private.complete_mission_action(v_link.action_id, v_version, p_evidence_note, p_evidence_url);
  if nullif(btrim(coalesce(p_photo_path, '')), '') is not null then
    perform private.attach_step_photo(v_link.action_id, p_photo_path);
  end if;

  update private.step_done_links set used_at = timezone('utc', now())
   where token_hash = private.step_link_hash(p_token);

  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
  perform set_config('request.jwt.claim.role', coalesce(v_role, ''), true);
  return jsonb_build_object('state', 'done');
end;
$$;

-- 6. Storage policies ----------------------------------------------------------------

create or replace function public.step_photo_slot_is_open(p_name text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select exists (
    select 1 from private.step_photo_slots
     where path = p_name and used_at is null and expires_at > timezone('utc', now())
  );
$$;

create or replace function public.can_view_step_photo(p_name text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, private
as $$
  select exists (
    select 1 from public.mission_actions a
     where a.evidence_photo_path = p_name
       and private.can_read_mission(a.mission_id)
  );
$$;

do $$
begin
  if to_regclass('storage.objects') is not null then
    drop policy if exists "step proof: upload into an open slot" on storage.objects;
    create policy "step proof: upload into an open slot" on storage.objects
      for insert to anon, authenticated
      with check (bucket_id = 'step-proof' and public.step_photo_slot_is_open(name));

    drop policy if exists "step proof: read with the mission" on storage.objects;
    create policy "step proof: read with the mission" on storage.objects
      for select to authenticated
      using (bucket_id = 'step-proof' and public.can_view_step_photo(name));
  end if;
end;
$$;

-- 7. Privileges ----------------------------------------------------------------------

revoke all on function private.step_link_hash(text) from public, anon, authenticated;
revoke all on function private.read_step_done_link(text) from public, anon, authenticated;
revoke all on function private.new_step_photo_slot(uuid) from public, anon, authenticated;
revoke all on function private.attach_step_photo(uuid, text) from public, anon, authenticated;

revoke all on function public.create_step_done_link(uuid) from public, anon;
revoke all on function public.create_step_photo_slot(uuid) from public, anon;
revoke all on function public.set_step_photo(uuid, bigint, text) from public, anon;
grant execute on function public.create_step_done_link(uuid) to authenticated;
grant execute on function public.create_step_photo_slot(uuid) to authenticated;
grant execute on function public.set_step_photo(uuid, bigint, text) to authenticated;

revoke all on function public.step_done_link_preview(text) from public;
revoke all on function public.create_step_photo_slot_by_link(text) from public;
revoke all on function public.complete_step_by_link(text, text, text, text) from public;
grant execute on function public.step_done_link_preview(text) to anon, authenticated;
grant execute on function public.create_step_photo_slot_by_link(text) to anon, authenticated;
grant execute on function public.complete_step_by_link(text, text, text, text) to anon, authenticated;

revoke all on function public.step_photo_slot_is_open(text) from public;
revoke all on function public.can_view_step_photo(text) from public, anon;
grant execute on function public.step_photo_slot_is_open(text) to anon, authenticated;
grant execute on function public.can_view_step_photo(text) to authenticated;
