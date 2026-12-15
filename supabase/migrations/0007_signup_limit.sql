-- Sign-up limit: 50 early-access spots, split 90% donors (45) and 10% organisers (5).
-- Change the numbers in public.signup_limits any time.
-- Enforced in the database, so the page cannot be tricked. Run after 0001-0006 in the Supabase SQL Editor.
-- Note: a spot is taken when someone signs up (before they confirm their email). Delete a fake or unused
-- account under Authentication > Users and its spot is freed.

-- 1. Remember which kind of account each person signed up as.
alter table public.profiles
  add column if not exists signup_role text check (signup_role in ('donor', 'organiser'));

update public.profiles p
set signup_role = case
  when exists (select 1 from public.organiser_requests r where r.profile_id = p.id) then 'organiser'
  else 'donor'
end
where signup_role is null;

-- 2. The limits themselves.
create table if not exists public.signup_limits (
  role text primary key check (role in ('donor', 'organiser')),
  capacity integer not null check (capacity >= 0)
);
insert into public.signup_limits (role, capacity) values ('donor', 45), ('organiser', 5)
on conflict (role) do update set capacity = excluded.capacity;

alter table public.signup_limits enable row level security;
revoke all on table public.signup_limits from anon, authenticated;

-- 3. Anyone (even signed out) may ask how many spots are left. Counts only: no personal data.
create or replace function public.signup_spots()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'donor', json_build_object(
      'capacity', coalesce((select capacity from public.signup_limits where role = 'donor'), 0),
      'taken', (select count(*) from public.profiles where signup_role = 'donor')),
    'organiser', json_build_object(
      'capacity', coalesce((select capacity from public.signup_limits where role = 'organiser'), 0),
      'taken', (select count(*) from public.profiles where signup_role = 'organiser'))
  );
$$;
revoke all on function public.signup_spots() from public;
grant execute on function public.signup_spots() to anon, authenticated;

-- 4. The profile trigger now records the sign-up role.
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
begin
  insert into public.profiles (id, nickname, signup_role)
  values (new.id, nick, as_role)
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

-- 5. Refuse a sign-up when that side is full (runs before the account is created).
create or replace function public.enforce_signup_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  as_role text := case when coalesce(new.raw_user_meta_data ->> 'role', '') = 'organiser' then 'organiser' else 'donor' end;
  cap integer;
  taken integer;
begin
  perform pg_advisory_xact_lock(hashtext('bloodquest_signup_limit')); -- two people at once cannot both take the last spot
  select capacity into cap from public.signup_limits where role = as_role;
  select count(*) into taken from public.profiles where signup_role = as_role;
  if cap is not null and taken >= cap then
    raise exception 'signup_full_%', as_role using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_signup_limit on auth.users;
create trigger enforce_signup_limit
  before insert on auth.users
  for each row execute function public.enforce_signup_limit();

revoke all on function public.enforce_signup_limit() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- 6. Nobody may edit their own sign-up role through the API (that would let them free or take spots).
--    The app only ever changes nickname and blood type, so only those columns stay writable.
revoke insert, update on table public.profiles from authenticated;
grant insert (id, nickname, blood_type), update (nickname, blood_type) on table public.profiles to authenticated;

notify pgrst, 'reload schema';
select public.signup_spots() as spots;
