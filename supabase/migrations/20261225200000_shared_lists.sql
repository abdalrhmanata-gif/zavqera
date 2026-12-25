-- Shared lists (25 Dec 2026): a list that stays, for a family or a small team.
-- One link; whoever has it adds, ticks, changes and removes items. Additive
-- only: the live checklists of 24 Dec keep their own tables.
--
-- The browser names each item itself, so a change made without a connection
-- can be sent later, or twice, and still mean the same thing.
--
-- Kept: the list's name, the language it was made in and its items, with a
-- person, a date and a rhythm if somebody gave them, and with a tick the time
-- and a name if one was typed. No email and no address. A removed item is gone
-- at once. A list goes a year after its last change, unless somebody keeps it
-- in an account. days_used counts the days on which something was changed: it
-- says whether lists are used, and nothing about who used them.

create table if not exists private.shared_lists (
  code text primary key check (code ~ '^[a-z2-9]{12}$'),
  title text not null check (char_length(title) between 1 and 90),
  source text not null default 'web' check (source ~ '^[a-z]{1,20}$'),
  lang text not null default 'en' check (lang ~ '^[a-z]{2}$'),
  created_at timestamptz not null default now(),
  used_at timestamptz not null default now(),
  days_used integer not null default 1
);
create index if not exists shared_lists_created_idx on private.shared_lists (created_at);
create index if not exists shared_lists_used_idx on private.shared_lists (used_at);

create table if not exists private.shared_items (
  code text not null references private.shared_lists(code) on delete cascade,
  id text not null check (id ~ '^[a-z0-9]{8,16}$'),
  place double precision not null,
  item text not null check (char_length(item) between 1 and 255),
  -- A heading between the items ("Dairy", or a bucket of a plan). It is never ticked.
  head boolean not null default false,
  person text check (char_length(person) between 1 and 40),
  due date,
  every text check (every in ('day', 'weekday', 'week', 'month', 'year')),
  done_at timestamptz,
  who text check (char_length(who) between 1 and 40),
  primary key (code, id)
);

-- Which lists somebody wants to find again on every device.
create table if not exists private.shared_list_keeps (
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null references private.shared_lists(code) on delete cascade,
  kept_at timestamptz not null default now(),
  primary key (user_id, code)
);
create index if not exists shared_list_keeps_code_idx on private.shared_list_keeps (code);
revoke all on private.shared_lists, private.shared_items, private.shared_list_keeps from public, anon, authenticated;
-- No policy on purpose: nobody reads or writes these tables but the functions below.
alter table private.shared_lists enable row level security;
alter table private.shared_items enable row level security;
alter table private.shared_list_keeps enable row level security;

create or replace function private.shared_list_alive(p_code text)
returns boolean
language sql
stable
security definer
set search_path = 'pg_catalog', 'private'
as $function$
  select exists (select 1 from private.shared_lists l where l.code = p_code
    and (l.used_at > now() - interval '1 year' or exists (select 1 from private.shared_list_keeps k where k.code = l.code)));
$function$;

create or replace function public.read_shared_list(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select jsonb_build_object(
           'title', l.title, 'source', l.source, 'lang', l.lang,
           'items', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
                                'id', i.id, 'place', i.place, 'text', i.item, 'person', i.person, 'due', i.due,
                                'every', i.every, 'done', i.done_at, 'who', i.who, 'head', nullif(i.head, false))) order by i.place, i.id)
                                from private.shared_items i where i.code = l.code), '[]'::jsonb))
    from private.shared_lists l
   where p_code ~ '^[a-z2-9]{12}$' and l.code = p_code and private.shared_list_alive(p_code);
$function$;

-- The changes themselves, for a list that is there and locked. Returns the
-- name of what is wrong, or null. Each change is one of:
--   {"do":"add","id":…,"place":…,"text":…}  and, if wanted, person, due, every, done, who, head
--   {"do":"set","id":…} with only the fields that change; null empties one
--   {"do":"drop","id":…}     {"do":"title","text":…}
-- A change to an item somebody else has just removed does nothing.
create or replace function private.shared_list_apply(p_code text, p_changes jsonb)
returns text
language plpgsql
security definer
set search_path = 'pg_catalog', 'private'
as $function$
declare
  c jsonb;
  v_do text;
  v_id text;
  v_text text;
  v_person text;
  v_who text;
  v_due date;
  v_every text;
  v_place double precision;
begin
  if p_changes is null or jsonb_typeof(p_changes) <> 'array' or jsonb_array_length(p_changes) > 300 then
    raise exception 'INVALID_CHANGE' using errcode = '22023';
  end if;
  for c in select value from jsonb_array_elements(p_changes) loop
    v_do := c->>'do';
    v_id := c->>'id';
    v_text := private.ask_text(c->>'text');
    v_person := private.ask_text(c->>'person');
    v_who := private.ask_text(c->>'who');
    v_every := c->>'every';
    if v_do is null or v_do not in ('add', 'set', 'drop', 'title')
       or (v_do <> 'title' and (v_id is null or v_id !~ '^[a-z0-9]{8,16}$'))
       or (v_do in ('add', 'title') and v_text is null) or (v_do = 'set' and c ? 'text' and v_text is null)
       or char_length(v_text) > (case when v_do = 'title' then 90 else 255 end)
       or char_length(v_person) > 40 or char_length(v_who) > 40
       or (v_every is not null and v_every not in ('day', 'weekday', 'week', 'month', 'year'))
       or (c->>'due' is not null and c->>'due' !~ '^2\d{3}-\d{2}-\d{2}$')
       or (c ? 'place' and jsonb_typeof(c->'place') <> 'number') or (v_do = 'add' and not c ? 'place')
       or (c ? 'done' and jsonb_typeof(c->'done') <> 'boolean') or (c ? 'head' and jsonb_typeof(c->'head') <> 'boolean') then
      raise exception 'INVALID_CHANGE' using errcode = '22023';
    end if;
    if private.ask_has_link(v_person) or private.ask_has_link(v_who) then return 'LINK'; end if;
    v_due := (c->>'due')::date;
    v_place := (c->>'place')::double precision;

    if v_do = 'add' then
      if (select count(*) from private.shared_items where code = p_code) >= 300
         and not exists (select 1 from private.shared_items where code = p_code and id = v_id) then return 'FULL'; end if;
      insert into private.shared_items (code, id, place, item, head, person, due, every, done_at, who)
      values (p_code, v_id, v_place, v_text, coalesce(c->'head' = 'true'::jsonb, false), v_person, v_due, v_every,
              case when c->'done' = 'true'::jsonb then now() end, case when c->'done' = 'true'::jsonb then v_who end)
      on conflict (code, id) do nothing;
    elsif v_do = 'set' then
      update private.shared_items i set
        place   = case when c ? 'place'  then v_place  else i.place end,
        item    = case when c ? 'text'   then v_text   else i.item end,
        person  = case when c ? 'person' then v_person else i.person end,
        due     = case when c ? 'due'    then v_due    else i.due end,
        every   = case when c ? 'every'  then v_every  else i.every end,
        done_at = case when c ? 'done' then case when c->'done' = 'true'::jsonb then now() end else i.done_at end,
        who     = case when c ? 'done' then case when c->'done' = 'true'::jsonb then v_who end else i.who end
       where i.code = p_code and i.id = v_id;
    elsif v_do = 'drop' then
      delete from private.shared_items where code = p_code and id = v_id;
    else
      update private.shared_lists set title = v_text where code = p_code;
    end if;
  end loop;
  return null;
end;
$function$;

-- Anyone may call it, so it bounds itself, as create_plan_link does. Null
-- means "not now".
create or replace function public.create_shared_list(p_title text, p_items jsonb, p_source text, p_lang text)
returns text
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  v_title constant text := private.ask_text(p_title);
  v_bytes bytea;
  v_code text := '';
begin
  if v_title is null or char_length(v_title) > 90 or p_source is null or p_source !~ '^[a-z]{1,20}$' or p_lang is null or p_lang !~ '^[a-z]{2}$'
     or exists (select 1 from jsonb_array_elements(p_items) c where c->>'do' is distinct from 'add') then
    raise exception 'INVALID_SHARED_LIST' using errcode = '22023';
  end if;
  delete from private.shared_lists l where l.used_at <= now() - interval '1 year'
     and not exists (select 1 from private.shared_list_keeps k where k.code = l.code);
  if (select count(*) from private.shared_lists where created_at > now() - interval '1 hour') >= 600
     or (select count(*) from private.shared_lists where created_at > now() - interval '1 day') >= 4000 then
    return null;
  end if;

  v_bytes := substring(uuid_send(gen_random_uuid()) from 1 for 6) || substring(uuid_send(gen_random_uuid()) from 1 for 6);
  for i in 0..11 loop
    v_code := v_code || substr(v_alphabet, 1 + (get_byte(v_bytes, i) % 32), 1);
  end loop;
  insert into private.shared_lists (code, title, source, lang) values (v_code, v_title, p_source, p_lang);
  if private.shared_list_apply(v_code, p_items) is not null then
    raise exception 'INVALID_SHARED_LIST' using errcode = '22023';
  end if;
  return v_code;
end;
$function$;

-- Changes to a list, all or none, and the list as it is afterwards. Null: no
-- such list.
create or replace function public.change_shared_list(p_code text, p_changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_wrong text;
begin
  if p_code is null or p_code !~ '^[a-z2-9]{12}$' then
    raise exception 'INVALID_CHANGE' using errcode = '22023';
  end if;
  perform 1 from private.shared_lists where code = p_code for update;
  if not found or not private.shared_list_alive(p_code) then return null; end if;
  begin
    v_wrong := private.shared_list_apply(p_code, p_changes);
    if v_wrong is not null then raise exception using errcode = 'ZLIST', message = v_wrong; end if;
  exception when sqlstate 'ZLIST' then
    return jsonb_build_object('error', v_wrong);
  end;
  update private.shared_lists
     set days_used = days_used + (used_at::date < now()::date)::integer, used_at = now()
   where code = p_code;
  return public.read_shared_list(p_code);
end;
$function$;

-- Kept lists, for somebody who is signed in. Having the link is what lets a
-- person keep a list; keeping it gives them nothing the link did not.
create or replace function public.keep_shared_lists(p_codes text[])
returns integer
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_kept integer;
begin
  if auth.uid() is null then raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501'; end if;
  if coalesce(cardinality(p_codes), 0) not between 1 and 100 then raise exception 'INVALID_KEEP' using errcode = '22023'; end if;
  insert into private.shared_list_keeps (user_id, code)
  select auth.uid(), l.code from private.shared_lists l
   where l.code = any (p_codes) and private.shared_list_alive(l.code)
     and (select count(*) from private.shared_list_keeps k where k.user_id = auth.uid()) < 200
  on conflict do nothing;
  get diagnostics v_kept = row_count;
  return v_kept;
end;
$function$;

create or replace function public.leave_shared_list(p_code text)
returns void
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
begin
  if auth.uid() is null then raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501'; end if;
  delete from private.shared_list_keeps where user_id = auth.uid() and code = p_code;
end;
$function$;

create or replace function public.my_shared_lists()
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select coalesce(jsonb_agg(jsonb_build_object('code', l.code, 'title', l.title,
           'open', (select count(*) from private.shared_items i where i.code = l.code and not i.head
                       and (i.done_at is null or (i.every is not null and i.due <= current_date)))) order by l.used_at desc), '[]'::jsonb)
    from private.shared_list_keeps k join private.shared_lists l on l.code = k.code
   where k.user_id = auth.uid();
$function$;

revoke all on function private.shared_list_alive(text) from public;
revoke all on function private.shared_list_apply(text, jsonb) from public;
revoke all on function public.read_shared_list(text) from public;
revoke all on function public.create_shared_list(text, jsonb, text, text) from public;
revoke all on function public.change_shared_list(text, jsonb) from public;
revoke all on function public.keep_shared_lists(text[]) from public, anon;
revoke all on function public.leave_shared_list(text) from public, anon;
revoke all on function public.my_shared_lists() from public, anon;
grant execute on function public.read_shared_list(text) to anon, authenticated;
grant execute on function public.create_shared_list(text, jsonb, text, text) to anon, authenticated;
grant execute on function public.change_shared_list(text, jsonb) to anon, authenticated;
grant execute on function public.keep_shared_lists(text[]) to authenticated;
grant execute on function public.leave_shared_list(text) to authenticated;
grant execute on function public.my_shared_lists() to authenticated;
