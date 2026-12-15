-- Comments on Doc's announcement. Signed-in members can comment and delete their own comments;
-- admins can hide any comment. Run after 0001-0008 in the Supabase SQL Editor.
-- Only the player name is shown with a comment (never the email). Limits: 200 characters,
-- one comment per 10 seconds, at most 5 per person per announcement.

create table if not exists public.announcement_comments (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 200),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists announcement_comments_idx on public.announcement_comments (announcement_id, created_at);
alter table public.announcement_comments enable row level security;
revoke all on table public.announcement_comments from anon, authenticated;

-- The announcement lookup now also returns its id, so the page knows which one comments belong to.
create or replace function public.latest_announcement()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select row_to_json(a) from (
    select id, message, created_at from public.announcements where active order by created_at desc limit 1
  ) a;
$$;

-- Visible comments for an announcement (signed-in members only).
create or replace function public.announcement_comments(p_announcement_id uuid)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(json_agg(c order by c.created_at), '[]'::json) from (
    select k.id, coalesce(nullif(btrim(p.nickname), ''), 'Hero') as nickname, k.message, k.created_at,
           (k.profile_id = auth.uid()) as mine
    from public.announcement_comments k
    join public.profiles p on p.id = k.profile_id
    where k.announcement_id = p_announcement_id and not k.hidden
    order by k.created_at
    limit 100
  ) c;
$$;

create or replace function public.add_announcement_comment(p_announcement_id uuid, p_message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare msg text := btrim(coalesce(p_message, ''));
begin
  if auth.uid() is null then raise exception 'sign_in_required'; end if;
  if char_length(msg) not between 1 and 200 then raise exception 'comment_length'; end if;
  if not exists (select 1 from public.announcements where id = p_announcement_id and active) then
    raise exception 'announcement_closed';
  end if;
  if exists (select 1 from public.announcement_comments where profile_id = auth.uid() and created_at > now() - interval '10 seconds') then
    raise exception 'too_fast';
  end if;
  if (select count(*) from public.announcement_comments where profile_id = auth.uid() and announcement_id = p_announcement_id) >= 5 then
    raise exception 'comment_limit';
  end if;
  insert into public.announcement_comments (announcement_id, profile_id, message) values (p_announcement_id, auth.uid(), msg);
end;
$$;

create or replace function public.delete_my_announcement_comment(p_comment_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$ delete from public.announcement_comments where id = p_comment_id and profile_id = auth.uid(); $$;

-- Admins: every comment on the current announcement (including hidden), and hide / show one.
create or replace function public.admin_announcement_comments()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare result json;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  select coalesce(json_agg(c order by c.created_at), '[]'::json) into result from (
    select k.id, coalesce(nullif(btrim(p.nickname), ''), 'Hero') as nickname, u.email, k.message, k.hidden, k.created_at
    from public.announcement_comments k
    join public.profiles p on p.id = k.profile_id
    join auth.users u on u.id = k.profile_id
    where k.announcement_id = (select id from public.announcements where active order by created_at desc limit 1)
    order by k.created_at
    limit 200
  ) c;
  return result;
end;
$$;

create or replace function public.admin_set_comment_hidden(p_comment_id uuid, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  update public.announcement_comments set hidden = p_hidden where id = p_comment_id;
end;
$$;

revoke all on function public.announcement_comments(uuid) from public, anon;
revoke all on function public.add_announcement_comment(uuid, text) from public, anon;
revoke all on function public.delete_my_announcement_comment(uuid) from public, anon;
revoke all on function public.admin_announcement_comments() from public, anon;
revoke all on function public.admin_set_comment_hidden(uuid, boolean) from public, anon;
grant execute on function public.announcement_comments(uuid) to authenticated;
grant execute on function public.add_announcement_comment(uuid, text) to authenticated;
grant execute on function public.delete_my_announcement_comment(uuid) to authenticated;
grant execute on function public.admin_announcement_comments() to authenticated;
grant execute on function public.admin_set_comment_hidden(uuid, boolean) to authenticated;

notify pgrst, 'reload schema';
select 'comments ok' as result;
