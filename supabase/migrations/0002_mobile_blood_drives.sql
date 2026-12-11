create table public.mobile_blood_drives (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  organiser text not null,
  drive_date date not null,
  start_time time not null,
  end_time time not null,
  location text not null,
  address text not null,
  slots integer not null check (slots between 1 and 5000),
  registration_deadline date not null,
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  description text,
  donor_information text,
  created_at timestamptz not null default now(),
  constraint mobile_blood_drives_end_after_start check (end_time > start_time),
  constraint mobile_blood_drives_deadline_before_drive check (registration_deadline <= drive_date)
);

create index mobile_blood_drives_owner_date_idx
  on public.mobile_blood_drives (created_by, drive_date);

alter table public.mobile_blood_drives enable row level security;

revoke all on table public.mobile_blood_drives from anon, authenticated;
grant select, insert on table public.mobile_blood_drives to authenticated;

create policy "Organisers read their own mobile drives"
  on public.mobile_blood_drives
  for select
  to authenticated
  using (auth.uid() = created_by);

create policy "Organisers create their own mobile drives"
  on public.mobile_blood_drives
  for insert
  to authenticated
  with check (auth.uid() = created_by);
