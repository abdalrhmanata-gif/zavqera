-- Copies of a shared list (26 Dec 2026): a link that can be posted anywhere,
-- because nobody can change what is behind it. Whoever opens it takes a shared
-- list of their own. Additive only.
--
-- A copy is the list as it was when somebody asked for the link: its name, its
-- language, and of each item the words, the place, the heading and the repeat.
-- Names, dates and ticks stay behind. It never follows the list, so what is
-- written there later is not published by accident. taken counts how often it
-- was taken, and says nothing about who did. A copy goes a year after it was
-- made or last taken.

create table if not exists private.list_copies (
  code text primary key check (code ~ '^[a-z2-9]{12}$'),
  -- The list it was made of, so that asking twice gives the same link. Never returned.
  list_code text references private.shared_lists(code) on delete set null,
  title text not null check (char_length(title) between 1 and 90),
  source text not null default 'web' check (source ~ '^[a-z]{1,20}$'),
  lang text not null default 'en' check (lang ~ '^[a-z]{2}$'),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 300),
  taken integer not null default 0,
  created_at timestamptz not null default now(),
  used_at timestamptz not null default now()
);
create index if not exists list_copies_list_idx on private.list_copies (list_code);
create index if not exists list_copies_created_idx on private.list_copies (created_at);
create index if not exists list_copies_used_idx on private.list_copies (used_at);
revoke all on private.list_copies from public, anon, authenticated;
-- No policy on purpose: nobody reads or writes this table but the functions below.
alter table private.list_copies enable row level security;

-- {"code": …}, or {"error": "BUSY" | "EMPTY"}, or null when there is no such list.
create or replace function public.create_list_copy(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  v_list private.shared_lists;
  v_items jsonb;
  v_bytes bytea;
  v_code text;
begin
  if p_code is null or p_code !~ '^[a-z2-9]{12}$' then
    raise exception 'INVALID_COPY' using errcode = '22023';
  end if;
  -- Two taps at once wait for each other here, and get the same link.
  select * into v_list from private.shared_lists where code = p_code for update;
  if not found or not private.shared_list_alive(p_code) then return null; end if;
  select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', i.id, 'place', i.place, 'text', i.item,
                     'head', nullif(i.head, false), 'every', i.every)) order by i.place, i.id)
    into v_items from private.shared_items i where i.code = p_code;
  if not exists (select 1 from private.shared_items i where i.code = p_code and not i.head) then
    return jsonb_build_object('error', 'EMPTY');
  end if;

  select c.code into v_code from private.list_copies c
   where c.list_code = p_code and c.title = v_list.title and c.items = v_items and c.used_at > now() - interval '1 year' limit 1;
  if found then
    update private.list_copies set used_at = now() where code = v_code;
    return jsonb_build_object('code', v_code);
  end if;

  delete from private.list_copies where used_at <= now() - interval '1 year';
  if (select count(*) from private.list_copies where created_at > now() - interval '1 hour') >= 300
     or (select count(*) from private.list_copies where created_at > now() - interval '1 day') >= 2000 then
    return jsonb_build_object('error', 'BUSY');
  end if;
  v_bytes := substring(uuid_send(gen_random_uuid()) from 1 for 6) || substring(uuid_send(gen_random_uuid()) from 1 for 6);
  v_code := '';
  for i in 0..11 loop
    v_code := v_code || substr(v_alphabet, 1 + (get_byte(v_bytes, i) % 32), 1);
  end loop;
  insert into private.list_copies (code, list_code, title, source, lang, items)
  values (v_code, p_code, v_list.title, v_list.source, v_list.lang, v_items);
  return jsonb_build_object('code', v_code);
end;
$function$;

create or replace function public.read_list_copy(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select jsonb_build_object('title', c.title, 'source', c.source, 'lang', c.lang, 'items', c.items)
    from private.list_copies c
   where p_code ~ '^[a-z2-9]{12}$' and c.code = p_code and c.used_at > now() - interval '1 year';
$function$;

-- A shared list of one's own. What repeats starts today. The answers are those of create_list_copy.
create or replace function public.take_list_copy(p_code text, p_lang text)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_copy private.list_copies;
  v_code text;
begin
  if p_code is null or p_code !~ '^[a-z2-9]{12}$' then
    raise exception 'INVALID_COPY' using errcode = '22023';
  end if;
  select * into v_copy from private.list_copies where code = p_code and used_at > now() - interval '1 year';
  if not found then return null; end if;
  v_code := public.create_shared_list(v_copy.title,
    (select jsonb_agg(item || '{"do": "add"}'::jsonb
              || case when item ? 'every' then jsonb_build_object('due', current_date) else '{}'::jsonb end)
       from jsonb_array_elements(v_copy.items) item),
    case when v_copy.source = 'test' then 'test' else 'copy' end, p_lang);
  if v_code is null then return jsonb_build_object('error', 'BUSY'); end if;
  update private.list_copies set taken = taken + 1, used_at = now() where code = p_code;
  return jsonb_build_object('code', v_code, 'title', v_copy.title);
end;
$function$;

revoke all on function public.create_list_copy(text) from public;
revoke all on function public.read_list_copy(text) from public;
revoke all on function public.take_list_copy(text, text) from public;
grant execute on function public.create_list_copy(text) to anon, authenticated;
grant execute on function public.read_list_copy(text) to anon, authenticated;
grant execute on function public.take_list_copy(text, text) to anon, authenticated;
