-- ============================================================================
-- 자명스쿨 교육 일정 달력 롤백 스크립트 (20261229_rollback_education_schedules.sql)
-- 신규 추가된 education_schedule_links, education_schedules 2개 테이블만 안전 제거
-- ============================================================================

BEGIN;

DROP TABLE IF EXISTS public.education_schedule_links CASCADE;
DROP TABLE IF EXISTS public.education_schedules CASCADE;

COMMIT;
