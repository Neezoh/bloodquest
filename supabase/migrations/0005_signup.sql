-- Real sign-up: donors and organisers create their own accounts.
-- Run after 0001-0004 in the Supabase SQL Editor.

-- 1. Every new account gets a profile row (registrations and memberships need it).
--    The nickname comes from the sign-up form; it is optional and trimmed.
-- 2. Organisers sign up with an organisation name and type. That only files a REQUEST:
--    nobody can give themselves organiser access. An admin approves it with
--    public.approve_organiser_request(...) from the SQL Editor.

create table public.organiser_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  organisation_name text not null check (char_length(organisation_name) between 2 and 100),
  organisation_kind text not null check (organisation_kind in ('hospital', 'ngo', 'corporate', 'college')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

alter table public.organiser_requests enable row level security;

-- Applicants may see their own request (to show "waiting for approval"); nobody may write from the app.
create policy "read own organiser request"
  on public.organiser_requests for select
  to authenticated
  using (auth.uid() = profile_id);

revoke all on table public.organiser_requests from anon, authenticated;
grant select on table public.organiser_requests to authenticated;

-- Runs inside Supabase Auth when an account is created.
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
begin
  insert into public.profiles (id, nickname)
  values (new.id, nick)
  on conflict (id) do nothing;

  if meta ->> 'role' = 'organiser'
     and char_length(org_name) >= 2
     and org_kind in ('hospital', 'ngo', 'corporate', 'college') then
    insert into public.organiser_requests (profile_id, organisation_name, organisation_kind)
    values (new.id, org_name, org_kind)
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Admin only (SQL Editor). Approves a request: finds or creates the organisation and adds the member.
create or replace function public.approve_organiser_request(request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  req public.organiser_requests%rowtype;
  org_id uuid;
begin
  select * into req from public.organiser_requests where id = request_id and status = 'pending' for update;
  if not found then
    raise exception 'No pending organiser request with id %', request_id;
  end if;

  select id into org_id from public.organisations where lower(name) = lower(req.organisation_name) limit 1;
  if org_id is null then
    insert into public.organisations (name, kind) values (req.organisation_name, req.organisation_kind)
    returning id into org_id;
  end if;

  insert into public.organisation_members (organisation_id, profile_id)
  values (org_id, req.profile_id)
  on conflict do nothing;

  update public.organiser_requests set status = 'approved', decided_at = now() where id = request_id;
end;
$$;

create or replace function public.reject_organiser_request(request_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.organiser_requests set status = 'rejected', decided_at = now()
  where id = request_id and status = 'pending';
$$;

-- Never callable from the app: only the SQL Editor (postgres role) can approve or reject.
revoke all on function public.approve_organiser_request(uuid) from public, anon, authenticated;
revoke all on function public.reject_organiser_request(uuid) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
