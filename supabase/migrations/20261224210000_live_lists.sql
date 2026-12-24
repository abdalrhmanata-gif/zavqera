-- Live checklists (24 Dec 2026): anyone with a plan link can tick its steps,
-- and everyone with the link sees it. Additive only: plan_links keeps its
-- columns, and read_plan_link stays for the version of the site before this.
--
-- A tick holds the step, when, and, if the person wants, a name and a line of
-- proof. No account, no email, no address. A list lives until 30 days after
-- its last tick, and never longer than a year; its ticks go with it.

create table if not exists private.plan_ticks (
  code text not null references private.plan_links(code) on delete cascade,
  step smallint not null check (step between 1 and 25),
  who text check (char_length(who) between 1 and 40),
  note text check (char_length(note) between 1 and 140),
  done_at timestamptz not null default now(),
  primary key (code, step)
);
revoke all on private.plan_ticks from public, anon, authenticated;

create or replace function public.read_live_list(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select jsonb_build_object(
           'title', l.title, 'steps', to_jsonb(l.steps), 'source', l.source,
           'ticks', coalesce((select jsonb_agg(jsonb_build_object('step', t.step, 'who', t.who, 'note', t.note, 'at', t.done_at) order by t.step)
                                from private.plan_ticks t where t.code = l.code), '[]'::jsonb))
    from private.plan_links l
   where p_code ~ '^[a-z2-9]{12}$' and l.code = p_code and l.expires_at > now();
$function$;

-- Ticks a step, adds a name or proof to a tick, or takes a tick back, and
-- returns the list as it is afterwards. Null: no such list. A tick with a name
-- on it can be taken back by anyone, but its name and proof are changed only
-- under the same name, so two people pressing at once do not overwrite each
-- other.
create or replace function public.tick_live_list(p_code text, p_step integer, p_done boolean, p_who text, p_note text)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_who constant text := private.ask_text(p_who);
  v_note constant text := private.ask_text(p_note);
  v_steps integer;
begin
  if p_code is null or p_code !~ '^[a-z2-9]{12}$' or p_step is null or p_done is null
     or char_length(v_who) > 40 or char_length(v_note) > 140 then
    raise exception 'INVALID_TICK' using errcode = '22023';
  end if;
  if private.ask_has_link(v_who) then
    return jsonb_build_object('error', 'LINK');
  end if;
  select cardinality(steps) into v_steps from private.plan_links
   where code = p_code and expires_at > now() for update;
  if not found then return null; end if;
  if p_step not between 1 and v_steps then
    raise exception 'INVALID_TICK' using errcode = '22023';
  end if;

  if p_done then
    insert into private.plan_ticks as t (code, step, who, note)
    values (p_code, p_step, v_who, v_note)
    on conflict (code, step) do update
       set who = coalesce(excluded.who, t.who), note = coalesce(excluded.note, t.note)
     where t.who is null or t.who = excluded.who;
  else
    delete from private.plan_ticks where code = p_code and step = p_step;
  end if;
  update private.plan_links
     set expires_at = greatest(expires_at, least(now() + interval '30 days', created_at + interval '1 year'))
   where code = p_code;
  return public.read_live_list(p_code);
end;
$function$;

revoke all on function public.read_live_list(text) from public;
revoke all on function public.tick_live_list(text, integer, boolean, text, text) from public;
grant execute on function public.read_live_list(text) to anon, authenticated;
grant execute on function public.tick_live_list(text, integer, boolean, text, text) to anon, authenticated;
