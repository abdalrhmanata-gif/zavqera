-- Taking turns (26 Dec 2026): a repeating item can hold several names, "Sam,
-- Alex, Priya". The page moves the first one to the end when the item is
-- ticked, so all the database has to do is hold more than one name: 120
-- characters instead of 40. Nothing else changes in the function below, and
-- every item that is there keeps what it has.

alter table private.shared_items drop constraint if exists shared_items_person_check;
alter table private.shared_items add constraint shared_items_person_check check (char_length(person) between 1 and 120);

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
       or char_length(v_person) > 120 or char_length(v_who) > 40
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
