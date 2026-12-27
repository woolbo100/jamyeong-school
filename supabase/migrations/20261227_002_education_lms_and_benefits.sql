-- ============================================================================
-- 자명스쿨 Phase 1-A (Day 1) — 002: 교육 전용 LMS · 기수 · 수강권 · VOD · 보충수강 · 원데이 혜택
-- 주의: 승인 전 운영 DB 직접 실행 금지 (로컬 검토 및 승인 후 적용)
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. 기수 관리 (course_cohorts)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  cohort_code TEXT UNIQUE NOT NULL,          -- 예: AI-BRANDING-01
  title TEXT NOT NULL,                       -- 예: AI 브랜딩 마스터 1기
  recruit_starts_at TIMESTAMPTZ,
  recruit_ends_at TIMESTAMPTZ,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  max_capacity INTEGER CHECK (max_capacity IS NULL OR max_capacity > 0),
  status TEXT NOT NULL DEFAULT 'upcoming'
    CHECK (status IN ('upcoming', 'recruiting', 'in_progress', 'closed', 'archived')),
  is_makeup_eligible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_course_cohorts_product ON public.course_cohorts (product_id, status);

-- ----------------------------------------------------------------------------
-- 2. 기수별 수강권 (course_enrollments)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  cohort_id UUID NOT NULL REFERENCES public.course_cohorts(id) ON DELETE RESTRICT,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  entitlement_id UUID REFERENCES public.user_entitlements(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'expired', 'revoked')),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_until TIMESTAMPTZ,                   -- NULL이면 무기한 수강
  granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  revoked_at TIMESTAMPTZ,
  revoke_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, cohort_id)
);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_user ON public.course_enrollments (user_id, status);
CREATE INDEX IF NOT EXISTS idx_course_enrollments_cohort ON public.course_enrollments (cohort_id, status);

-- ----------------------------------------------------------------------------
-- 3. VOD 커리큘럼 & 제공자 추상화 (course_modules, course_lessons, lesson_progress)
--    특정 스트리밍 업체 종속 없이 provider + video_id + 재생권한 분리 설계
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id UUID NOT NULL REFERENCES public.course_cohorts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.course_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  cohort_id UUID NOT NULL REFERENCES public.course_cohorts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT,
  video_provider TEXT NOT NULL DEFAULT 'youtube_unlisted'
    CHECK (video_provider IN ('youtube_unlisted', 'vimeo', 'cloudflare_stream', 'direct_url', 'custom')),
  video_id TEXT NOT NULL,                    -- 외부 스트리밍 ID 또는 경로
  playback_policy TEXT NOT NULL DEFAULT 'enrolled_only'
    CHECK (playback_policy IN ('enrolled_only', 'free_preview')),
  duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  resource_asset_id UUID REFERENCES public.delivery_assets(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_course_lessons_cohort ON public.course_lessons (cohort_id, sort_order);

CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES public.course_enrollments(id) ON DELETE CASCADE,
  watched_seconds INTEGER NOT NULL DEFAULT 0 CHECK (watched_seconds >= 0),
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  last_watched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

-- ----------------------------------------------------------------------------
-- 4. 매 기수 보충 수강 혜택 (makeup_grants)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.makeup_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_enrollment_id UUID NOT NULL REFERENCES public.course_enrollments(id) ON DELETE CASCADE,
  target_cohort_id UUID NOT NULL REFERENCES public.course_cohorts(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_until TIMESTAMPTZ NOT NULL,
  reason TEXT,
  granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, target_cohort_id)
);

CREATE INDEX IF NOT EXISTS idx_makeup_grants_user ON public.makeup_grants (user_id, status, valid_until);

-- ----------------------------------------------------------------------------
-- 5. 원데이 클래스 2회 참석 혜택 (oneday_attendance_benefits, oneday_attendance_logs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.oneday_attendance_benefits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_enrollment_id UUID REFERENCES public.course_enrollments(id) ON DELETE SET NULL,
  source_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  total_credits INTEGER NOT NULL DEFAULT 2 CHECK (total_credits > 0),
  used_credits INTEGER NOT NULL DEFAULT 0 CHECK (used_credits >= 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'exhausted', 'expired', 'revoked')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_oneday_credits_bound CHECK (used_credits <= total_credits)
);

CREATE INDEX IF NOT EXISTS idx_oneday_benefits_user ON public.oneday_attendance_benefits (user_id, status);

CREATE TABLE IF NOT EXISTS public.oneday_attendance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  benefit_id UUID NOT NULL REFERENCES public.oneday_attendance_benefits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  oneday_product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  oneday_title TEXT NOT NULL,
  attended_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  checked_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  memo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 6. 수강권/보충수강 권한 판별 헬퍼 & RLS 정책
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_cohort_access(target_cohort UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.course_enrollments e
      WHERE e.user_id = auth.uid()
        AND e.cohort_id = target_cohort
        AND e.status = 'active'
        AND e.valid_from <= now()
        AND (e.valid_until IS NULL OR e.valid_until >= now())
    )
    OR EXISTS (
      SELECT 1 FROM public.makeup_grants m
      WHERE m.user_id = auth.uid()
        AND m.target_cohort_id = target_cohort
        AND m.status = 'active'
        AND m.valid_from <= now()
        AND m.valid_until >= now()
    );
$$;

ALTER TABLE public.course_cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.makeup_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oneday_attendance_benefits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oneday_attendance_logs ENABLE ROW LEVEL SECURITY;

-- 기수 목록: 모집중/진행중 기수는 공개 조회, 전체 관리는 관리자
DROP POLICY IF EXISTS "cohorts_public_select" ON public.course_cohorts;
CREATE POLICY "cohorts_public_select" ON public.course_cohorts
  FOR SELECT USING (status IN ('upcoming', 'recruiting', 'in_progress') OR public.is_admin());

DROP POLICY IF EXISTS "cohorts_admin_all" ON public.course_cohorts;
CREATE POLICY "cohorts_admin_all" ON public.course_cohorts
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 수강권 / 보충수강 / 원데이 혜택: 본인 조회 또는 관리자 전체 관리
DROP POLICY IF EXISTS "enrollments_owner_or_admin_select" ON public.course_enrollments;
CREATE POLICY "enrollments_owner_or_admin_select" ON public.course_enrollments
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "enrollments_admin_all" ON public.course_enrollments;
CREATE POLICY "enrollments_admin_all" ON public.course_enrollments
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "makeup_grants_owner_or_admin_select" ON public.makeup_grants;
CREATE POLICY "makeup_grants_owner_or_admin_select" ON public.makeup_grants
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "makeup_grants_admin_all" ON public.makeup_grants;
CREATE POLICY "makeup_grants_admin_all" ON public.makeup_grants
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "oneday_benefits_owner_or_admin_select" ON public.oneday_attendance_benefits;
CREATE POLICY "oneday_benefits_owner_or_admin_select" ON public.oneday_attendance_benefits
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "oneday_benefits_admin_all" ON public.oneday_attendance_benefits;
CREATE POLICY "oneday_benefits_admin_all" ON public.oneday_attendance_benefits
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "oneday_logs_owner_or_admin_select" ON public.oneday_attendance_logs;
CREATE POLICY "oneday_logs_owner_or_admin_select" ON public.oneday_attendance_logs
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "oneday_logs_admin_all" ON public.oneday_attendance_logs;
CREATE POLICY "oneday_logs_admin_all" ON public.oneday_attendance_logs
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 커리큘럼/VOD: 해당 기수 수강권자(또는 보충수강자, 무료미리보기 차시)만 조회 가능
DROP POLICY IF EXISTS "modules_enrolled_select" ON public.course_modules;
CREATE POLICY "modules_enrolled_select" ON public.course_modules
  FOR SELECT TO authenticated USING (is_published = true AND public.has_cohort_access(cohort_id));

DROP POLICY IF EXISTS "modules_admin_all" ON public.course_modules;
CREATE POLICY "modules_admin_all" ON public.course_modules
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "lessons_enrolled_or_preview_select" ON public.course_lessons;
CREATE POLICY "lessons_enrolled_or_preview_select" ON public.course_lessons
  FOR SELECT TO authenticated USING (
    is_published = true
    AND (playback_policy = 'free_preview' OR public.has_cohort_access(cohort_id))
  );

DROP POLICY IF EXISTS "lessons_admin_all" ON public.course_lessons;
CREATE POLICY "lessons_admin_all" ON public.course_lessons
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 진도율: 본인 진도만 조회/기록, 관리자는 전체 조회
DROP POLICY IF EXISTS "lesson_progress_owner_all" ON public.lesson_progress;
CREATE POLICY "lesson_progress_owner_all" ON public.lesson_progress
  FOR ALL TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

COMMIT;
