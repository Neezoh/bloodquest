-- Admin page: visit counter, announcements, organiser approvals and sign-up limits in one place.
-- Run after 0001-0007 in the Supabase SQL Editor. Then make yourself an admin (see the end of this file).
-- Privacy: visits store a random per-browser id and the page path only. No IP address, name or email.

-- 1. Who is an admin.
create table if not exists public.admins (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on table public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select exists (select 1 from public.admins where profile_id = auth.uid()); $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 2. Anonymous visit counter.
create table if not exists public.page_visits (
  id bigint generated always as identity primary key,
  visited_at timestamptz not null default now(),
  day date not null default ((now() at time zone 'Asia/Kuala_Lumpur')::date),
  visitor text not null check (char_length(visitor) between 8 and 64),
  path text not null check (char_length(path) <= 120)
);
create index if not exists page_visits_day_idx on public.page_visits (day);
create index if not exists page_visits_visitor_idx on public.page_visits (visitor, day);
alter table public.page_visits enable row level security;
revoke all on table public.page_visits from anon, authenticated;

create or replace function public.record_visit(p_visitor text, p_path text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_visitor is null or char_length(p_visitor) not between 8 and 64 then return; end if;
  if p_path is null or left(p_path, 1) <> '/' or char_length(p_path) > 120 then return; end if;
  -- ignore a repeat of the same page by the same browser within 5 seconds (reloads, double fires)
  if exists (
    select 1 from public.page_visits
    where visitor = p_visitor and path = p_path and visited_at > now() - interval '5 seconds'
  ) then return; end if;
  insert into public.page_visits (visitor, path) values (p_visitor, p_path);
end;
$$;
revoke all on function public.record_visit(text, text) from public;
grant execute on function public.record_visit(text, text) to anon, authenticated;

-- 3. Announcements shown by Doc on the home page.
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) between 1 and 240),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  active boolean not null default true
);
alter table public.announcements enable row level security;
revoke all on table public.announcements from anon, authenticated;

create or replace function public.latest_announcement()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select row_to_json(a) from (
    select message, created_at from public.announcements where active order by created_at desc limit 1
  ) a;
$$;
revoke all on function public.latest_announcement() from public;
grant execute on function public.latest_announcement() to anon, authenticated;

create or replace function public.post_announcement(p_message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare msg text := btrim(coalesce(p_message, ''));
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if char_length(msg) not between 1 and 240 then raise exception 'Announcement must be 1 to 240 characters'; end if;
  update public.announcements set active = false where active;
  insert into public.announcements (message, created_by) values (msg, auth.uid());
end;
$$;

create or replace function public.clear_announcement()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  update public.announcements set active = false where active;
end;
$$;
revoke all on function public.post_announcement(text) from public, anon;
revoke all on function public.clear_announcement() from public, anon;
grant execute on function public.post_announcement(text) to authenticated;
grant execute on function public.clear_announcement() to authenticated;

-- 4. Everything the admin page shows, in one call (admins only).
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
        select q.id, u.email, q.organisation_name, q.organisation_kind, q.status, q.created_at
        from public.organiser_requests q join auth.users u on u.id = q.profile_id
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

-- 5. Admin actions (each re-checks that the caller is an admin).
create or replace function public.admin_approve_request(request_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  perform public.approve_organiser_request(request_id);
end; $$;

create or replace function public.admin_reject_request(request_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  perform public.reject_organiser_request(request_id);
end; $$;

create or replace function public.admin_set_capacity(p_role text, p_capacity integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_role not in ('donor', 'organiser') or p_capacity < 0 or p_capacity > 100000 then raise exception 'invalid input'; end if;
  update public.signup_limits set capacity = p_capacity where role = p_role;
end; $$;

revoke all on function public.admin_approve_request(uuid) from public, anon;
revoke all on function public.admin_reject_request(uuid) from public, anon;
revoke all on function public.admin_set_capacity(text, integer) from public, anon;
grant execute on function public.admin_approve_request(uuid) to authenticated;
grant execute on function public.admin_reject_request(uuid) to authenticated;
grant execute on function public.admin_set_capacity(text, integer) to authenticated;

notify pgrst, 'reload schema';
select 'admin ok' as result;

-- 6. MAKE YOURSELF AN ADMIN (run this separately, once, with your own sign-up email):
--    insert into public.admins (profile_id)
--    select id from auth.users where email = 'PUT-YOUR-EMAIL-HERE';
