-- ریاضی‌یار نهم — طرح پایگاه داده‌ی اختیاری (Supabase / Postgres + RLS)
--
-- اجرا:
--   ۱) در Supabase Dashboard: SQL Editor → New query → این فایل را Paste → Run
--   ۲) یا با Supabase CLI پس از تنظیم supabase/config.toml: npx supabase db push
--
-- این فایل فقط وقتی معنا دارد که متغیرهای زیر در محیط بیلد تنظیم شده باشند:
--   VITE_SUPABASE_URL=https://<project>.supabase.co
--   VITE_SUPABASE_ANON_KEY=<anon-key>
-- بدون آن‌ها سایت کاملاً با داده‌های محلی کار می‌کند و هیچ درخواستی به سرور
-- ارسال نمی‌شود. کلید anon کلید عمومی است؛ دسترسی همه‌ی داده‌ها باید با
-- سیاست‌های ردیفی (RLS) کنترل شود. کلید service_role هرگز در کد فرانت‌اند
-- قرار نمی‌گیرد.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- پروفایل و نقش
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  display_name text,
  role text not null default 'student'
    check (role in ('student', 'teacher', 'parent', 'admin')),
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_username_key
  on public.profiles (lower(username))
  where username is not null;

-- هنگام ثبت‌نام، ردیف پروفایل با نقش «دانش‌آموز» ساخته می‌شود.
-- تغییر نقش (به معلم/مدیر) بعداً توسط مدیر انجام می‌شود.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.current_role()
returns text
language sql
stable
security definer
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), '');
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$ select public.current_role() = 'admin' $$;

-- ---------------------------------------------------------------------------
-- کلاس‌ها و ثبت‌نام دانش‌آموزان
-- ---------------------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  grade text,
  term text,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

-- ---------------------------------------------------------------------------
-- تکلیف، اطلاعیه و تیم‌ها
-- ---------------------------------------------------------------------------
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  instructions text not null default '',
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes (id) on delete cascade,
  name text not null,
  goal text not null default '',
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

-- ---------------------------------------------------------------------------
-- پیشرفت و آزمون‌ها
-- ---------------------------------------------------------------------------
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null,
  chapter_id text,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  source text not null default 'quiz',
  created_at timestamptz not null default now()
);

create index if not exists attempts_user_time_idx
  on public.attempts (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- پیوند والد و فرزند (فقط پس از تأیید)
-- ---------------------------------------------------------------------------
create table if not exists public.guardianships (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  unique (parent_id, student_id)
);

-- ---------------------------------------------------------------------------
-- کنترل دسترسی (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.enrollments enable row level security;
alter table public.assignments enable row level security;
alter table public.announcements enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.attempts enable row level security;
alter table public.guardianships enable row level security;

-- پروفایل: خودِ کاربر، معلم برای دانش‌آموزان کلاسش، مدیر برای همه.
create policy profiles_self_select on public.profiles
  for select using (id = auth.uid());

create policy profiles_teacher_select on public.profiles
  for select using (
    public.is_admin()
    or exists (
      select 1
      from public.enrollments e
      join public.classes c on c.id = e.class_id
      where e.student_id = profiles.id and c.teacher_id = auth.uid()
    )
  );

create policy profiles_self_update on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and public.current_role() <> 'admin');

create policy profiles_admin_update on public.profiles
  for update using (public.is_admin())
  with check (public.is_admin());

-- کلاس‌ها: معلم کلاس‌های خودش، دانش‌آموز کلاس خودش، مدیر همه.
create policy classes_select on public.classes
  for select using (
    public.is_admin()
    or teacher_id = auth.uid()
    or exists (select 1 from public.enrollments where class_id = classes.id and student_id = auth.uid())
  );

create policy classes_teacher_write on public.classes
  for all using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

create policy classes_admin_write on public.classes
  for all using (public.is_admin())
  with check (public.is_admin());

-- ثبت‌نام دانش‌آموز در کلاس فقط با اجازه‌ی معلم آن کلاس.
create policy enrollments_select on public.enrollments
  for select using (
    public.is_admin()
    or student_id = auth.uid()
    or exists (select 1 from public.classes where id = enrollments.class_id and teacher_id = auth.uid())
  );

create policy enrollments_teacher_insert on public.enrollments
  for insert with check (
    public.is_admin()
    or exists (select 1 from public.classes where id = enrollments.class_id and teacher_id = auth.uid())
  );

create policy enrollments_teacher_delete on public.enrollments
  for delete using (
    public.is_admin()
    or exists (select 1 from public.classes where id = enrollments.class_id and teacher_id = auth.uid())
  );

-- تکلیف و اطلاعیه: معلم کلاس مالک است؛ دانش‌آموز خواندنی‌اند.
create policy assignments_select on public.assignments
  for select using (
    public.is_admin()
    or exists (select 1 from public.classes where id = assignments.class_id and teacher_id = auth.uid())
    or exists (select 1 from public.enrollments where class_id = assignments.class_id and student_id = auth.uid())
  );

create policy assignments_teacher_write on public.assignments
  for all using (
    public.is_admin()
    or exists (select 1 from public.classes where id = assignments.class_id and teacher_id = auth.uid())
  ) with check (
    public.is_admin()
    or exists (select 1 from public.classes where id = assignments.class_id and teacher_id = auth.uid())
  );

create policy announcements_select on public.announcements
  for select using (
    public.is_admin()
    or exists (select 1 from public.classes where id = announcements.class_id and teacher_id = auth.uid())
    or exists (select 1 from public.enrollments where class_id = announcements.class_id and student_id = auth.uid())
  );

create policy announcements_teacher_write on public.announcements
  for all using (
    public.is_admin()
    or exists (select 1 from public.classes where id = announcements.class_id and teacher_id = auth.uid())
  ) with check (
    public.is_admin()
    or exists (select 1 from public.classes where id = announcements.class_id and teacher_id = auth.uid())
  );

-- تیم‌ها: ساخت تیم توسط دانش‌آموزان کلاس، ویرایش/حذف توسط سازنده.
create policy teams_select on public.teams
  for select using (
    public.is_admin()
    or created_by = auth.uid()
    or exists (
      select 1 from public.enrollments
      where class_id = teams.class_id and student_id = auth.uid()
    )
  );

create policy teams_insert on public.teams
  for insert with check (
    public.is_admin()
    or (class_id is not null and exists (
      select 1 from public.enrollments
      where class_id = teams.class_id and student_id = auth.uid()
    ))
  );

create policy teams_update_delete on public.teams
  for update using (public.is_admin() or created_by = auth.uid())
  with check (public.is_admin() or created_by = auth.uid());

create policy teams_delete on public.teams
  for delete using (public.is_admin() or created_by = auth.uid());

create policy team_members_select on public.team_members
  for select using (
    public.is_admin()
    or user_id = auth.uid()
    or exists (select 1 from public.teams where id = team_members.team_id and created_by = auth.uid())
  );

create policy team_members_insert on public.team_members
  for insert with check (
    public.is_admin()
    or user_id = auth.uid()
    or exists (select 1 from public.teams where id = team_members.team_id and created_by = auth.uid())
  );

create policy team_members_delete on public.team_members
  for delete using (
    public.is_admin()
    or user_id = auth.uid()
    or exists (select 1 from public.teams where id = team_members.team_id and created_by = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- آزمون‌ها
-- ---------------------------------------------------------------------------
create policy attempts_self_select on public.attempts
  for select using (user_id = auth.uid() or public.is_admin());

create policy attempts_teacher_select on public.attempts
  for select using (
    exists (
      select 1
      from public.enrollments e
      join public.classes c on c.id = e.class_id
      where e.student_id = attempts.user_id and c.teacher_id = auth.uid()
    )
  );

create policy attempts_parent_select on public.attempts
  for select using (
    exists (
      select 1
      from public.guardianships g
      where g.student_id = attempts.user_id
        and g.parent_id = auth.uid()
        and g.status = 'approved'
    )
  );

create policy attempts_insert_self on public.attempts
  for insert with check (user_id = auth.uid());

create policy attempts_update_self on public.attempts
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy attempts_delete_self on public.attempts
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- پیوند والد و فرزند
-- ---------------------------------------------------------------------------
create policy guardianships_select on public.guardianships
  for select using (
    public.is_admin() or parent_id = auth.uid() or student_id = auth.uid()
  );

create policy guardianships_insert on public.guardianships
  for insert with check (
    parent_id = auth.uid() and student_id <> auth.uid()
  );

create policy guardianships_update on public.guardianships
  for update using (public.is_admin() or parent_id = auth.uid())
  with check (public.is_admin() or parent_id = auth.uid());

create policy guardianships_delete on public.guardianships
  for delete using (public.is_admin() or parent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- تابع‌های پرسش‌وپاسخ (فقط برای نقش‌های مجاز)
-- ---------------------------------------------------------------------------

-- جدول رتبه‌بندی کلاس؛ فقط معلم همان کلاس می‌تواند صدایش کند.
create or replace function public.class_leaderboard(p_class_id uuid, p_limit int default 10)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not exists (
    select 1 from public.classes where id = p_class_id and teacher_id = auth.uid()
  ) then
    raise exception 'دسترسی به این کلاس مجاز نیست' using errcode = '42501';
  end if;

  select jsonb_agg(row_to_json(t) order by t.accuracy desc, t.correct desc)
  into result
  from (
    select
      p.display_name as name,
      coalesce(s.attempts_n, 0) as attempts,
      coalesce(s.correct, 0) as correct,
      coalesce(s.total, 0) as total,
      case
        when coalesce(s.total, 0) = 0 then 0
        else round(s.correct * 100.0 / s.total)
      end as accuracy
    from public.profiles p
    left join (
      select
        e.class_id,
        e.student_id,
        count(*) as attempts_n,
        sum(a.score) as correct,
        sum(a.total) as total
      from public.enrollments e
      join public.attempts a on a.user_id = e.student_id
      group by e.class_id, e.student_id
    ) s on s.student_id = p.id and s.class_id = p_class_id
    where exists (
      select 1 from public.enrollments e2
      where e2.class_id = p_class_id and e2.student_id = p.id
    )
  ) t;

  return coalesce(result, '[]'::jsonb);
end;
$$;

-- خلاصه‌ی پیشرفت یک دانش‌آموز برای والدِ تأییدشده‌ی او.
create or replace function public.student_progress(p_student_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not exists (
    select 1 from public.guardianships
    where student_id = p_student_id
      and parent_id = auth.uid()
      and status = 'approved'
  ) then
    raise exception 'دسترسی به پیشرفت این دانش‌آموز مجاز نیست' using errcode = '42501';
  end if;

  select jsonb_agg(row_to_json(t) order by t.chapter_id)
  into result
  from (
    select
      a.chapter_id,
      count(*) as attempts_n,
      sum(a.score) as correct,
      sum(a.total) as total,
      case
        when sum(a.total) = 0 then 0
        else round(sum(a.score) * 100.0 / sum(a.total))
      end as accuracy
    from public.attempts a
    where a.user_id = p_student_id
      and a.chapter_id is not null
    group by a.chapter_id
  ) t;

  return coalesce(result, '[]'::jsonb);
end;
$$;
