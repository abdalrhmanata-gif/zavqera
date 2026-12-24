-- "Ask someone" (24 Dec 2026): one person asks another for one thing and gets
-- an answer through a link. Additive only; nothing here touches accounts or
-- Missions.
--
-- An ask is one line: who asks, what for, by when, what would show it is done,
-- and the answer. No account, no email, no address. Whoever has the link can
-- read it; only whoever made it holds the key that deletes it. Deleted 60 days
-- after the last change.

create table if not exists private.asks (
  code text primary key check (code ~ '^[a-z2-9]{12}$'),
  secret_hash bytea not null,
  asker text not null check (char_length(asker) between 1 and 40),
  what text not null check (char_length(what) between 1 and 200),
  proof text check (char_length(proof) between 1 and 80),
  due date,
  state text not null default 'waiting' check (state in ('waiting', 'doing', 'done', 'cannot')),
  note text check (char_length(note) between 1 and 280),
  via text not null default 'web' check (via in ('web', 'turn', 'studio', 'gmail', 'link')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  active_at timestamptz not null default now()
);
create index if not exists asks_active_idx on private.asks (active_at);
create index if not exists asks_created_idx on private.asks (created_at);
revoke all on private.asks from public, anon, authenticated;

-- One line, no control characters, none of the marks that turn text around.
create or replace function private.ask_text(p_text text)
returns text
language sql
immutable
set search_path = 'pg_catalog'
as $function$
  select nullif(btrim(regexp_replace(regexp_replace(coalesce(p_text, ''), '[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '[[:cntrl:][:space:]]+', ' ', 'g')), '');
$function$;

-- A request never carries a web address: the page is ours, the words are not.
create or replace function private.ask_has_link(p_text text)
returns boolean
language sql
immutable
set search_path = 'pg_catalog'
as $function$
  select coalesce(p_text ~* '(://|www\.|[a-z0-9-]\.(com|net|org|info|biz|io|co|me|ru|cn|xyz|top|site|online|shop|store|app|dev|link|click|ly|gl|gg|cc|tk|ml|live|page|web)([^a-z]|$))', false);
$function$;

-- Makes an ask and returns its private key, once. Null means "not now" (a
-- limit was reached).
create or replace function public.ask_create(p_asker text, p_what text, p_proof text, p_due date, p_via text)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  v_asker constant text := private.ask_text(p_asker);
  v_what constant text := private.ask_text(p_what);
  v_proof constant text := private.ask_text(p_proof);
  v_bytes bytea;
  v_code text := '';
  v_secret text;
begin
  if v_asker is null or char_length(v_asker) > 40
     or v_what is null or char_length(v_what) > 200
     or char_length(v_proof) > 80
     or (p_due is not null and p_due not between current_date - 1 and current_date + 730)
     or coalesce(p_via, 'web') not in ('web', 'turn', 'studio', 'gmail', 'link') then
    raise exception 'INVALID_ASK' using errcode = '22023';
  end if;
  if private.ask_has_link(v_asker) or private.ask_has_link(v_what) or private.ask_has_link(v_proof) then
    return jsonb_build_object('error', 'LINK');
  end if;

  delete from private.asks where active_at < now() - interval '60 days';
  if (select count(*) from private.asks where created_at > now() - interval '1 hour') >= 2000
     or (select count(*) from private.asks where created_at > now() - interval '1 day') >= 15000 then
    return null;
  end if;

  v_bytes := substring(uuid_send(gen_random_uuid()) from 1 for 6) || substring(uuid_send(gen_random_uuid()) from 1 for 6);
  for i in 0..11 loop
    v_code := v_code || substr(v_alphabet, 1 + (get_byte(v_bytes, i) % 32), 1);
  end loop;
  v_secret := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into private.asks (code, secret_hash, asker, what, proof, due, via)
  values (v_code, sha256(convert_to(v_secret, 'UTF8')), v_asker, v_what, v_proof, p_due, coalesce(p_via, 'web'));
  return jsonb_build_object('code', v_code, 'secret', v_secret);
end;
$function$;

create or replace function public.ask_read(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select jsonb_build_object('asker', a.asker, 'what', a.what, 'proof', a.proof, 'due', a.due,
                            'state', a.state, 'note', a.note, 'answeredAt', a.answered_at)
    from private.asks a
   where p_code ~ '^[a-z2-9]{12}$' and a.code = p_code and a.active_at > now() - interval '60 days';
$function$;

-- The answer. "Done" is final; "on it" and "can't" can still become "done".
create or replace function public.ask_answer(p_code text, p_state text, p_note text)
returns text
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_note constant text := private.ask_text(p_note);
  v_state text;
begin
  if p_code is null or p_code !~ '^[a-z2-9]{12}$' or coalesce(p_state, '') not in ('doing', 'done', 'cannot') or char_length(v_note) > 280 then
    raise exception 'INVALID_ASK_ANSWER' using errcode = '22023';
  end if;
  select state into v_state from private.asks where code = p_code for update;
  if not found then return 'NOT_FOUND'; end if;
  if v_state = 'done' then return 'ALREADY'; end if;
  update private.asks
     set state = p_state, note = case when p_state = 'doing' then null else v_note end, answered_at = now(), active_at = now()
   where code = p_code;
  return 'OK';
end;
$function$;

create or replace function public.ask_delete(p_code text, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
begin
  if p_code is null or p_secret is null then return false; end if;
  delete from private.asks where code = p_code and secret_hash = sha256(convert_to(p_secret, 'UTF8'));
  return found;
end;
$function$;

revoke all on function private.ask_text(text) from public;
revoke all on function private.ask_has_link(text) from public;
revoke all on function public.ask_create(text, text, text, date, text) from public;
revoke all on function public.ask_read(text) from public;
revoke all on function public.ask_answer(text, text, text) from public;
revoke all on function public.ask_delete(text, text) from public;
grant execute on function public.ask_create(text, text, text, date, text) to anon, authenticated;
grant execute on function public.ask_read(text) to anon, authenticated;
grant execute on function public.ask_answer(text, text, text) to anon, authenticated;
grant execute on function public.ask_delete(text, text) to anon, authenticated;
