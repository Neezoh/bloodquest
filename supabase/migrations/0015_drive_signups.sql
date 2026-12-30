  -- Drive sign-ups that organisers can see. Run after 0014_published_drives.sql in the Supabase SQL Editor.
  -- The table has no direct API access: donors and organisers go through the functions below, so the
  -- deadline, slot limit and privacy rules cannot be skipped. Safe to run again.
  create table if not exists public.drive_signups (
    drive_id uuid not null references public.mobile_blood_drives(id) on delete cascade,
    profile_id uuid not null references public.profiles(id) on delete cascade,
    hero_name text not null check (char_length(hero_name) between 1 and 40),
    blood_type text check (blood_type in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    created_at timestamptz not null default now(),
    primary key (drive_id, profile_id)
  );
  alter table public.drive_signups enable row level security;
  revoke all on table public.drive_signups from anon, authenticated;

  -- Donor: sign up for a published drive.
  create or replace function public.join_drive(p_drive_id uuid, p_hero_name text, p_blood_type text default null)
  returns void
  language plpgsql
  security definer
  set search_path = ''
  as $$
  declare
    uid uuid := auth.uid();
    today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
    drive public.mobile_blood_drives%rowtype;
    hero text := btrim(left(btrim(coalesce(p_hero_name, '')), 40));
  begin
    if uid is null then raise exception 'sign_in'; end if;
    if hero = '' then raise exception 'name_required'; end if;
    -- One request at a time per donor, and per drive (the row lock), so limits hold under double taps.
    perform pg_advisory_xact_lock(hashtext('drive_signup' || uid::text));
    select * into drive from public.mobile_blood_drives d
      where d.id = p_drive_id and exists (
        select 1 from public.organisation_members m where m.profile_id = d.created_by and m.role = 'organiser')
      for update;
    if not found then raise exception 'not_found'; end if;
    if exists (select 1 from public.drive_signups where drive_id = p_drive_id and profile_id = uid) then return; end if;
    if today > drive.registration_deadline then raise exception 'closed'; end if;
    if (select count(*) from public.drive_signups where drive_id = p_drive_id) >= drive.slots then raise exception 'full'; end if;
    if exists (
      select 1 from public.drive_signups s join public.mobile_blood_drives d on d.id = s.drive_id
      where s.profile_id = uid and d.drive_date >= today
    ) then raise exception 'one_at_a_time'; end if;

    insert into public.profiles (id) values (uid) on conflict (id) do nothing;
    insert into public.drive_signups (drive_id, profile_id, hero_name, blood_type)
    values (p_drive_id, uid, hero, p_blood_type);
  end;
  $$;

  -- Donor: cancel, up to and including the drive date.
  create or replace function public.leave_drive(p_drive_id uuid)
  returns void
  language sql
  security definer
  set search_path = ''
  as $$
    delete from public.drive_signups s using public.mobile_blood_drives d
    where s.drive_id = p_drive_id and d.id = s.drive_id and s.profile_id = auth.uid()
      and d.drive_date >= (now() at time zone 'Asia/Kuala_Lumpur')::date;
  $$;

  -- Organiser: who signed up for the drives I created.
  create or replace function public.organiser_drive_signups()
  returns table (drive_id uuid, hero_name text, blood_type text, signed_up_at timestamptz)
  language sql
  stable
  security definer
  set search_path = ''
  as $$
    select s.drive_id, s.hero_name, s.blood_type, s.created_at
    from public.drive_signups s
    join public.mobile_blood_drives d on d.id = s.drive_id
    where d.created_by = auth.uid() and exists (
      select 1 from public.organisation_members m where m.profile_id = auth.uid() and m.role = 'organiser')
    order by s.created_at;
  $$;

  -- The donor list now also says how many have signed up, and whether you are one of them.
  drop function if exists public.published_drives();
  create function public.published_drives()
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
    donor_information text,
    registered integer,
    joined boolean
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
      d.description, d.donor_information,
      (select count(*)::int from public.drive_signups s where s.drive_id = d.id),
      exists (select 1 from public.drive_signups s where s.drive_id = d.id and s.profile_id = auth.uid())
    from public.mobile_blood_drives d
    where exists (
      select 1 from public.organisation_members m
      where m.profile_id = d.created_by and m.role = 'organiser'
    )
    order by d.drive_date, d.start_time;
  $$;

  revoke all on function public.join_drive(uuid, text, text) from public, anon;
  revoke all on function public.leave_drive(uuid) from public, anon;
  revoke all on function public.organiser_drive_signups() from public, anon;
  revoke all on function public.published_drives() from public;
  grant execute on function public.join_drive(uuid, text, text) to authenticated;
  grant execute on function public.leave_drive(uuid) to authenticated;
  grant execute on function public.organiser_drive_signups() to authenticated;
  grant execute on function public.published_drives() to anon, authenticated;

  notify pgrst, 'reload schema';
  select 'drive sign-ups ok' as result;
