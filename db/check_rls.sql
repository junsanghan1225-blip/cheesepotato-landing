-- 보안 점검(읽기 전용) — 2026-12-18 품질 점검. 아무것도 바꾸지 않는다(select 만).
-- 돌리는 법: Supabase → SQL Editor → 이 파일 전체를 붙여 넣고 Run → 결과 표 전체를 복사해 Claude 에게 붙여 넣기.
-- SQL Editor 는 마지막 결과 하나만 보여 주므로 모든 점검을 한 표(union all)로 모았다.
-- 「판정」 칸: ⚠ = 먼저 볼 것, ok = 괜찮아 보임, i = 참고. 마지막 판단은 Claude 가 결과를 보고 한다.
with
t as (   -- public 의 표마다 RLS 켜짐 · 정책 수
  select c.relname as name, c.relrowsecurity as rls,
         (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as npol,
         has_table_privilege('anon', c.oid, 'select') as anon_sel,
         has_table_privilege('anon', c.oid, 'insert') or has_table_privilege('anon', c.oid, 'update') or has_table_privilege('anon', c.oid, 'delete') as anon_write
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p')
),
p as (   -- 정책 목록(누가 · 무엇을 · 어떤 조건으로)
  select tablename, policyname, cmd, array_to_string(roles, ',') as roles, coalesce(qual, '') as qual, coalesce(with_check, '') as wc
  from pg_policies where schemaname = 'public'
),
f as (   -- security definer 함수(표 규칙을 건너뛰고 도는 함수)와 누가 부를 수 있나
  select p.proname as name, pg_get_function_identity_arguments(p.oid) as args,
         has_function_privilege('anon', p.oid, 'execute') as anon_x,
         has_function_privilege('authenticated', p.oid, 'execute') as auth_x,
         pg_get_functiondef(p.oid) ~* 'auth\.(uid|jwt)\(\)' as checks_caller
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef
)
select * from (
  select 1 as 차례, '표' as 무엇, name as 이름,
         'RLS ' || case when rls then '켜짐' else '꺼짐' end || ' · 정책 ' || npol || '개 · anon 읽기권한 ' || anon_sel || ' · anon 쓰기권한 ' || anon_write as 자세히,
         case when not rls and (anon_sel or anon_write) then '⚠ RLS 꺼짐 — 공개 키로 누구나 읽기/쓰기'
              when not rls then '⚠ RLS 꺼짐'
              when rls and npol = 0 then 'ok(정책 없음 = 서버 함수만 씀)'
              else 'ok' end as 판정
  from t
  union all
  select 2, '정책', tablename || ' · ' || policyname,
         cmd || ' · 대상 ' || roles || ' · 조건 ' || left(qual, 120) || case when wc <> '' then ' · 넣을 때 ' || left(wc, 120) else '' end,
         case when cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL') and (roles like '%anon%' or roles = 'public') and (qual in ('', 'true') and wc in ('', 'true'))
                then '⚠ 누구나 아무 줄이나 쓰기/고치기'
              when cmd in ('UPDATE', 'DELETE', 'ALL') and qual = 'true' then '⚠ 아무 줄이나 고치기/지우기'
              when cmd = 'SELECT' and qual = 'true' then 'i 누구나 다 읽음(공개 자료면 ok)'
              else 'ok' end
  from p
  union all
  select 3, '함수', name || '(' || args || ')',
         'anon 실행 ' || anon_x || ' · 로그인 실행 ' || auth_x || ' · 부른 사람 확인(auth.uid/jwt) ' || checks_caller,
         case when (anon_x or auth_x) and not checks_caller and args ~* 'uid|user'
                then '⚠ 아무나 남의 uid 로 부를 수 있음 — 읽기만 하는 함수(is_pro 등)면 ok'
              when anon_x and not checks_caller then 'i 공개 키로 부를 수 있음'
              else 'ok' end
  from f
  union all
  select 4, '저장소', b.id, '공개 ' || b.public, case when b.public then 'i 공개 버킷(링크 아는 누구나 파일 받음)' else 'ok' end
  from storage.buckets b
  union all   -- 버킷 안 파일의 규칙(2026-12-27 더함 — 처음 판은 이것을 빠뜨렸다)
  select 4, '저장소 규칙', policyname, cmd || ' · 대상 ' || array_to_string(roles, ',') || ' · 조건 ' || coalesce(qual, '') || ' · 넣을 때 ' || coalesce(with_check, ''),
         case when coalesce(qual, '') || coalesce(with_check, '') !~ 'auth\.|is_admin' then '⚠ 본인 확인 없음 — 어느 버킷인지 보기' else 'ok' end
  from pg_policies where schemaname = 'storage' and tablename = 'objects'
  union all
  select 5, '뷰', v.viewname, 'RLS 를 건너뛸 수 있음(security_invoker 꺼진 뷰)',
         case when coalesce((select c.reloptions::text from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = v.viewname), '') ~ 'security_invoker=(true|on)' then 'ok' else '⚠ 뷰가 표 규칙을 건너뜀 — 누가 읽는지 확인' end
  from pg_views v where v.schemaname = 'public'
) x
order by 차례, case when 판정 like '⚠%' then 0 when 판정 like 'i%' then 1 else 2 end, 이름;
