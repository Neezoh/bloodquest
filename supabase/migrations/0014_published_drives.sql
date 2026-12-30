-- Show organisers' mobile blood drives to donors. Run after 0001-0013 in the Supabase SQL Editor.
-- The mobile_blood_drives table stays private to its creator (0002). Donors read drives only through
-- this function, which lists drives made by approved organisers. Any signed-in account can insert a row
-- through the API, so the membership check is what stops a donor account publishing to everyone.
-- Contact details are returned to signed-in users only.
create or replace function public.published_drives()
returns table (
  id uuid,
  title text,
  organiser text,
  drive_date date,
  start_time time,
  end_time time,
  location text,
  address text,
  slots integer,
  registration_deadline date,
  contact_name text,
  contact_email text,
  contact_phone text,
  description text,
  donor_information text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    d.id, d.title, d.organiser, d.drive_date, d.start_time, d.end_time, d.location, d.address, d.slots,
    d.registration_deadline,
    case when auth.uid() is not null then d.contact_name end,
    case when auth.uid() is not null then d.contact_email end,
    case when auth.uid() is not null then d.contact_phone end,
    d.description, d.donor_information
  from public.mobile_blood_drives d
  where exists (
    select 1 from public.organisation_members m
    where m.profile_id = d.created_by and m.role = 'organiser'
  )
  order by d.drive_date, d.start_time;
$$;

revoke all on function public.published_drives() from public;
grant execute on function public.published_drives() to anon, authenticated;

notify pgrst, 'reload schema';
select count(*) as drives_donors_can_see from public.published_drives();
