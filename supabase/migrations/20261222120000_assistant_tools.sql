-- What the AI assistants' tools need (22 Dec 2026). Additive only.
--
-- 1. plan_links: a plan someone made in a chat, kept for 30 days under a
--    short link, so it can be opened or shared without an account.
-- 2. mission_archives: put a Mission away without deleting anything.
-- 3. reopen_mission_action: a step marked done by mistake goes back to not
--    started; the proof it had stays in the Mission's history.
-- 4. reorder_mission_actions: put the steps in another order.

-- 1 ------------------------------------------------------------- plan links

create table if not exists private.plan_links (
  code text primary key check (code ~ '^[a-z2-9]{12}$'),
  title text not null check (char_length(title) between 1 and 90),
  steps text[] not null check (array_length(steps, 1) between 2 and 25),
  source text not null default 'mcp' check (source ~ '^[a-z]{1,20}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
create index if not exists plan_links_created_idx on private.plan_links (created_at);
create index if not exists plan_links_expires_idx on private.plan_links (expires_at);
revoke all on private.plan_links from public, anon, authenticated;

-- Anyone may call it, so it bounds itself: the size of one plan, and how many
-- are made in an hour and in a day. Null means "not now"; the caller then
-- falls back to a link that carries the plan itself.
create or replace function public.create_plan_link(p_title text, p_steps text[], p_source text default 'mcp')
returns text
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  v_bytes bytea;
  v_code text := '';
  v_step text;
begin
  if p_title is null or char_length(btrim(p_title)) not between 1 and 90
     or p_steps is null or array_ndims(p_steps) <> 1
     or cardinality(p_steps) not between 2 and 25
     or p_source is null or p_source !~ '^[a-z]{1,20}$' then
    raise exception 'INVALID_PLAN_LINK' using errcode = '22023';
  end if;
  foreach v_step in array p_steps loop
    if v_step is null or char_length(btrim(v_step)) not between 1 and 140 then
      raise exception 'INVALID_PLAN_LINK' using errcode = '22023';
    end if;
  end loop;

  delete from private.plan_links where expires_at <= now();
  if (select count(*) from private.plan_links where created_at > now() - interval '1 hour') >= 500
     or (select count(*) from private.plan_links where created_at > now() - interval '1 day') >= 3000 then
    return null;
  end if;

  -- 12 characters from 32: 60 random bits, so a link cannot be guessed. Only
  -- the first six bytes of each UUID are used: later ones hold fixed bits.
  v_bytes := substring(uuid_send(gen_random_uuid()) from 1 for 6) || substring(uuid_send(gen_random_uuid()) from 1 for 6);
  for i in 0..11 loop
    v_code := v_code || substr(v_alphabet, 1 + (get_byte(v_bytes, i) % 32), 1);
  end loop;

  insert into private.plan_links (code, title, steps, source)
  values (v_code, btrim(p_title), p_steps, p_source);
  return v_code;
end;
$function$;

create or replace function public.read_plan_link(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select jsonb_build_object('title', l.title, 'steps', to_jsonb(l.steps), 'source', l.source)
    from private.plan_links l
   where p_code ~ '^[a-z2-9]{12}$' and l.code = p_code and l.expires_at > now();
$function$;

revoke all on function public.create_plan_link(text, text[], text) from public;
revoke all on function public.read_plan_link(text) from public;
grant execute on function public.create_plan_link(text, text[], text) to anon, authenticated;
grant execute on function public.read_plan_link(text) to anon, authenticated;

-- 2 --------------------------------------------------------------- archives

create table if not exists public.mission_archives (
  mission_id uuid primary key references public.missions(id) on delete cascade,
  archived_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  archived_at timestamptz not null default now()
);
create index if not exists mission_archives_archived_by_idx on public.mission_archives (archived_by);
alter table public.mission_archives enable row level security;
revoke all on public.mission_archives from public, anon, authenticated;
grant select, insert, delete on public.mission_archives to authenticated;

drop policy if exists mission_archives_select_member on public.mission_archives;
create policy mission_archives_select_member on public.mission_archives
  for select to authenticated using (exists (
    select 1 from public.missions m
     where m.id = mission_archives.mission_id and private.is_workspace_member(m.workspace_id)));
drop policy if exists mission_archives_insert_editor on public.mission_archives;
create policy mission_archives_insert_editor on public.mission_archives
  for insert to authenticated
  with check (archived_by = (select auth.uid()) and exists (
    select 1 from public.missions m
     where m.id = mission_archives.mission_id and private.can_edit_workspace(m.workspace_id)));
drop policy if exists mission_archives_delete_editor on public.mission_archives;
create policy mission_archives_delete_editor on public.mission_archives
  for delete to authenticated using (exists (
    select 1 from public.missions m
     where m.id = mission_archives.mission_id and private.can_edit_workspace(m.workspace_id)));

-- 3 ----------------------------------------------------------------- reopen

create or replace function private.reopen_mission_action(p_action_id uuid, p_expected_version bigint)
returns public.mission_actions
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_action public.mission_actions;
  v_mission_id uuid;
  v_mission_status text;
  v_note text;
  v_url text;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  select mission_id into v_mission_id from public.mission_actions where id = p_action_id;
  if v_mission_id is not null then
    perform pg_advisory_xact_lock(hashtextextended('zavqera:mission:' || v_mission_id::text, 0));
  end if;

  select a.* into v_action
    from public.mission_actions a
    join public.missions m on m.id = a.mission_id
   where a.id = p_action_id
     and private.can_edit_workspace(m.workspace_id, auth.uid())
   for update of a;
  if not found then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  if p_expected_version is null or p_expected_version <> v_action.version then
    raise exception 'STALE_VERSION' using errcode = 'P0001';
  end if;
  if v_action.status <> 'COMPLETED' then
    raise exception 'INVALID_ACTION_TRANSITION' using errcode = '22023';
  end if;
  select status into v_mission_status from public.missions where id = v_action.mission_id;
  if v_mission_status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    raise exception 'MISSION_ALREADY_COMPLETED' using errcode = '22023';
  end if;
  -- A photo is a file as well as a record; it is not set aside silently.
  if v_action.evidence_photo_path is not null then
    raise exception 'REOPEN_HAS_PHOTO_PROOF' using errcode = '22023';
  end if;

  v_note := v_action.evidence_note;
  v_url := v_action.evidence_url;
  update public.mission_actions
     set status = 'PENDING', completed_at = null, evidence_note = null, evidence_url = null, version = version + 1
   where id = v_action.id
  returning * into v_action;
  update private.step_guests set completed_at = null where action_id = v_action.id;

  perform public.record_mission_event(
    v_action.mission_id,
    'ACTION_STATUS_TRANSITION',
    jsonb_strip_nulls(jsonb_build_object(
      'action_id', v_action.id,
      'from_status', 'COMPLETED',
      'to_status', 'PENDING',
      'version', v_action.version,
      'previous_proof_note', v_note,
      'previous_proof_url', v_url
    ))
  );
  return v_action;
end;
$function$;

create or replace function public.reopen_mission_action(p_action_id uuid, p_expected_version bigint)
returns public.mission_actions
language sql
set search_path = 'pg_catalog', 'public'
as $function$ select private.reopen_mission_action(p_action_id, p_expected_version); $function$;

-- 4 ---------------------------------------------------------------- reorder

-- The steps named come first, in the order given; the rest follow as they were.
create or replace function private.reorder_mission_actions(p_mission_id uuid, p_action_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_workspace_id uuid;
  v_status text;
  v_count integer;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  if p_action_ids is null or cardinality(p_action_ids) not between 1 and 500
     or (select count(distinct x) from unnest(p_action_ids) x) <> cardinality(p_action_ids) then
    raise exception 'INVALID_STEP_ORDER' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('zavqera:mission:' || p_mission_id::text, 0));
  select workspace_id, status into v_workspace_id, v_status from public.missions where id = p_mission_id for update;
  if v_workspace_id is null or not private.can_edit_workspace(v_workspace_id, auth.uid()) then
    raise exception 'MISSION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  if v_status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    raise exception 'MISSION_ALREADY_COMPLETED' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(p_action_ids) x
              where not exists (select 1 from public.mission_actions a where a.id = x and a.mission_id = p_mission_id)) then
    raise exception 'INVALID_STEP_ORDER' using errcode = '22023';
  end if;

  -- (mission_id, position) is unique, so the steps first move out of the way,
  -- already in their new order, and then back down to 0, 1, 2 …
  update public.mission_actions a
     set position = 1000000 + o.rank
    from (select x.id, (row_number() over (order by array_position(p_action_ids, x.id) nulls last, x.position))::integer - 1 as rank
            from public.mission_actions x where x.mission_id = p_mission_id) o
   where o.id = a.id;
  update public.mission_actions set position = position - 1000000 where mission_id = p_mission_id;
  get diagnostics v_count = row_count;
  return v_count;
end;
$function$;

create or replace function public.reorder_mission_actions(p_mission_id uuid, p_action_ids uuid[])
returns integer
language sql
set search_path = 'pg_catalog', 'public'
as $function$ select private.reorder_mission_actions(p_mission_id, p_action_ids); $function$;

revoke all on function private.reopen_mission_action(uuid, bigint) from public, anon;
revoke all on function public.reopen_mission_action(uuid, bigint) from public, anon;
revoke all on function private.reorder_mission_actions(uuid, uuid[]) from public, anon;
revoke all on function public.reorder_mission_actions(uuid, uuid[]) from public, anon;
grant execute on function private.reopen_mission_action(uuid, bigint) to authenticated;
grant execute on function public.reopen_mission_action(uuid, bigint) to authenticated;
grant execute on function private.reorder_mission_actions(uuid, uuid[]) to authenticated;
grant execute on function public.reorder_mission_actions(uuid, uuid[]) to authenticated;
