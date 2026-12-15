-- Donor game state saved to the account, so quests, hero choices, shop purchases and First-Quest progress
-- follow a person to any device. Run after 0001-0005 in the Supabase SQL Editor.
-- Each person can read and write only their own row.

create table if not exists public.donor_state (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint donor_state_is_object check (jsonb_typeof(state) = 'object'),
  constraint donor_state_size check (pg_column_size(state) < 100000)
);

alter table public.donor_state enable row level security;

drop policy if exists "own donor state" on public.donor_state;
create policy "own donor state" on public.donor_state
  for all to authenticated
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

revoke all on table public.donor_state from anon, authenticated;
grant select, insert, update on table public.donor_state to authenticated;

notify pgrst, 'reload schema';
select 'donor_state ok' as result;
