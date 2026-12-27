-- The daily ceiling on the interest list, put back.
--
-- 20261106120000 made record_plan_interest() stop accepting rows after 500 in
-- a day, because anyone can call it without an account. 20261110080000 then
-- replaced the whole function to add the Scale and Team plans, starting from
-- the version before the ceiling, so the ceiling went away without a word.
--
-- This is the same function with both: four plans and the ceiling. A test
-- reads the newest definition, so a later rewrite cannot lose it again.

create or replace function public.record_plan_interest(
  p_email text,
  p_plan text,
  p_locale text,
  p_consent_text text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email text;
  v_plan text;
  v_today integer;
begin
  v_email := lower(btrim(coalesce(p_email, '')));
  if v_email = '' or length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s.]+\.[^@\s]+$' then
    return;
  end if;

  v_plan := btrim(coalesce(p_plan, ''));
  if v_plan not in ('Plus', 'Pro', 'Scale', 'Team') then
    return;
  end if;

  select count(*) into v_today
  from public.plan_interest
  where created_at >= current_date;

  if v_today >= 500 then
    -- Silently, like every other rejection here. Telling the caller it had hit
    -- a limit would tell them a limit exists and what it is.
    return;
  end if;

  insert into public.plan_interest (email, plan, locale, consent_text)
  values (
    v_email,
    v_plan,
    nullif(left(btrim(coalesce(p_locale, '')), 8), ''),
    left(btrim(coalesce(p_consent_text, '')), 500)
  )
  on conflict (email, plan) do nothing;
end;
$$;

comment on function public.record_plan_interest(text, text, text, text) is
  'Records interest in a plan or capability (Plus, Pro, Scale or Team). Records nothing about the caller, answers identically in every case, and accepts at most 500 new rows per day so an open endpoint cannot fill the database.';

revoke all on function public.record_plan_interest(text, text, text, text) from public;
grant execute on function public.record_plan_interest(text, text, text, text) to anon, authenticated;
