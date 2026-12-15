-- Admin accounts do not use up early-access spots. Run after 0001-0009 in the Supabase SQL Editor.
-- A spot is used when someone signs up. Once an account is added to public.admins it stops counting,
-- so the spot is freed. (Until then it counts, because the account has to exist before it can be an admin.)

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
      'taken', (select count(*) from public.profiles p
                where p.signup_role = 'donor' and not exists (select 1 from public.admins a where a.profile_id = p.id))),
    'organiser', json_build_object(
      'capacity', coalesce((select capacity from public.signup_limits where role = 'organiser'), 0),
      'taken', (select count(*) from public.profiles p
                where p.signup_role = 'organiser' and not exists (select 1 from public.admins a where a.profile_id = p.id)))
  );
$$;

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
  select count(*) into taken from public.profiles p
    where p.signup_role = as_role and not exists (select 1 from public.admins a where a.profile_id = p.id);
  if cap is not null and taken >= cap then
    raise exception 'signup_full_%', as_role using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.signup_spots() from public;
grant execute on function public.signup_spots() to anon, authenticated;
revoke all on function public.enforce_signup_limit() from public, anon, authenticated;

notify pgrst, 'reload schema';
select public.signup_spots() as spots;
