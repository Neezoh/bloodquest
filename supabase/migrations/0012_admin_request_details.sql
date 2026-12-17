-- Organiser requests on the admin page now open into a full application view.
-- Adds the applicant's name, whether their email is confirmed, and the decision date to admin_overview().
-- Run after 0001-0011 in the Supabase SQL Editor (run it in a fresh query tab, with nothing highlighted).

create or replace function public.admin_overview()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
  result json;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  select json_build_object(
    'visits', json_build_object(
      'total', (select count(*) from public.page_visits),
      'today', (select count(*) from public.page_visits where day = today),
      'unique_total', (select count(distinct visitor) from public.page_visits),
      'unique_today', (select count(distinct visitor) from public.page_visits where day = today),
      'unique_7d', (select count(distinct visitor) from public.page_visits where day > today - 7),
      'daily', (
        select coalesce(json_agg(json_build_object('day', g.d::text, 'views', coalesce(v.views, 0), 'visitors', coalesce(v.visitors, 0)) order by g.d), '[]'::json)
        from generate_series(today - 13, today, interval '1 day') as g(d)
        left join (
          select day, count(*) as views, count(distinct visitor) as visitors from public.page_visits group by day
        ) v on v.day = g.d::date
      )
    ),
    'signups', public.signup_spots()::jsonb || jsonb_build_object('confirmed', (select count(*) from auth.users where email_confirmed_at is not null)),
    'requests', (
      select coalesce(json_agg(r), '[]'::json) from (
        select q.id, u.email, coalesce(nullif(btrim(p.nickname), ''), null) as nickname,
               (u.email_confirmed_at is not null) as email_confirmed,
               q.organisation_name, q.organisation_kind, q.status, q.created_at, q.decided_at
        from public.organiser_requests q
        join auth.users u on u.id = q.profile_id
        left join public.profiles p on p.id = q.profile_id
        order by (q.status = 'pending') desc, q.created_at desc limit 50
      ) r
    ),
    'announcement', public.latest_announcement()
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;

notify pgrst, 'reload schema';
select 'application details ok' as result;
