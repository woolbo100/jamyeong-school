-- ============================================================================
-- 자명스쿨 교육 콘텐츠 보드 전용 롤백 SQL
-- 주의: 신규 교육 콘텐츠 보드 3개 테이블과 헬퍼 함수만 제거하며,
--       기존 LMS, 자료실, 결제, 회원, 교육 일정 달력 테이블은 건드리지 않습니다.
-- ============================================================================

BEGIN;

DROP TABLE IF EXISTS public.content_board_cards CASCADE;
DROP TABLE IF EXISTS public.content_board_columns CASCADE;
DROP TABLE IF EXISTS public.content_boards CASCADE;
DROP FUNCTION IF EXISTS public.can_access_content_board(UUID);

COMMIT;
