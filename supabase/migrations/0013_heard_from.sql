-- "Where did you hear about us?": recorded per account, counted on the admin page.
-- Choices: the five BloodQuest channels: tiktok, instagram, facebook, whatsapp, telegram.
-- Run after 0001-0012 in the Supabase SQL Editor (a fresh query tab, with nothing highlighted).

alter table public.profiles
  add column if not exists heard_from text
  check (heard_from in ('tiktok', 'instagram', 'facebook', 'whatsapp', 'telegram'));

-- Players can set (or change) their own answer; they still cannot touch their sign-up role.
grant update (heard_from) on table public.profiles to authenticated;

-- New accounts save the answer given on the sign-up form.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  nick text := nullif(left(btrim(coalesce(meta ->> 'nickname', '')), 40), '');
  org_name text := left(btrim(coalesce(meta ->> 'organisation_name', '')), 100);
  org_kind text := meta ->> 'organisation_kind';
  as_role text := case when meta ->> 'role' = 'organiser' then 'organiser' else 'donor' end;
  heard text := case when meta ->> 'heard_from' in ('tiktok', 'instagram', 'facebook', 'whatsapp', 'telegram')
                     then meta ->> 'heard_from' end;
begin
  insert into public.profiles (id, nickname, signup_role, heard_from)
  values (new.id, nick, as_role, heard)
  on conflict (id) do nothing;

  if as_role = 'organiser'
     and char_length(org_name) >= 2
     and org_kind in ('hospital', 'ngo', 'corporate', 'college') then
    insert into public.organiser_requests (profile_id, organisation_name, organisation_kind)
    values (new.id, org_name, org_kind)
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- The admin overview now also returns how many people chose each source (donors and organisers separately).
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
    'sources', (
      select coalesce(json_agg(s order by s.total desc), '[]'::json) from (
        select coalesce(p.heard_from, 'unanswered') as source,
               count(*) filter (where p.signup_role = 'donor') as donors,
               count(*) filter (where p.signup_role = 'organiser') as organisers,
               count(*) as total
        from public.profiles p
        where p.signup_role is not null -- admin accounts have no sign-up role, so they are not counted
        group by 1
      ) s
    ),
    'announcement', public.latest_announcement()
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;

notify pgrst, 'reload schema';
select 'heard from ok' as result;
