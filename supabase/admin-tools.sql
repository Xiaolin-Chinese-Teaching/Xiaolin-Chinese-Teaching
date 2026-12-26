-- Xiaolin Chinese Teaching: secure admin dashboard functions
-- Run this file in Supabase SQL Editor after the base schema has been installed.
-- These functions expose only the data needed by authenticated platform admins.

create or replace function public.admin_list_students()
returns table (
  user_id uuid,
  email text,
  full_name text,
  role text,
  created_at timestamptz,
  completed_lessons bigint,
  plan text,
  status text,
  current_period_end timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_platform_admin(auth.uid()) then
    raise exception 'Administrator access required';
  end if;

  return query
  select p.id, u.email::text, p.full_name, p.role, p.created_at,
         coalesce(lp.completed_lessons, 0)::bigint,
         ls.plan, ls.status, ls.current_period_end
  from public.profiles p
  join auth.users u on u.id = p.id
  left join lateral (
    select count(*) filter (where sp.completed)::bigint as completed_lessons
    from public.student_progress sp where sp.user_id = p.id
  ) lp on true
  left join lateral (
    select s.plan, s.status, s.current_period_end
    from public.subscriptions s where s.user_id = p.id
    order by s.created_at desc limit 1
  ) ls on true
  order by p.created_at desc;
end;
$$;

create or replace function public.admin_list_progress()
returns table (
  user_id uuid,
  email text,
  full_name text,
  lesson_id text,
  completed boolean,
  score numeric,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_platform_admin(auth.uid()) then
    raise exception 'Administrator access required';
  end if;

  return query
  select sp.user_id, u.email::text, p.full_name, sp.lesson_id,
         sp.completed, sp.score, sp.updated_at
  from public.student_progress sp
  join auth.users u on u.id = sp.user_id
  left join public.profiles p on p.id = sp.user_id
  order by sp.updated_at desc
  limit 500;
end;
$$;

create or replace function public.admin_set_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_platform_admin(auth.uid()) then
    raise exception 'Administrator access required';
  end if;
  if new_role not in ('student','teacher','admin') then
    raise exception 'Invalid role';
  end if;
  update public.profiles set role = new_role where id = target_user_id;
  if not found then raise exception 'Student account not found'; end if;
end;
$$;

create or replace function public.admin_set_membership(
  target_user_id uuid,
  new_plan text,
  new_status text,
  period_end timestamptz default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  latest_id uuid;
begin
  if not public.is_platform_admin(auth.uid()) then
    raise exception 'Administrator access required';
  end if;
  if new_plan not in ('monthly','yearly','comp') then
    raise exception 'Invalid membership plan';
  end if;
  if new_status not in ('pending','active','cancelled','expired') then
    raise exception 'Invalid membership status';
  end if;
  if not exists(select 1 from public.profiles where id = target_user_id) then
    raise exception 'Student account not found';
  end if;

  select id into latest_id from public.subscriptions
  where user_id = target_user_id order by created_at desc limit 1;

  if latest_id is null then
    insert into public.subscriptions(user_id, plan, status, current_period_start, current_period_end)
    values(target_user_id, new_plan, new_status,
      case when new_status = 'active' then now() else null end, period_end);
  else
    update public.subscriptions
    set plan = new_plan, status = new_status,
        current_period_start = case when new_status = 'active' then coalesce(current_period_start, now()) else current_period_start end,
        current_period_end = period_end, updated_at = now()
    where id = latest_id;
  end if;
end;
$$;

grant execute on function public.admin_list_students() to authenticated;
grant execute on function public.admin_list_progress() to authenticated;
grant execute on function public.admin_set_user_role(uuid,text) to authenticated;
grant execute on function public.admin_set_membership(uuid,text,text,timestamptz) to authenticated;

-- Course editor permissions: row-level security still restricts writes to admins.
grant insert, update, delete on public.courses to authenticated;


-- Public course catalogue: expose published course metadata only.
-- Premium lesson content is not stored in this catalogue table.
create or replace function public.list_published_courses()
returns table (
  id uuid,
  slug text,
  title text,
  description text,
  access_level text,
  published boolean,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.slug, c.title, c.description, c.access_level, c.published, c.created_at
  from public.courses c
  where c.published = true
  order by c.created_at desc;
$$;

grant execute on function public.list_published_courses() to anon, authenticated;
