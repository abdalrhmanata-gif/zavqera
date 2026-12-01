-- Proof for the client, and steps for people outside the team (1 Dec 2026).
--
-- 1. A proof report. Someone who can edit a Mission makes one secret link
--    (/proof/<token>) to send to their client: the steps, when each was done,
--    the proof notes, links and photos. No names or emails of the team are
--    shown. One live link per Mission; stopping it makes it dead at once.
--    Anyone holding the link can read the report and see its photos, nothing
--    else. Opening it counts a view.
-- 2. A guest on a step. An editor gives an open step to an email address
--    outside the team (a cleaner, a contractor). The guest gets the "Mark it
--    done" link of 1 Dec and finishes the step with a note, link or photo,
--    without an account. Finishing runs as the editor who invited the guest,
--    so all the checks and the history entry stay those of a team member.
--    At most 20 guest invitations a day per person, so the email cannot be
--    used to send mail in bulk.
--
-- Additive: new private tables, one nullable column on private.step_done_links,
-- new functions, one storage policy. private.read_step_done_link (added
-- earlier today, not used by MCP) learns guest links.

-- 1. Proof reports ------------------------------------------------------------

create table if not exists private.proof_reports (
  token text primary key check (token ~ '^[A-Za-z0-9_-]{32}$'),
  mission_id uuid not null references public.missions (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  revoked_at timestamptz,
  views integer not null default 0,
  last_viewed_at timestamptz
);
create unique index if not exists proof_reports_one_live_idx on private.proof_reports (mission_id) where revoked_at is null;
alter table private.proof_reports enable row level security;
revoke all on private.proof_reports from public, anon, authenticated;

create or replace function private.can_edit_mission(p_mission_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_workspace_id uuid;
begin
  if auth.uid() is null then return false; end if;
  select workspace_id into v_workspace_id from public.missions where id = p_mission_id;
  return v_workspace_id is not null and private.can_edit_workspace(v_workspace_id, auth.uid());
end;
$$;

-- The live link for a Mission, made if there is none. Editors only.
create or replace function public.create_proof_report(p_mission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_report private.proof_reports;
begin
  if not private.can_edit_mission(p_mission_id) then
    raise exception 'MISSION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('zavqera:proof:' || p_mission_id::text, 0));
  select * into v_report from private.proof_reports where mission_id = p_mission_id and revoked_at is null;
  if not found then
    insert into private.proof_reports (token, mission_id, created_by)
    values (rtrim(translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_'), '='), p_mission_id, auth.uid())
    returning * into v_report;
  end if;
  return jsonb_build_object('token', v_report.token, 'views', v_report.views, 'created_at', v_report.created_at);
end;
$$;

create or replace function public.proof_report_status(p_mission_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_report private.proof_reports;
begin
  if not private.can_edit_mission(p_mission_id) then
    return null;
  end if;
  select * into v_report from private.proof_reports where mission_id = p_mission_id and revoked_at is null;
  if not found then return null; end if;
  return jsonb_build_object('token', v_report.token, 'views', v_report.views, 'created_at', v_report.created_at);
end;
$$;

create or replace function public.revoke_proof_report(p_mission_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if not private.can_edit_mission(p_mission_id) then
    raise exception 'MISSION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  update private.proof_reports set revoked_at = timezone('utc', now())
   where mission_id = p_mission_id and revoked_at is null;
  return true;
end;
$$;

-- What the client sees. Counts the view. Nothing about who did the work.
create or replace function public.read_proof_report(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_report private.proof_reports;
  v_mission public.missions;
  v_business text;
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{32}$' then
    return null;
  end if;
  update private.proof_reports
     set views = views + 1, last_viewed_at = timezone('utc', now())
   where token = p_token and revoked_at is null
  returning * into v_report;
  if not found then return null; end if;
  select * into v_mission from public.missions where id = v_report.mission_id;
  select name into v_business from public.workspaces where id = v_mission.workspace_id;
  return jsonb_build_object(
    'business', v_business,
    'objective', v_mission.objective,
    'mission_status', v_mission.status,
    'steps', coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', a.title,
        'status', a.status,
        'completed_at', a.completed_at,
        'note', a.evidence_note,
        'url', a.evidence_url,
        'photo', a.evidence_photo_path,
        'due_on', d.due_on
      ) order by a.position, a.created_at)
      from public.mission_actions a
      left join public.action_due_dates d on d.action_id = a.id
      where a.mission_id = v_mission.id and a.status <> 'CANCELLED'
    ), '[]'::jsonb)
  );
end;
$$;

-- A photo may be read by anyone holding a live report of its Mission. Photo
-- paths carry three random ids and only appear inside such a report.
create or replace function public.photo_in_live_report(p_name text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, private
as $$
  select exists (
    select 1
      from public.mission_actions a
      join private.proof_reports r on r.mission_id = a.mission_id and r.revoked_at is null
     where a.evidence_photo_path = p_name
  );
$$;

do $$
begin
  if to_regclass('storage.objects') is not null then
    drop policy if exists "step proof: read in a live proof report" on storage.objects;
    create policy "step proof: read in a live proof report" on storage.objects
      for select to anon, authenticated
      using (bucket_id = 'step-proof' and public.photo_in_live_report(name));
  end if;
end;
$$;

-- 2. Guests on steps ---------------------------------------------------------

create table if not exists private.step_guests (
  action_id uuid primary key references public.mission_actions (id) on delete cascade,
  email text not null check (char_length(email) between 3 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name text check (name is null or char_length(name) between 1 and 80),
  invited_by uuid not null references auth.users (id) on delete cascade,
  invited_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz
);
create index if not exists step_guests_inviter_idx on private.step_guests (invited_by, invited_at);
alter table private.step_guests enable row level security;
revoke all on private.step_guests from public, anon, authenticated;

alter table private.step_done_links add column if not exists guest_email text;

-- Gives an open step to someone outside the team and returns a "Mark it done"
-- token for the email. A member who owned the step stops owning it.
create or replace function public.set_step_guest(p_action_id uuid, p_email text, p_name text default null)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_action public.mission_actions;
  v_mission public.missions;
  v_mission_id uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := nullif(btrim(coalesce(p_name, '')), '');
  v_token text;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  select mission_id into v_mission_id from public.mission_actions where id = p_action_id;
  if v_mission_id is null or not private.can_edit_mission(v_mission_id) then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('zavqera:mission:' || v_mission_id::text, 0));
  select * into v_action from public.mission_actions where id = p_action_id for update;
  select * into v_mission from public.missions where id = v_action.mission_id;
  if v_action.status in ('COMPLETED', 'CANCELLED') or v_mission.status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    raise exception 'GUEST_STEP_CLOSED' using errcode = '22023';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 254 then
    raise exception 'GUEST_EMAIL_INVALID' using errcode = '22023';
  end if;
  if v_name is not null and char_length(v_name) > 80 then
    v_name := left(v_name, 80);
  end if;
  if (select count(*) from private.step_guests
       where invited_by = auth.uid() and invited_at > timezone('utc', now()) - interval '1 day') >= 20 then
    raise exception 'GUEST_LIMIT_REACHED' using errcode = '22023';
  end if;

  if v_action.assignee_id is not null then
    perform private.set_mission_action_assignee(v_action.id, v_action.version, null);
  end if;

  insert into private.step_guests (action_id, email, name, invited_by, invited_at, completed_at)
  values (v_action.id, v_email, v_name, auth.uid(), timezone('utc', now()), null)
  on conflict (action_id) do update
    set email = excluded.email, name = excluded.name, invited_by = excluded.invited_by,
        invited_at = excluded.invited_at, completed_at = null;

  v_token := rtrim(translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/', '-_'), '=');
  insert into private.step_done_links (token_hash, action_id, assignee_id, created_by, expires_at, guest_email)
  values (private.step_link_hash(v_token), v_action.id, auth.uid(), auth.uid(), timezone('utc', now()) + interval '30 days', v_email);

  return jsonb_build_object(
    'token', v_token,
    'title', v_action.title,
    'objective', v_mission.objective,
    'email', v_email,
    'name', v_name
  );
end;
$$;

create or replace function public.clear_step_guest(p_action_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_mission_id uuid;
begin
  select mission_id into v_mission_id from public.mission_actions where id = p_action_id;
  if v_mission_id is null or not private.can_edit_mission(v_mission_id) then
    raise exception 'ACTION_NOT_FOUND_OR_FORBIDDEN' using errcode = '42501';
  end if;
  delete from private.step_guests where action_id = p_action_id and completed_at is null;
  return true;
end;
$$;

-- The guests on a Mission's steps, for people who can read it.
create or replace function public.mission_step_guests(p_mission_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if auth.uid() is null or not private.can_read_mission(p_mission_id) then
    return '{}'::jsonb;
  end if;
  return coalesce((
    select jsonb_object_agg(g.action_id, jsonb_build_object('email', g.email, 'name', g.name, 'done', g.completed_at is not null))
      from private.step_guests g
      join public.mission_actions a on a.id = g.action_id
     where a.mission_id = p_mission_id
  ), '{}'::jsonb);
end;
$$;

-- The "Mark it done" link, now also for guests: a guest link works while the
-- same guest is on the step and the person who invited them can still edit.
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
  v_owner_ok boolean;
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
  if v_link.guest_email is null then
    v_owner_ok := v_action.assignee_id is not distinct from v_link.assignee_id;
  else
    v_owner_ok := exists (select 1 from private.step_guests g
                           where g.action_id = v_action.id and g.email = v_link.guest_email and g.invited_by = v_link.assignee_id);
  end if;
  if v_action.status = 'COMPLETED' then
    return query select 'done'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  elsif v_action.status = 'CANCELLED' then
    return query select 'cancelled'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  elsif v_link.expires_at <= timezone('utc', now()) then
    return query select 'expired'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  elsif not v_owner_ok
     or not private.can_edit_workspace(v_mission.workspace_id, v_link.assignee_id)
     or v_mission.status in ('COMPLETED', 'FAILED', 'CANCELLED') then
    return query select 'gone'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  else
    return query select 'open'::text, v_action.id, v_link.assignee_id, v_mission.id, v_mission.workspace_id;
  end if;
end;
$$;

-- When a guest finishes, note it on the guest row.
create or replace function private.mark_guest_done()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if new.status = 'COMPLETED' and old.status is distinct from 'COMPLETED' then
    update private.step_guests set completed_at = timezone('utc', now())
     where action_id = new.id and completed_at is null;
  end if;
  return new;
end;
$$;

create or replace trigger mission_actions_mark_guest_done
  after update of status on public.mission_actions
  for each row execute function private.mark_guest_done();

-- 3. Privileges ----------------------------------------------------------------

revoke all on function private.can_edit_mission(uuid) from public, anon, authenticated;
revoke all on function private.mark_guest_done() from public, anon, authenticated;

revoke all on function public.create_proof_report(uuid) from public, anon;
revoke all on function public.proof_report_status(uuid) from public, anon;
revoke all on function public.revoke_proof_report(uuid) from public, anon;
grant execute on function public.create_proof_report(uuid) to authenticated;
grant execute on function public.proof_report_status(uuid) to authenticated;
grant execute on function public.revoke_proof_report(uuid) to authenticated;

revoke all on function public.read_proof_report(text) from public;
grant execute on function public.read_proof_report(text) to anon, authenticated;
revoke all on function public.photo_in_live_report(text) from public;
grant execute on function public.photo_in_live_report(text) to anon, authenticated;

revoke all on function public.set_step_guest(uuid, text, text) from public, anon;
revoke all on function public.clear_step_guest(uuid) from public, anon;
revoke all on function public.mission_step_guests(uuid) from public, anon;
grant execute on function public.set_step_guest(uuid, text, text) to authenticated;
grant execute on function public.clear_step_guest(uuid) to authenticated;
grant execute on function public.mission_step_guests(uuid) to authenticated;
