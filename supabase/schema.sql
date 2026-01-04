/**
 * AI Todo Manager - Supabase 데이터베이스 스키마
 * 
 * 실행 방법:
 * 1. Supabase Dashboard > SQL Editor로 이동
 * 2. 이 파일의 전체 내용을 복사하여 붙여넣기
 * 3. "Run" 버튼 클릭하여 실행
 */

-- ============================================================================
-- 1. 확장 프로그램 활성화
-- ============================================================================

-- UUID 생성을 위한 확장 (이미 활성화되어 있을 수 있음)
create extension if not exists "uuid-ossp";

-- ============================================================================
-- 2. public.users 테이블 생성 (사용자 프로필)
-- ============================================================================

-- auth.users와 1:1로 연결되는 사용자 프로필 테이블
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- users 테이블 코멘트
comment on table public.users is '사용자 프로필 정보를 저장하는 테이블 (auth.users와 1:1 연결)';

-- ============================================================================
-- 3. public.todos 테이블 생성 (할 일 관리)
-- ============================================================================

create table if not exists public.todos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text,
  created_date timestamp with time zone default now(),
  due_date timestamp with time zone,
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  category text[] default '{}',
  completed boolean not null default false,
  updated_at timestamp with time zone default now()
);

-- todos 테이블 코멘트
comment on table public.todos is '사용자별 할 일을 관리하는 테이블';
comment on column public.todos.priority is '우선순위: high(높음), medium(중간), low(낮음)';
comment on column public.todos.category is '카테고리 배열: 업무, 개인, 학습, 건강 등';

-- ============================================================================
-- 4. 인덱스 생성 (성능 최적화)
-- ============================================================================

-- todos 테이블: user_id 기준 조회 최적화
create index if not exists idx_todos_user_id on public.todos(user_id);

-- todos 테이블: 완료 여부 기준 필터링 최적화
create index if not exists idx_todos_completed on public.todos(completed);

-- todos 테이블: 마감일 기준 정렬 최적화
create index if not exists idx_todos_due_date on public.todos(due_date);

-- todos 테이블: 우선순위 기준 정렬 최적화
create index if not exists idx_todos_priority on public.todos(priority);

-- todos 테이블: 생성일 기준 정렬 최적화
create index if not exists idx_todos_created_date on public.todos(created_date desc);

-- ============================================================================
-- 5. Row Level Security (RLS) 활성화
-- ============================================================================

-- users 테이블 RLS 활성화
alter table public.users enable row level security;

-- todos 테이블 RLS 활성화
alter table public.todos enable row level security;

-- ============================================================================
-- 6. RLS 정책 생성 - public.users 테이블
-- ============================================================================

-- users: 본인 프로필만 조회 가능
create policy "Users can view own profile"
  on public.users
  for select
  using (auth.uid() = id);

-- users: 본인 프로필만 생성 가능
create policy "Users can create own profile"
  on public.users
  for insert
  with check (auth.uid() = id);

-- users: 본인 프로필만 수정 가능
create policy "Users can update own profile"
  on public.users
  for update
  using (auth.uid() = id);

-- users: 본인 프로필만 삭제 가능
create policy "Users can delete own profile"
  on public.users
  for delete
  using (auth.uid() = id);

-- ============================================================================
-- 7. RLS 정책 생성 - public.todos 테이블
-- ============================================================================

-- todos: 본인의 할 일만 조회 가능
create policy "Users can view own todos"
  on public.todos
  for select
  using (
    exists (
      select 1 from public.users
      where users.id = todos.user_id
      and users.id = auth.uid()
    )
  );

-- todos: 본인의 할 일만 생성 가능
create policy "Users can create own todos"
  on public.todos
  for insert
  with check (
    exists (
      select 1 from public.users
      where users.id = todos.user_id
      and users.id = auth.uid()
    )
  );

-- todos: 본인의 할 일만 수정 가능
create policy "Users can update own todos"
  on public.todos
  for update
  using (
    exists (
      select 1 from public.users
      where users.id = todos.user_id
      and users.id = auth.uid()
    )
  );

-- todos: 본인의 할 일만 삭제 가능
create policy "Users can delete own todos"
  on public.todos
  for delete
  using (
    exists (
      select 1 from public.users
      where users.id = todos.user_id
      and users.id = auth.uid()
    )
  );

-- ============================================================================
-- 8. 트리거 함수 생성 (updated_at 자동 갱신)
-- ============================================================================

-- updated_at 컬럼을 현재 시각으로 자동 갱신하는 함수
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- users 테이블에 updated_at 트리거 적용
create trigger update_users_updated_at
  before update on public.users
  for each row
  execute function update_updated_at_column();

-- todos 테이블에 updated_at 트리거 적용
create trigger update_todos_updated_at
  before update on public.todos
  for each row
  execute function update_updated_at_column();

-- ============================================================================
-- 9. 트리거 함수 생성 (신규 사용자 자동 프로필 생성)
-- ============================================================================

-- auth.users에 새 사용자가 생성되면 자동으로 public.users에 프로필 생성
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  return new;
end;
$$ language plpgsql security definer;

-- auth.users 테이블에 트리거 적용
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================================
-- 10. 샘플 데이터 삽입 (선택사항 - 테스트용)
-- ============================================================================

-- 주의: 실제 운영 환경에서는 아래 샘플 데이터를 삽입하지 마세요!
-- 개발/테스트 환경에서만 사용하세요.

/*
-- 샘플 사용자가 이미 auth.users에 존재한다고 가정
-- (실제로는 Supabase Auth를 통해 회원가입 시 자동 생성됨)

-- 샘플 할 일 데이터
insert into public.todos (user_id, title, description, due_date, priority, category, completed)
values
  (
    auth.uid(), -- 현재 로그인한 사용자
    '프로젝트 기획서 작성',
    '신규 AI 기반 Todo 앱의 기획서를 작성하고 팀원들과 공유',
    now() + interval '3 days',
    'high',
    array['업무', '기획'],
    false
  ),
  (
    auth.uid(),
    'TypeScript 공부',
    '타입스크립트 공식 문서 읽고 실습 프로젝트 진행',
    now() + interval '7 days',
    'medium',
    array['학습', '개발'],
    false
  );
*/

-- ============================================================================
-- 실행 완료!
-- ============================================================================

-- 다음 단계:
-- 1. Supabase Dashboard > Authentication > Settings에서 이메일 인증 활성화
-- 2. 회원가입을 통해 테스트 사용자 생성
-- 3. 애플리케이션에서 데이터 CRUD 테스트

-- 테이블 목록 확인
select table_name, table_type
from information_schema.tables
where table_schema = 'public'
and table_name in ('users', 'todos')
order by table_name;

-- RLS 정책 확인
select schemaname, tablename, policyname, permissive, roles, cmd, qual
from pg_policies
where schemaname = 'public'
and tablename in ('users', 'todos')
order by tablename, policyname;

