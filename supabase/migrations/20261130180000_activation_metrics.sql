-- Activation metrics: does a visitor become someone who gets work done?
--
-- Page counters (page_metrics) say how many people saw a page. They cannot
-- say whether anyone created a mission, finished a step with proof, came
-- back a week later, or brought someone else. This reads that from the
-- product's own tables, one row per week, for the last 8 weeks.
--
-- The north star is Weekly Verified Missions: missions in which, that week, a
-- step was finished with proof (a note or a link) or the result was verified.
--
-- Read-only. Nothing is collected that was not already stored: no new
-- tracking, no cookie, no identifier. Admin-only, like get_site_metrics, and
-- only counts leave the function, never an email or an id.
--
-- The operator's own accounts would make every number look better than it
-- is, so site admins and the accounts listed in
-- private.analytics_excluded_users (the public demo account) are left out.

create table if not exists private.analytics_excluded_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text not null,
  added_at timestamptz not null default now()
);

revoke all on private.analytics_excluded_users from public, anon, authenticated;

-- The demo account used by app reviewers. Listed by reference only: the
-- account itself, its data and its password are not touched.
insert into private.analytics_excluded_users (user_id, reason)
select id, 'public demo account for app directory reviewers'
from auth.users
where lower(email) = 'zavqera@gmail.com'
on conflict (user_id) do nothing;

create or replace function public.get_activation_metrics()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  result jsonb;
begin
  if auth.uid() is null then
    raise exception 'AUTHENTICATION_REQUIRED' using errcode = '42501';
  end if;
  if not exists (select 1 from private.site_admins sa where sa.user_id = auth.uid()) then
    raise exception 'ANALYTICS_ADMIN_REQUIRED' using errcode = '42501';
  end if;

  with excluded as (
    select user_id from private.site_admins
    union
    select user_id from private.analytics_excluded_users
  ),
  people as (
    select u.id, u.created_at
    from auth.users u
    where u.id not in (select user_id from excluded)
  ),
  weeks as (
    select generate_series(
      date_trunc('week', now()) - interval '7 weeks',
      date_trunc('week', now()),
      interval '1 week'
    ) as week
  ),
  -- Every moment a person did something in the product.
  activity as (
    select m.owner_id as user_id, m.created_at as at
    from public.missions m
    union all
    select e.actor_id, e.created_at
    from public.mission_events e
    where e.actor_type = 'USER' and e.actor_id is not null
    union all
    select coalesce(a.assignee_id, m.owner_id), a.completed_at
    from public.mission_actions a
    join public.missions m on m.id = a.mission_id
    where a.completed_at is not null
  ),
  first_mission as (
    select m.owner_id as user_id, min(m.created_at) as at
    from public.missions m
    group by m.owner_id
  ),
  first_step as (
    select coalesce(a.assignee_id, m.owner_id) as user_id, min(a.completed_at) as at
    from public.mission_actions a
    join public.missions m on m.id = a.mission_id
    where a.completed_at is not null
    group by 1
  ),
  -- A mission counts as verified in a week when a step was finished that
  -- week with proof, or the result was verified that week.
  verified as (
    select a.mission_id, m.owner_id, a.completed_at as at
    from public.mission_actions a
    join public.missions m on m.id = a.mission_id
    where a.completed_at is not null
      and (nullif(btrim(coalesce(a.evidence_note, '')), '') is not null
        or nullif(btrim(coalesce(a.evidence_url, '')), '') is not null)
    union all
    select e.mission_id, m.owner_id, e.created_at
    from public.mission_events e
    join public.missions m on m.id = e.mission_id
    where e.event_type = 'VERIFICATION_RECORDED'
  ),
  pages as (
    select date_trunc('week', pm.day::timestamptz) as week, pm.path, sum(pm.views)::int as views
    from public.page_metrics pm
    where pm.day >= (date_trunc('week', now()) - interval '7 weeks')::date
    group by 1, 2
  ),
  rows as (
    select
      w.week,
      (select count(*) from people p where p.created_at >= w.week and p.created_at < w.week + interval '1 week') as sign_ups,
      (select count(*) from first_mission f join people p on p.id = f.user_id where f.at >= w.week and f.at < w.week + interval '1 week') as first_missions,
      (select count(*) from first_step f join people p on p.id = f.user_id where f.at >= w.week and f.at < w.week + interval '1 week') as first_steps_done,
      (select count(distinct a.user_id) from activity a join people p on p.id = a.user_id where a.at >= w.week and a.at < w.week + interval '1 week') as active_people,
      (select count(distinct v.mission_id) from verified v join people p on p.id = v.owner_id where v.at >= w.week and v.at < w.week + interval '1 week') as verified_missions,
      (select count(*) from private.mission_shares s join people p on p.id = s.created_by where s.created_at >= w.week and s.created_at < w.week + interval '1 week') as plans_shared,
      (select count(*) from public.workspace_invitations i where i.status = 'ACCEPTED' and i.accepted_at >= w.week and i.accepted_at < w.week + interval '1 week' and i.invited_by not in (select user_id from excluded)) as invites_accepted,
      -- Of the people who signed up that week, how many did something again
      -- in their second week. Null until that second week is over.
      case when w.week + interval '2 weeks' <= now() then (
        select count(*) from people p
        where p.created_at >= w.week and p.created_at < w.week + interval '1 week'
          and exists (select 1 from activity a where a.user_id = p.id and a.at >= p.created_at + interval '7 days' and a.at < p.created_at + interval '14 days')
      ) end as returned_week_2,
      coalesce((select views from pages x where x.week = w.week and x.path = '/try'), 0) as try_views,
      coalesce((select views from pages x where x.week = w.week and x.path = '/try/goal'), 0) as goal_plans_shown,
      coalesce((select views from pages x where x.week = w.week and x.path = '/try/pasted'), 0) as pasted_plans_shown,
      coalesce((select views from pages x where x.week = w.week and x.path = '/auth/sign-up'), 0) as sign_up_views
    from weeks w
  )
  select jsonb_build_object(
    'weeks', coalesce((select jsonb_agg(to_jsonb(r) order by r.week desc) from rows r), '[]'::jsonb),
    'people', (select count(*) from people),
    'paying', (
      select count(*) from private.billing_subscriptions b
      where b.livemode and b.status in ('active', 'trialing')
        and b.user_id not in (select user_id from excluded)
    ),
    'excluded', (select count(*) from excluded)
  )
  into result;

  return result;
end;
$function$;

revoke all on function public.get_activation_metrics() from public, anon;
grant execute on function public.get_activation_metrics() to authenticated;
