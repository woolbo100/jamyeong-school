-- ============================================================================
-- 자명스쿨 교육 일정 달력 스키마 (20261229_001_education_schedules.sql)
-- 주의: 대표 승인 전 운영 DB 직접 실행 금지 (로컬 검토 및 승인 후 적용)
-- 보안 설계:
--   1. 일정 메타데이터(education_schedules)와 강의 접속 링크(education_schedule_links)를
--      물리 테이블로 분리하여, 공개 달력에서도 제한된 접속 링크가 DB 수준에서 노출되지 않도록 차단.
--   2. 기존 public.is_admin() 및 public.has_cohort_access(cohort_id) 함수를 그대로 재사용.
-- ============================================================================

BEGIN;

-- 1. 교육 일정 마스터 테이블 (접속 링크 컬럼 제외)
CREATE TABLE IF NOT EXISTS public.education_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description TEXT,
  event_type TEXT NOT NULL DEFAULT 'regular'
    CHECK (event_type IN ('regular', 'free_class', 'oneday', 'makeup')),
  visibility TEXT NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'cohort')),
  cohort_id UUID REFERENCES public.course_cohorts(id) ON DELETE SET NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  apply_url TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'cancelled', 'completed')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_schedule_time_order CHECK (ends_at > starts_at),
  CONSTRAINT chk_schedule_cohort_visibility CHECK (visibility <> 'cohort' OR cohort_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_education_schedules_starts_at
  ON public.education_schedules (starts_at ASC);
CREATE INDEX IF NOT EXISTS idx_education_schedules_visibility_cohort
  ON public.education_schedules (visibility, cohort_id, starts_at ASC);

-- 2. 강의 접속 링크 분리 테이블 (일정 공개 권한과 접속 링크 접근 권한의 DB 수준 분리)
CREATE TABLE IF NOT EXISTS public.education_schedule_links (
  schedule_id UUID PRIMARY KEY REFERENCES public.education_schedules(id) ON DELETE CASCADE,
  join_url TEXT,
  access_level TEXT NOT NULL DEFAULT 'cohort'
    CHECK (access_level IN ('public', 'member', 'cohort', 'none')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. RLS 활성화
ALTER TABLE public.education_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_schedule_links ENABLE ROW LEVEL SECURITY;

-- 3-1. education_schedules 조회 정책
-- - 전체 공개(public) 일정(취소 제외): 비로그인 포함 누구나 조회 가능
-- - 기수별 공개(cohort) 일정: 관리자 또는 해당 기수 정규/보충 수강권자만 조회 가능
DROP POLICY IF EXISTS "schedules_select_policy" ON public.education_schedules;
CREATE POLICY "schedules_select_policy"
  ON public.education_schedules
  FOR SELECT
  USING (
    public.is_admin()
    OR (visibility = 'public' AND status <> 'cancelled')
    OR (visibility = 'cohort' AND status <> 'cancelled' AND cohort_id IS NOT NULL AND public.has_cohort_access(cohort_id))
  );

DROP POLICY IF EXISTS "schedules_admin_all" ON public.education_schedules;
CREATE POLICY "schedules_admin_all"
  ON public.education_schedules
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3-2. education_schedule_links 조회 정책 (접속 링크 전용 엄격 RLS)
-- - access_level = 'public': 누구나 조회 가능
-- - access_level = 'member': 로그인(authenticated) 회원만 조회 가능
-- - access_level = 'cohort': 관리자 또는 해당 일정의 cohort_id 수강권/보충수강자만 조회 가능
-- - access_level = 'none': 관리자 외 전면 차단
DROP POLICY IF EXISTS "schedule_links_select_policy" ON public.education_schedule_links;
CREATE POLICY "schedule_links_select_policy"
  ON public.education_schedule_links
  FOR SELECT
  USING (
    public.is_admin()
    OR (
      access_level = 'public'
      AND EXISTS (
        SELECT 1 FROM public.education_schedules s
        WHERE s.id = schedule_id AND s.status <> 'cancelled'
      )
    )
    OR (
      access_level = 'member'
      AND auth.uid() IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.education_schedules s
        WHERE s.id = schedule_id AND s.status <> 'cancelled'
      )
    )
    OR (
      access_level = 'cohort'
      AND auth.uid() IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.education_schedules s
        WHERE s.id = schedule_id
          AND s.status <> 'cancelled'
          AND s.cohort_id IS NOT NULL
          AND public.has_cohort_access(s.cohort_id)
      )
    )
  );

DROP POLICY IF EXISTS "schedule_links_admin_all" ON public.education_schedule_links;
CREATE POLICY "schedule_links_admin_all"
  ON public.education_schedule_links
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

COMMIT;
