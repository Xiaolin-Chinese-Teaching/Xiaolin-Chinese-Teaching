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


-- Existing course catalogue integration: retain the website's playlist and page destinations.
alter table public.courses add column if not exists level text;
alter table public.courses add column if not exists course_type text not null default 'page';
alter table public.courses add column if not exists playlist_id text;
alter table public.courses add column if not exists search_query text;
alter table public.courses add column if not exists video_count integer;
alter table public.courses add column if not exists cover_url text;
alter table public.courses add column if not exists course_url text;

insert into public.courses
(slug,title,description,access_level,published,level,course_type,playlist_id,search_query,video_count,cover_url,course_url)
values
('hsk1','HSK 1 · Beginner','Build your foundation with essential words and simple sentences.','free',true,'BEGINNER','playlist','PL-xEf99u1CLAh9yMdNkYlGiL7cSn8XvcJ',null,44,'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk1'),
('hsk2','HSK 2 · Elementary','Expand everyday vocabulary and communicate in familiar situations.','free',true,'ELEMENTARY','playlist','PL-xEf99u1CLCCLw5msAli-QpVSiSg26pJ',null,38,'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk2'),
('hsk3','HSK 3 · Pre-intermediate','Build longer sentences and strengthen reading and listening skills.','free',true,'PRE-INTERMEDIATE','playlist','PL-xEf99u1CLDb07zt6ec5oWYTJzTJaBc5',null,61,'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk3'),
('hsk4a','HSK 4 上 · Intermediate','Study the first part of HSK 4 vocabulary, grammar and practical communication.','free',true,'INTERMEDIATE · PART 1','playlist','PL-xEf99u1CLBhAwsUphT2_NPqlllbfwQf',null,35,'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk4a'),
('hsk4b','HSK 4 下 · Intermediate','Continue HSK 4 with the second part of the course.','free',true,'INTERMEDIATE · PART 2','playlist','PL-xEf99u1CLDe4v2LaMTXIly3IkSGf7hJ',null,31,'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk4b'),
('hsk5a','HSK 5 上 · Upper intermediate','Develop advanced reading, vocabulary and expression in the first part of HSK 5.','free',true,'UPPER INTERMEDIATE · PART 1','playlist','PL-xEf99u1CLAtQ0c2E3aznv74MUAHynHY',null,73,'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk5a'),
('hsk5b','HSK 5 下 · Upper intermediate','Continue your HSK 5 studies with the second part of the course.','free',true,'UPPER INTERMEDIATE · PART 2','playlist','PL-xEf99u1CLDn66TTalCF-uiWHKl78igD',null,51,'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk5b'),
('hsk6','HSK 6 · Advanced','Challenge yourself with advanced Chinese and exam preparation.','free',true,'ADVANCED','playlist','PL-xEf99u1CLBhzKejzQkvF5UfiT87SW7c',null,13,'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1000&q=85','classroom.html?course=hsk6'),
('hskk','HSKK · Speaking tests','Practise spoken Chinese with elementary, intermediate and advanced mock tests.','free',true,'SPEAKING','search',null,'HSKK mock test',null,null,'classroom.html?course=hskk'),
('listening','HSK Listening & Mock Tests','Find listening practice and mock tests across HSK levels 1–6.','free',true,'EXAM PRACTICE','search',null,'HSK listening mock test',null,null,'classroom.html?course=listening'),
('grammar','Grammar, vocabulary & podcasts','Explore grammar explanations, vocabulary lessons, podcasts and other channel topics.','free',true,'EXTRA PRACTICE','search',null,'Chinese grammar vocabulary podcast',null,null,'classroom.html?course=grammar'),
('hanyu-1','Hanyu 1 · Book 1','Available programme with 15 structured lessons, vocabulary, texts, translations, grammar, writing, culture and exercises.','free',true,'AVAILABLE · 15 LESSONS','page',null,null,15,null,'hanyu-1.html'),
('developing-chinese','Developing Chinese','This programme is being prepared and will be announced when lessons are ready.','free',false,'COMING SOON','page',null,null,null,null,'courses.html?category=developing-chinese'),
('psle-p1','PSLE Chinese · Primary 1','Primary 1 Chinese learning programme is under development.','free',false,'PRIMARY 1 · IN DEVELOPMENT','page',null,null,null,null,'psle.html?level=p1'),
('psle-p2','PSLE Chinese · Primary 2','Primary 2 Chinese learning programme is under development.','free',false,'PRIMARY 2 · IN DEVELOPMENT','page',null,null,null,null,'psle.html?level=p2'),
('psle-p3','PSLE Chinese · Primary 3','Primary 3 Chinese learning programme is under development.','free',false,'PRIMARY 3 · IN DEVELOPMENT','page',null,null,null,null,'psle.html?level=p3'),
('psle-p4','PSLE Chinese · Primary 4','Primary 4 Chinese learning programme is under development.','free',false,'PRIMARY 4 · IN DEVELOPMENT','page',null,null,null,null,'psle.html?level=p4'),
('psle-p5','PSLE Chinese · Primary 5','Primary 5 Chinese learning programme is under development.','free',false,'PRIMARY 5 · IN DEVELOPMENT','page',null,null,null,null,'psle.html?level=p5'),
('psle-p6','PSLE Chinese · Primary 6','Primary 6 practice includes vocabulary and language use, listening, oral, composition, reading comprehension and mock examination activities.','free',true,'PRIMARY 6','page',null,null,null,null,'psle.html?level=p6'),
('hanyu-2','Hanyu 2','Hanyu 2 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-3','Hanyu 3','Hanyu 3 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-4','Hanyu 4','Hanyu 4 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-5','Hanyu 5','Hanyu 5 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-6','Hanyu 6','Hanyu 6 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-7','Hanyu 7','Hanyu 7 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-8','Hanyu 8','Hanyu 8 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-9','Hanyu 9','Hanyu 9 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-10','Hanyu 10','Hanyu 10 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-11','Hanyu 11','Hanyu 11 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html'),
('hanyu-12','Hanyu 12','Hanyu 12 is planned for a future release.','free',false,'COMING SOON','page',null,null,null,null,'hanyu.html')
on conflict (slug) do update set
 title=excluded.title, description=excluded.description, level=excluded.level,
 course_type=excluded.course_type, playlist_id=excluded.playlist_id,
 search_query=excluded.search_query, video_count=excluded.video_count,
 cover_url=excluded.cover_url, course_url=excluded.course_url;

drop function if exists public.list_published_courses();
create function public.list_published_courses()
returns table (
 id uuid, slug text, title text, description text, access_level text,
 published boolean, created_at timestamptz, level text, course_type text,
 playlist_id text, search_query text, video_count integer, cover_url text, course_url text
)
language sql stable security definer set search_path=public
as $$
 select c.id,c.slug,c.title,c.description,c.access_level,c.published,c.created_at,
        c.level,c.course_type,c.playlist_id,c.search_query,c.video_count,c.cover_url,c.course_url
 from public.courses c
 where c.published=true
   and (c.access_level='free' or public.has_premium_access(auth.uid()))
 order by c.created_at asc;
$$;
grant execute on function public.list_published_courses() to anon, authenticated;
