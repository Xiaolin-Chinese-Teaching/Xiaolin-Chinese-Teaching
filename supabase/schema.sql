-- Xiaolin Chinese Teaching: Supabase schema
-- Run in Supabase SQL Editor. This schema deliberately defaults every signup to student.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student','teacher','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_platform_admin(check_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.profiles p where p.id = check_user_id and p.role = 'admin'); $$;

create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_platform_admin(auth.uid()) then
    raise exception 'Only a platform administrator can change account roles';
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger before update on public.profiles
for each row execute function public.protect_profile_role();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, role)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('monthly','yearly','comp')),
  status text not null default 'pending' check (status in ('pending','active','cancelled','expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  provider text,
  provider_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_user_status_idx on public.subscriptions(user_id,status);

create or replace function public.has_premium_access(check_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public
as $$
  select (check_user_id = auth.uid() or (auth.uid() is not null and public.is_platform_admin(auth.uid())))
  and (exists(select 1 from public.profiles p where p.id=check_user_id and p.role in ('admin','teacher'))
  or exists(
    select 1 from public.subscriptions s
    where s.user_id=check_user_id and s.status='active'
      and (s.current_period_end is null or s.current_period_end > now())
  ));
$$;

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  access_level text not null default 'free' check (access_level in ('free','premium')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.student_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default false,
  score numeric(5,2),
  updated_at timestamptz not null default now(),
  unique(user_id, lesson_id)
);
create index if not exists student_progress_user_idx on public.student_progress(user_id);

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.courses enable row level security;
alter table public.student_progress enable row level security;

drop policy if exists "Profiles visible to owner and admins" on public.profiles;
create policy "Profiles visible to owner and admins" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_platform_admin(auth.uid()));
drop policy if exists "Users update own basic profile" on public.profiles;
create policy "Users update own basic profile" on public.profiles
for update to authenticated using (id = auth.uid() or public.is_platform_admin(auth.uid()))
with check (id = auth.uid() or public.is_platform_admin(auth.uid()));

drop policy if exists "Users read own subscriptions admins read all" on public.subscriptions;
create policy "Users read own subscriptions admins read all" on public.subscriptions
for select to authenticated using (user_id = auth.uid() or public.is_platform_admin(auth.uid()));
drop policy if exists "Admins manage subscriptions" on public.subscriptions;
create policy "Admins manage subscriptions" on public.subscriptions
for all to authenticated using (public.is_platform_admin(auth.uid()))
with check (public.is_platform_admin(auth.uid()));

drop policy if exists "Published courses are visible" on public.courses;
create policy "Published courses are visible" on public.courses
for select to anon, authenticated using (published = true and (access_level = 'free' or public.has_premium_access(auth.uid())));
drop policy if exists "Admins manage courses" on public.courses;
create policy "Admins manage courses" on public.courses
for all to authenticated using (public.is_platform_admin(auth.uid()))
with check (public.is_platform_admin(auth.uid()));

drop policy if exists "Students read own progress" on public.student_progress;
create policy "Students read own progress" on public.student_progress
for select to authenticated using (user_id = auth.uid() or public.is_platform_admin(auth.uid()));
drop policy if exists "Students write own progress" on public.student_progress;
create policy "Students write own progress" on public.student_progress
for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Students update own progress" on public.student_progress;
create policy "Students update own progress" on public.student_progress
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Admins manage progress" on public.student_progress;
create policy "Admins manage progress" on public.student_progress
for all to authenticated using (public.is_platform_admin(auth.uid()))
with check (public.is_platform_admin(auth.uid()));

grant usage on schema public to anon, authenticated;
grant select on public.courses to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.student_progress to authenticated;
grant select on public.subscriptions to authenticated;
grant execute on function public.has_premium_access(uuid) to anon, authenticated;
grant execute on function public.is_platform_admin(uuid) to authenticated;

-- IMPORTANT: after your first signup, replace the email below with your own
-- account email and run this once to promote yourself to the first administrator.
-- update public.profiles p set role='admin'
-- from auth.users u where p.id=u.id and u.email='YOUR-ADMIN-EMAIL';
