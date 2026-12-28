-- ============================================================================
-- 자명스쿨 회원 등급 관리 스키마 (20261229_004_member_grade.sql)
-- 주의: 대표 승인 전 운영 DB 직접 실행 금지 (로컬 검토 및 승인 후 적용)
-- 설계 원칙:
--   1. 기존 profiles.role(관리자 보안 권한), user_entitlements(상품 구매 권한),
--      course_enrollments/makeup_grants(기수별 수강권)과 완전 독립된 별도 컬럼 추가.
--   2. 일반회원('general'), 정회원('student') 두 가지 등급만 운영 (기본값 'general').
--   3. BEFORE INSERT OR UPDATE 트리거로 일반회원이 INSERT/UPSERT/UPDATE 어떤 경로로도
--      본인의 member_grade 또는 role을 변경하지 못하도록 DB 수준 차단.
--   4. 기존 회원가입 트리거 및 정상 프로필 수정(이름/전화번호/마케팅동의 등)은 그대로 유지.
--   5. 자명자료실(jamyung_resources)의 visibility='student' 자료는 정회원·관리자만 조회 가능.
-- ============================================================================

BEGIN;

-- 1. profiles.member_grade 컬럼 추가 (기존·신규 회원 기본값: general)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS member_grade TEXT NOT NULL DEFAULT 'general';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND conname = 'profiles_member_grade_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_member_grade_check
      CHECK (member_grade IN ('general', 'student'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_profiles_member_grade
  ON public.profiles (member_grade);

-- 2. 정회원 또는 관리자 판별 헬퍼 함수
CREATE OR REPLACE FUNCTION public.is_student_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.member_grade = 'student'
    );
$$;

-- 3. 일반회원의 본인 member_grade / role 임의 변경 차단 트리거 (INSERT, UPSERT, UPDATE 모두 방어)
--    - 서버(service_role), 내부 회원가입 트리거(auth.uid() IS NULL), 관리자(is_admin())는 정상 허용
--    - 일반 로그인 사용자가 이름/연락처 등 정상 프로필 필드를 수정하는 것은 그대로 허용
CREATE OR REPLACE FUNCTION public.protect_profile_grade_and_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.role() = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.member_grade IS DISTINCT FROM 'general' OR NEW.role IS DISTINCT FROM 'user' THEN
      RAISE EXCEPTION 'FORBIDDEN_PROFILE_PRIVILEGE_ESCALATION: 회원 등급 및 관리자 권한은 직접 설정할 수 없습니다.'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.member_grade IS DISTINCT FROM OLD.member_grade OR NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'FORBIDDEN_PROFILE_PRIVILEGE_ESCALATION: 회원 등급 및 관리자 권한은 관리자만 변경할 수 있습니다.'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_grade_and_role ON public.profiles;
CREATE TRIGGER trg_protect_profile_grade_and_role
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_grade_and_role();

-- 4. 자명자료실(jamyung_resources) SELECT RLS 정책에 정회원 전용(visibility = 'student') 권한 연동
--    - visibility = 'public' 또는 'member': 기존과 동일하게 status = 'published' 조회 허용
--    - visibility = 'student': 정회원(member_grade = 'student') 또는 관리자(is_admin())만 조회 허용
DROP POLICY IF EXISTS "Public users can view published resources" ON public.jamyung_resources;
CREATE POLICY "Public users can view published resources"
  ON public.jamyung_resources
  FOR SELECT
  USING (
    status = 'published'
    AND (
      visibility <> 'student'
      OR public.is_student_or_admin()
    )
  );

COMMIT;
