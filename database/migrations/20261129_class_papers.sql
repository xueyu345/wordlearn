-- Wordlearn class papers: teachers publish a ready-made paper to a whole class,
-- students take it online and their per-question results go back to the teacher.
-- Apply this migration in the WorkBuddy cloud database SQL console before enabling the 班级试卷 UI.
-- Same model as classrooms/homework: tables are locked down, every operation goes through
-- SECURITY DEFINER RPCs that check auth.uid() and the caller's role in the classroom.

create table if not exists public.class_papers (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 40),
  total integer not null check (total between 1 and 120),
  payload jsonb not null,
  due_on date,
  created_at timestamptz not null default now()
);

create index if not exists class_papers_classroom_idx on public.class_papers(classroom_id, created_at desc);

create table if not exists public.paper_submissions (
  paper_id uuid not null references public.class_papers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null default '' check (char_length(nickname) <= 20),
  judged integer not null default 0 check (judged between 0 and 120),
  right integer not null default 0 check (right between 0 and 120),
  wrong integer not null default 0 check (wrong between 0 and 120),
  detail jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  primary key (paper_id, user_id)
);

create index if not exists paper_submissions_paper_idx on public.paper_submissions(paper_id, submitted_at desc);

alter table public.class_papers enable row level security;
alter table public.paper_submissions enable row level security;

revoke all on public.class_papers from anon, authenticated;
revoke all on public.paper_submissions from anon, authenticated;

-- ---------- 老师：发布 / 管理试卷 ----------

create or replace function public.create_class_paper(p_classroom_id uuid, p_title text,
                                                     p_payload jsonb, p_due_on date)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_title text := btrim(coalesce(p_title, ''));
  v_total integer;
begin
  if auth.uid() is null then raise exception '请先登录'; end if;
  if not exists (select 1 from public.classrooms c where c.id = p_classroom_id and c.teacher_id = auth.uid()) then
    raise exception '只有班级老师可以发布试卷';
  end if;
  if char_length(v_title) < 2 or char_length(v_title) > 40 then raise exception '试卷名称需要为 2 至 40 个字符'; end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then raise exception '试卷内容格式不正确'; end if;
  if jsonb_typeof(coalesce(p_payload->'sections', '[]'::jsonb)) <> 'array' then raise exception '试卷内容格式不正确'; end if;
  if char_length(p_payload::text) > 300000 then raise exception '试卷内容过大，请减少题量'; end if;
  if p_due_on is not null and p_due_on < current_date then raise exception '截止日期不能早于今天'; end if;
  if (select count(*) from public.class_papers p where p.classroom_id = p_classroom_id) >= 100 then
    raise exception '这个班级的试卷已达上限，请先删除一些旧试卷';
  end if;

  select coalesce(sum(case when jsonb_typeof(sec.value->'items') = 'array'
                           then jsonb_array_length(sec.value->'items') else 0 end), 0)
    into v_total
    from jsonb_array_elements(coalesce(p_payload->'sections', '[]'::jsonb)) as sec(value);
  if v_total < 1 or v_total > 120 then raise exception '试卷题量需要在 1 到 120 题之间'; end if;

  insert into public.class_papers(classroom_id, title, total, payload, due_on)
  values (p_classroom_id, v_title, v_total, p_payload, p_due_on)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.delete_class_paper(p_paper_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception '请先登录'; end if;
  if not exists (
    select 1 from public.class_papers p join public.classrooms c on c.id = p.classroom_id
    where p.id = p_paper_id and c.teacher_id = auth.uid()
  ) then
    raise exception '只有班级老师可以删除试卷';
  end if;
  delete from public.class_papers where id = p_paper_id;
end;
$$;

-- 老师和班级学生都能调用：老师看到完成人数，学生看到自己的成绩
create or replace function public.list_class_papers(p_classroom_id uuid)
returns table(paper_id uuid, title text, total integer, due_on date, created_at timestamptz,
              submitted_count bigint, student_count bigint,
              my_submitted_at timestamptz, my_judged integer, my_right integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_is_teacher boolean;
begin
  if v_user is null then raise exception '请先登录'; end if;
  v_is_teacher := exists (select 1 from public.classrooms c where c.id = p_classroom_id and c.teacher_id = v_user);
  if not v_is_teacher and not exists (
    select 1 from public.classroom_students s where s.classroom_id = p_classroom_id and s.user_id = v_user
  ) then
    raise exception '你不在这个班级里';
  end if;
  return query
    select p.id, p.title, p.total, p.due_on, p.created_at,
           case when v_is_teacher then (select count(*) from public.paper_submissions ps where ps.paper_id = p.id) else null end,
           case when v_is_teacher then (select count(*) from public.classroom_students s where s.classroom_id = p_classroom_id) else null end,
           mine.submitted_at, mine.judged, mine.right
    from public.class_papers p
    left join public.paper_submissions mine on mine.paper_id = p.id and mine.user_id = v_user
    where p.classroom_id = p_classroom_id
    order by p.created_at desc;
end;
$$;

-- 只有老师或该班学生能取整份试卷（payload 里带答案，学生端判分要用）
create or replace function public.get_class_paper(p_paper_id uuid)
returns table(paper_id uuid, classroom_id uuid, classroom_name text, title text,
              total integer, payload jsonb, due_on date, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_classroom uuid;
begin
  if v_user is null then raise exception '请先登录'; end if;
  select p.classroom_id into v_classroom from public.class_papers p where p.id = p_paper_id;
  if not found then raise exception '试卷不存在'; end if;
  if not exists (select 1 from public.classrooms c where c.id = v_classroom and c.teacher_id = v_user)
     and not exists (select 1 from public.classroom_students s where s.classroom_id = v_classroom and s.user_id = v_user) then
    raise exception '你不在这个班级里';
  end if;
  return query
    select p.id, p.classroom_id, c.name, p.title, p.total, p.payload, p.due_on, p.created_at
    from public.class_papers p join public.classrooms c on c.id = p.classroom_id
    where p.id = p_paper_id;
end;
$$;

create or replace function public.list_paper_submissions(p_paper_id uuid)
returns table(nickname text, judged integer, right integer, wrong integer,
              submitted_at timestamptz, detail jsonb)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_classroom uuid;
begin
  if auth.uid() is null then raise exception '请先登录'; end if;
  select p.classroom_id into v_classroom
  from public.class_papers p join public.classrooms c on c.id = p.classroom_id
  where p.id = p_paper_id and c.teacher_id = auth.uid();
  if not found then raise exception '只有班级老师可以查看交卷情况'; end if;
  return query
    select s.nickname, ps.judged, ps.right, ps.wrong, ps.submitted_at, ps.detail
    from public.classroom_students s
    left join public.paper_submissions ps on ps.paper_id = p_paper_id and ps.user_id = s.user_id
    where s.classroom_id = v_classroom
    order by ps.submitted_at asc nulls last, s.joined_at asc;
end;
$$;

-- ---------- 学生：交卷 / 撤回 ----------

create or replace function public.submit_class_paper(p_paper_id uuid, p_judged integer,
                                                     p_right integer, p_wrong integer, p_detail jsonb)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_nickname text;
  v_at timestamptz := now();
begin
  if v_user is null then raise exception '请先登录'; end if;
  if p_judged is null or p_judged < 0 or p_judged > 120 then raise exception '成绩数据不正确'; end if;
  if p_right is null or p_right < 0 or p_right > p_judged then raise exception '成绩数据不正确'; end if;
  if p_wrong is null or p_wrong < 0 or p_wrong > p_judged then raise exception '成绩数据不正确'; end if;
  if p_detail is not null and jsonb_typeof(p_detail) <> 'array' then raise exception '成绩明细格式不正确'; end if;
  if p_detail is not null and jsonb_array_length(p_detail) > 200 then raise exception '成绩明细过长'; end if;

  select s.nickname into v_nickname
  from public.classroom_students s
  join public.class_papers p on p.classroom_id = s.classroom_id
  where p.id = p_paper_id and s.user_id = v_user;
  if not found then raise exception '这份试卷不属于你所在的班级'; end if;

  insert into public.paper_submissions(paper_id, user_id, nickname, judged, right, wrong, detail, submitted_at)
  values (p_paper_id, v_user, v_nickname, p_judged, p_right, p_wrong, coalesce(p_detail, '[]'::jsonb), v_at)
  on conflict (paper_id, user_id) do update
    set judged = excluded.judged, right = excluded.right, wrong = excluded.wrong,
        detail = excluded.detail, submitted_at = excluded.submitted_at;
  return v_at;
end;
$$;

create or replace function public.withdraw_class_paper(p_paper_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception '请先登录'; end if;
  delete from public.paper_submissions where paper_id = p_paper_id and user_id = auth.uid();
end;
$$;

-- ---------- 权限 ----------

revoke all on function public.create_class_paper(uuid,text,jsonb,date) from public, anon;
revoke all on function public.delete_class_paper(uuid) from public, anon;
revoke all on function public.list_class_papers(uuid) from public, anon;
revoke all on function public.get_class_paper(uuid) from public, anon;
revoke all on function public.list_paper_submissions(uuid) from public, anon;
revoke all on function public.submit_class_paper(uuid,integer,integer,integer,jsonb) from public, anon;
revoke all on function public.withdraw_class_paper(uuid) from public, anon;

grant execute on function public.create_class_paper(uuid,text,jsonb,date) to authenticated;
grant execute on function public.delete_class_paper(uuid) to authenticated;
grant execute on function public.list_class_papers(uuid) to authenticated;
grant execute on function public.get_class_paper(uuid) to authenticated;
grant execute on function public.list_paper_submissions(uuid) to authenticated;
grant execute on function public.submit_class_paper(uuid,integer,integer,integer,jsonb) to authenticated;
grant execute on function public.withdraw_class_paper(uuid) to authenticated;
