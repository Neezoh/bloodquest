-- Initial schema. Prototype: use dummy data only.
create table organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text check (kind in ('hospital','ngo','corporate','college')) not null
);

create table events (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references organisations(id),
  title text not null,
  location text,
  starts_at timestamptz not null,
  slots int not null default 0
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  blood_type text
);

create table registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  attended boolean not null default false,
  unique (event_id, profile_id)
);

create table badges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text
);

create table profile_badges (
  profile_id uuid references profiles(id) on delete cascade,
  badge_id uuid references badges(id) on delete cascade,
  primary key (profile_id, badge_id)
);

-- Donor privacy: users see only their own rows.
alter table profiles enable row level security;
alter table registrations enable row level security;
alter table profile_badges enable row level security;
alter table events enable row level security;
alter table organisations enable row level security;
alter table badges enable row level security;

create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own registrations" on registrations for all using (auth.uid() = profile_id);
create policy "own badges" on profile_badges for select using (auth.uid() = profile_id);
create policy "events readable" on events for select using (true);
create policy "orgs readable" on organisations for select using (true);
create policy "badges readable" on badges for select using (true);
