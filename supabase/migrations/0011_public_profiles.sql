-- Profile pictures on comments and a page to visit other players. Run after 0001-0010 in the SQL Editor.
-- What other signed-in players can see: player name, hero (their profile picture) and its gear, level,
-- number of donations. Never: email, blood type, points, purchases or anything else.
-- Each player can switch their profile to private (Hero page): then they show as a default avatar, unlinked.

alter table public.profiles add column if not exists public_profile boolean not null default true;
grant update (public_profile) on table public.profiles to authenticated;

-- Reads a JSON string safely: bad data in someone's saved state returns null instead of breaking the page.
create or replace function public.safe_jsonb(p text)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
begin
  return p::jsonb;
exception when others then
  return null;
end;
$$;

-- Comments now also carry the commenter's profile id (if public) and hero id.
create or replace function public.announcement_comments(p_announcement_id uuid)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(c order by c.created_at), '[]'::json) from (
    select k.id,
           coalesce(nullif(btrim(p.nickname), ''), 'Hero') as nickname,
           k.message,
           k.created_at,
           (k.profile_id = auth.uid()) as mine,
           case when p.public_profile or k.profile_id = auth.uid() then k.profile_id end as profile_id,
           case when p.public_profile or k.profile_id = auth.uid()
                then coalesce(public.safe_jsonb(s.state ->> 'bq.hero.v1') ->> 'heroId', 'rookie')
                else 'rookie' end as hero_id
    from public.announcement_comments k
    join public.profiles p on p.id = k.profile_id
    left join public.donor_state s on s.profile_id = k.profile_id
    where k.announcement_id = p_announcement_id and not k.hidden
    order by k.created_at
    limit 100
  ) c;
$$;

-- One player's public card (signed-in members only). Returns null if the profile is private or missing.
create or replace function public.public_profile(p_profile_id uuid)
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p public.profiles%rowtype;
  hero jsonb;
  n integer;
begin
  if auth.uid() is null then raise exception 'sign_in_required'; end if;
  select * into p from public.profiles where id = p_profile_id;
  if not found then return null; end if;
  if not p.public_profile and p.id <> auth.uid() then return null; end if;
  select public.safe_jsonb(s.state ->> 'bq.hero.v1') into hero from public.donor_state s where s.profile_id = p.id;
  select count(*) into n from public.registrations r where r.profile_id = p.id and r.attended;
  return json_build_object(
    'id', p.id,
    'nickname', coalesce(nullif(btrim(p.nickname), ''), 'Hero'),
    'hero_id', coalesce(hero ->> 'heroId', 'rookie'),
    'equipped', case when jsonb_typeof(hero -> 'equipped') = 'object' then hero -> 'equipped' else '{}'::jsonb end,
    'donations', n,
    'is_public', p.public_profile
  );
end;
$$;

revoke all on function public.announcement_comments(uuid) from public, anon;
revoke all on function public.public_profile(uuid) from public, anon;
revoke all on function public.safe_jsonb(text) from public, anon;
grant execute on function public.announcement_comments(uuid) to authenticated;
grant execute on function public.public_profile(uuid) to authenticated;

notify pgrst, 'reload schema';
select 'profiles ok' as result;
