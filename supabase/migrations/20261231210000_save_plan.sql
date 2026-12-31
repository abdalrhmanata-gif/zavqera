-- Saving a plan from ChatGPT, Claude or Gemini in one trip.
--
-- The functions run in the USA and this database in Ireland, so every
-- question costs about a third of a second, and saving a plan asked six in
-- turn: saved already? the plan, its steps, its date, and both read back.
-- This does the same work in one call and one transaction: a plan is saved
-- with all its steps or not at all.
--
-- SECURITY INVOKER on purpose: it runs as the person, and row level security
-- decides about every row exactly as it does for the separate statements.
-- Additive: nothing that exists is changed.
create or replace function public.save_plan(
  p_objective text,
  p_steps text[],
  p_target_date date default null,
  p_recent_minutes integer default 10
)
returns jsonb
language plpgsql
security invoker
set search_path = 'pg_catalog', 'public'
as $function$
declare
  v_user uuid := auth.uid();
  v_workspace uuid;
  v_existing uuid;
  v_mission public.missions%rowtype;
  v_date_saved boolean := p_target_date is null;
begin
  if v_user is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  if p_objective is null or btrim(p_objective) = ''
     or p_steps is null or cardinality(p_steps) > 100
     or p_recent_minutes is null or p_recent_minutes not between 0 and 60 then
    raise exception 'INVALID_PLAN' using errcode = '22023';
  end if;

  v_workspace := public.ensure_owned_workspace();

  -- An assistant may send the same plan twice at once. The second waits here
  -- and then finds the first.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || p_objective, 0));
  select m.id into v_existing
    from public.missions m
   where m.workspace_id = v_workspace and m.owner_id = v_user and m.objective = p_objective
     and m.created_at >= now() - make_interval(mins => p_recent_minutes)
   order by m.created_at desc
   limit 1;
  if v_existing is not null then
    return jsonb_build_object('existing_id', v_existing);
  end if;

  insert into public.missions (workspace_id, owner_id, objective, status)
  values (v_workspace, v_user, p_objective, 'DRAFT')
  returning * into v_mission;

  insert into public.mission_actions (mission_id, title, position, status)
  select v_mission.id, s.title, (row_number() over (order by s.n) - 1)::integer, 'PENDING'
    from (select btrim(u.step) as title, u.n from unnest(p_steps) with ordinality as u(step, n)) s
   where s.title <> '';

  -- The date is never a reason to lose the plan.
  if p_target_date is not null then
    begin
      insert into public.mission_schedules (mission_id, target_date) values (v_mission.id, p_target_date);
      v_date_saved := true;
    exception when others then
      v_date_saved := false;
    end;
  end if;

  return jsonb_build_object(
    'mission', jsonb_build_object('id', v_mission.id, 'objective', v_mission.objective, 'status', v_mission.status, 'version', v_mission.version, 'updated_at', v_mission.updated_at),
    'actions', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'title', a.title, 'status', a.status, 'version', a.version, 'follow_up_at', a.follow_up_at, 'evidence_note', a.evidence_note, 'evidence_url', a.evidence_url) order by a.position)
        from public.mission_actions a where a.mission_id = v_mission.id), '[]'::jsonb),
    'target_date', case when v_date_saved then p_target_date end,
    'date_saved', v_date_saved
  );
end;
$function$;

revoke all on function public.save_plan(text, text[], date, integer) from public, anon;
grant execute on function public.save_plan(text, text[], date, integer) to authenticated;
