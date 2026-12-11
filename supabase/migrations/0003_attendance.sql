-- Attendance tracking. Prototype: use dummy data only.
-- Builds on 0001_init.sql. Independent of 0002_mobile_blood_drives.sql.

-- 1. Who may record attendance for an organisation's events.
create table public.organisation_members (
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'organiser' check (role in ('organiser', 'volunteer')),
  primary key (organisation_id, profile_id)
);

alter table public.organisation_members enable row level security;

create policy "members read own membership"
  on public.organisation_members for select
  to authenticated
  using (auth.uid() = profile_id);

-- Membership is granted by an admin (SQL editor / service role), never by the client.
revoke all on table public.organisation_members from anon, authenticated;
grant select on table public.organisation_members to authenticated;

-- 2. Check-in audit columns. `attended` stays the source of truth;
--    the constraint keeps the audit columns in step with it.
alter table public.registrations
  add column checked_in_at timestamptz,
  add column checked_in_by uuid references public.profiles(id),
  add constraint registrations_checkin_matches_attended
    check (attended = (checked_in_at is not null));

-- 3. Membership helper used by policies and the summary view.
--    security definer so it can read organisation_members without recursion.
create function public.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organisation_members m
    where m.organisation_id = org and m.profile_id = auth.uid()
  );
$$;

revoke all on function public.is_org_member(uuid) from public, anon;
grant execute on function public.is_org_member(uuid) to authenticated;

-- 4. Registrations: donors manage their own sign-up but can never mark
--    themselves attended (the old "own registrations" policy allowed that).
drop policy "own registrations" on public.registrations;

create policy "donor reads own registrations"
  on public.registrations for select
  to authenticated
  using (auth.uid() = profile_id);

create policy "donor registers self not attended"
  on public.registrations for insert
  to authenticated
  with check (auth.uid() = profile_id and attended = false);

create policy "donor cancels own registration"
  on public.registrations for delete
  to authenticated
  using (auth.uid() = profile_id and attended = false);

create policy "organiser reads event registrations"
  on public.registrations for select
  to authenticated
  using (exists (
    select 1 from public.events e
    where e.id = registrations.event_id and public.is_org_member(e.organisation_id)
  ));

create policy "organiser records attendance"
  on public.registrations for update
  to authenticated
  using (exists (
    select 1 from public.events e
    where e.id = registrations.event_id and public.is_org_member(e.organisation_id)
  ))
  with check (exists (
    select 1 from public.events e
    where e.id = registrations.event_id and public.is_org_member(e.organisation_id)
  ));

-- Only the attended flag is writable by clients; the trigger fills the rest.
revoke update on table public.registrations from anon, authenticated;
grant update (attended) on table public.registrations to authenticated;

create function public.stamp_check_in()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.attended then
    new.checked_in_at := coalesce(old.checked_in_at, now());
    new.checked_in_by := coalesce(old.checked_in_by, auth.uid());
  else
    new.checked_in_at := null;
    new.checked_in_by := null;
  end if;
  return new;
end;
$$;

create trigger registrations_stamp_check_in
  before update of attended on public.registrations
  for each row execute function public.stamp_check_in();

-- 5. Per-event totals for the organiser Attendance screen (counts only, no donor details).
create view public.event_attendance
with (security_invoker = true) as
select
  e.id as event_id,
  e.organisation_id,
  e.title,
  e.location,
  e.starts_at,
  e.slots,
  count(r.id)::int as registered,
  count(r.id) filter (where r.attended)::int as attended
from public.events e
left join public.registrations r on r.event_id = e.id
where public.is_org_member(e.organisation_id)
group by e.id;

revoke all on public.event_attendance from anon;
grant select on public.event_attendance to authenticated;
