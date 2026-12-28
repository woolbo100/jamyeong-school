-- ============================================================================
-- 자명스쿨 독립형 챌린지 시스템 전용 롤백 SQL
-- 주의: 챌린지 신규 4개 테이블 및 헬퍼 함수만 제거하며 기존 시스템은 건드리지 않습니다.
-- ============================================================================

BEGIN;

DROP TABLE IF EXISTS public.challenge_checkins CASCADE;
DROP TABLE IF EXISTS public.challenge_participants CASCADE;
DROP TABLE IF EXISTS public.challenge_daily_missions CASCADE;
DROP TABLE IF EXISTS public.challenges CASCADE;
DROP FUNCTION IF EXISTS public.can_access_challenge(UUID);
DROP FUNCTION IF EXISTS public.protect_challenge_with_records();

COMMIT;
