-- Step 09 전용 실습 테이블. 프로젝트의 기존 테이블과 분리한다.
create table if not exists public.jnu_lab09 (
  receipt text primary key,
  payload jsonb not null,
  rating integer check (rating between 1 and 5)
);
alter table public.jnu_lab09 enable row level security;
revoke all on public.jnu_lab09 from anon, authenticated;
grant select, insert, update on public.jnu_lab09 to service_role;
