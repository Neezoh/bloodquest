-- Table privileges for the Supabase API roles. Prototype: use dummy data only.
-- 0001_init.sql defined row level security policies but no grants, so the API
-- answered "permission denied". RLS policies still decide which rows each user sees;
-- these grants only let the roles reach the tables at all.
-- (registrations: update(attended) is granted in 0003_attendance.sql.)

-- Public reference data: readable by everyone, including signed-out visitors.
grant select on public.events, public.organisations, public.badges to anon, authenticated;

-- Donor-owned data: signed-in users only, further limited to their own rows by RLS.
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.registrations to authenticated;
grant select on public.profile_badges to authenticated;
