-- ============================================================================
-- 자명스쿨 회원 등급 관리 전용 롤백 SQL
-- 주의: profiles.member_grade 컬럼, 보호 트리거, 헬퍼 함수 및 jamyung_resources 정책만 원복합니다.
-- ============================================================================

BEGIN;

DROP POLICY IF EXISTS "Public users can view published resources" ON public.jamyung_resources;
CREATE POLICY "Public users can view published resources"
  ON public.jamyung_resources
  FOR SELECT
  USING (status = 'published');

DROP TRIGGER IF EXISTS trg_protect_profile_grade_and_role ON public.profiles;
DROP FUNCTION IF EXISTS public.protect_profile_grade_and_role();
DROP FUNCTION IF EXISTS public.is_student_or_admin();
DROP INDEX IF EXISTS public.idx_profiles_member_grade;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_member_grade_check;
ALTER TABLE public.profiles DROP COLUMN IF EXISTS member_grade;

COMMIT;
