-- "Who quits first?" (22 Dec 2026): a resolution game for a group chat or for
-- ten strangers. Additive only; nothing here touches accounts or Missions.
--
-- A player is a line in a room: no account, no email, no address. Rooms of
-- strangers hold no text anyone wrote: the goal is a number on a fixed list
-- and the name is two numbers the database picks. Only a room made for
-- friends holds words, and only people with its link can read them.
-- Rooms nobody has touched for 60 days are deleted.

create table if not exists private.quit_rooms (
  code text primary key check (code ~ '^[a-z2-9]{10}$'),
  world boolean not null,
  created_at timestamptz not null default now(),
  active_at timestamptz not null default now()
);
create index if not exists quit_rooms_active_idx on private.quit_rooms (active_at);
create index if not exists quit_rooms_world_idx on private.quit_rooms (world, created_at);

create table if not exists private.quit_players (
  room text not null references private.quit_rooms(code) on delete cascade,
  id smallint not null check (id between 1 and 30),
  secret_hash bytea not null,
  name text check (char_length(name) between 1 and 24),
  goal text check (char_length(goal) between 1 and 80),
  kind smallint check (kind between 0 and 11),
  adjective smallint check (adjective between 0 and 23),
  animal smallint check (animal between 0 and 23),
  start_day date not null,
  taps integer not null default 0 check (taps >= 0),
  last_day date,
  created_at timestamptz not null default now(),
  primary key (room, id),
  -- Either words among friends, or numbers among strangers. Never both.
  check ((name is not null and goal is not null and kind is null and adjective is null and animal is null)
      or (name is null and goal is null and kind is not null and adjective is not null and animal is not null))
);
create index if not exists quit_players_created_idx on private.quit_players (created_at);
revoke all on private.quit_rooms from public, anon, authenticated;
revoke all on private.quit_players from public, anon, authenticated;

-- Days a player has let pass, up to but not counting p_day.
create or replace function private.quit_missed(p_start date, p_taps integer, p_last date, p_day date)
returns integer
language sql
immutable
set search_path = 'pg_catalog'
as $function$
  select greatest(0, (p_day - p_start) - (p_taps - case when p_last is not null and p_last >= p_day then 1 else 0 end));
$function$;

-- The caller's own calendar day, which differs from ours by at most 14 hours.
create or replace function private.quit_day_ok(p_day date)
returns boolean
language sql
stable
set search_path = 'pg_catalog'
as $function$
  select p_day is not null
     and p_day between ((now() at time zone 'UTC') - interval '12 hours')::date
                   and ((now() at time zone 'UTC') + interval '14 hours')::date;
$function$;

-- Joins a room and returns the player's private key, once. p_code null opens
-- a new room for friends. p_kind set means strangers: the room is chosen here.
-- Null means "not now" (a limit was reached).
create or replace function public.quit_join(p_code text, p_name text, p_goal text, p_kind integer, p_day date)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_alphabet constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  v_world constant boolean := p_kind is not null;
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]+', ' ', 'g'));
  v_goal text := btrim(regexp_replace(coalesce(p_goal, ''), '[[:cntrl:]]+', ' ', 'g'));
  v_code text := p_code;
  v_bytes bytea;
  v_secret text;
  v_id integer;
  v_count integer;
begin
  if not private.quit_day_ok(p_day)
     or (v_world and (p_kind not between 0 and 11 or p_code is not null))
     or (not v_world and (char_length(v_name) not between 1 and 24 or char_length(v_goal) not between 1 and 80))
     or (p_code is not null and p_code !~ '^[a-z2-9]{10}$') then
    raise exception 'INVALID_QUIT_JOIN' using errcode = '22023';
  end if;

  delete from private.quit_rooms where active_at < now() - interval '60 days';
  if (select count(*) from private.quit_players where created_at > now() - interval '1 hour') >= 3000
     or (select count(*) from private.quit_players where created_at > now() - interval '1 day') >= 20000 then
    return null;
  end if;

  if v_world then
    -- The oldest young room that still has a place, so rooms fill up.
    select r.code into v_code
      from private.quit_rooms r
     where r.world and r.created_at > now() - interval '7 days'
       and (select count(*) from private.quit_players p where p.room = r.code) < 10
       and coalesce((select max(p.id) from private.quit_players p where p.room = r.code), 0) < 30
     order by r.created_at
     limit 1
     for update skip locked;
  elsif v_code is not null then
    perform 1 from private.quit_rooms where code = v_code and not world for update;
    if not found then
      return jsonb_build_object('error', 'NOT_FOUND');
    end if;
  end if;

  if v_code is null then
    v_bytes := substring(uuid_send(gen_random_uuid()) from 1 for 6) || substring(uuid_send(gen_random_uuid()) from 1 for 6);
    v_code := '';
    for i in 0..9 loop
      v_code := v_code || substr(v_alphabet, 1 + (get_byte(v_bytes, i) % 32), 1);
    end loop;
    insert into private.quit_rooms (code, world) values (v_code, v_world);
  end if;

  select count(*), coalesce(max(id), 0) + 1 into v_count, v_id from private.quit_players where room = v_code;
  if v_count >= 30 or v_id > 30 then
    return jsonb_build_object('error', 'FULL');
  end if;

  v_secret := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into private.quit_players (room, id, secret_hash, name, goal, kind, adjective, animal, start_day)
  values (
    v_code, v_id, sha256(convert_to(v_secret, 'UTF8')),
    case when v_world then null else v_name end,
    case when v_world then null else v_goal end,
    p_kind,
    case when v_world then floor(random() * 24)::int end,
    -- A different animal for everyone in the room.
    case when v_world then (
      select a from generate_series(0, 23) a
       where not exists (select 1 from private.quit_players p where p.room = v_code and p.animal = a)
       order by random() limit 1
    ) end,
    p_day
  );
  update private.quit_rooms set active_at = now() where code = v_code;
  return jsonb_build_object('code', v_code, 'id', v_id, 'secret', v_secret);
end;
$function$;

-- "I did it today." Once a day, only by whoever holds the player's key, and
-- not after three days have been missed.
create or replace function public.quit_tap(p_code text, p_secret text, p_day date)
returns text
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
declare
  v_player private.quit_players%rowtype;
begin
  if not private.quit_day_ok(p_day) or p_code is null or p_code !~ '^[a-z2-9]{10}$' or p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then
    raise exception 'INVALID_QUIT_TAP' using errcode = '22023';
  end if;
  select * into v_player from private.quit_players
   where room = p_code and secret_hash = sha256(convert_to(p_secret, 'UTF8')) for update;
  if not found then return 'NOT_FOUND'; end if;
  if v_player.last_day is not null and v_player.last_day >= p_day then return 'ALREADY'; end if;
  if private.quit_missed(v_player.start_day, v_player.taps, v_player.last_day, p_day) > 2 then return 'OUT'; end if;
  update private.quit_players set taps = taps + 1, last_day = p_day where room = v_player.room and id = v_player.id;
  update private.quit_rooms set active_at = now() where code = p_code;
  return 'OK';
end;
$function$;

-- Leaves and deletes the player's line at once; the last one out takes the room along.
create or replace function public.quit_leave(p_code text, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
begin
  if p_code is null or p_secret is null then return false; end if;
  delete from private.quit_players where room = p_code and secret_hash = sha256(convert_to(p_secret, 'UTF8'));
  if not found then return false; end if;
  delete from private.quit_rooms r where r.code = p_code and not exists (select 1 from private.quit_players p where p.room = r.code);
  return true;
end;
$function$;

create or replace function public.quit_room(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  select jsonb_build_object('world', r.world, 'players', coalesce((
           select jsonb_agg(jsonb_build_object(
                    'id', p.id, 'name', p.name, 'goal', p.goal, 'kind', p.kind, 'adjective', p.adjective, 'animal', p.animal,
                    'start', p.start_day, 'taps', p.taps, 'last', p.last_day) order by p.id)
             from private.quit_players p where p.room = r.code), '[]'::jsonb))
    from private.quit_rooms r
   where p_code ~ '^[a-z2-9]{10}$' and r.code = p_code;
$function$;

-- How the whole game stands: numbers only. A player counts as out once three
-- days were missed in the last time zone to finish them.
create or replace function public.quit_totals()
returns jsonb
language sql
stable
security definer
set search_path = 'pg_catalog', 'public', 'private'
as $function$
  with players as (
    select p.kind, private.quit_missed(p.start_day, p.taps, p.last_day, ((now() at time zone 'UTC') - interval '12 hours')::date) <= 2 as still_in
      from private.quit_players p
  )
  select jsonb_build_object(
    'joined', (select count(*) from players),
    'stillIn', (select count(*) from players where still_in),
    'kinds', coalesce((select jsonb_agg(jsonb_build_object('kind', k.kind, 'joined', k.joined, 'stillIn', k.still_in) order by k.kind)
                         from (select kind, count(*) joined, count(*) filter (where still_in) still_in from players where kind is not null group by kind) k), '[]'::jsonb));
$function$;

revoke all on function private.quit_missed(date, integer, date, date) from public;
revoke all on function private.quit_day_ok(date) from public;
revoke all on function public.quit_join(text, text, text, integer, date) from public;
revoke all on function public.quit_tap(text, text, date) from public;
revoke all on function public.quit_leave(text, text) from public;
revoke all on function public.quit_room(text) from public;
revoke all on function public.quit_totals() from public;
grant execute on function public.quit_join(text, text, text, integer, date) to anon, authenticated;
grant execute on function public.quit_tap(text, text, date) to anon, authenticated;
grant execute on function public.quit_leave(text, text) to anon, authenticated;
grant execute on function public.quit_room(text) to anon, authenticated;
grant execute on function public.quit_totals() to anon, authenticated;
