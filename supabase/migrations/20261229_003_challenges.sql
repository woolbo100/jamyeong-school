-- ============================================================================
-- 자명스쿨 독립형 챌린지 시스템 스키마 (20261229_003_challenges.sql)
-- 주의: 대표 승인 전 운영 DB 직접 실행 금지 (로컬 검토 및 승인 후 적용)
-- 설계 원칙:
--   1. 기존 LMS, VOD, 마이페이지, 교육 일정 달력, 콘텐츠 보드와 완전 독립.
--   2. 기존 public.is_admin() 및 public.has_cohort_access(cohort_id) 재사용.
--   3. 실제 참여 등록된 회원만 체크인 가능하도록 복합 외래키(challenge_id, user_id) 강제.
--   4. KST(Asia/Seoul) 기준 미래 날짜 체크 차단 + 종료일 경과 자동 마감 + 지난 날짜 허용 옵션.
-- ============================================================================

BEGIN;

-- 1. 챌린지 마스터
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$'),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  mission_mode TEXT NOT NULL DEFAULT 'same'
    CHECK (mission_mode IN ('same', 'daily')),
  default_mission_title TEXT,
  default_mission_description TEXT,
  access_level TEXT NOT NULL DEFAULT 'member'
    CHECK (access_level IN ('member', 'cohort')),
  cohort_id UUID REFERENCES public.course_cohorts(id) ON DELETE SET NULL,
  allow_past_checkin BOOLEAN NOT NULL DEFAULT true,
  completion_threshold_percent INTEGER NOT NULL DEFAULT 100
    CHECK (completion_threshold_percent BETWEEN 1 AND 100),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'ended', 'archived')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_challenge_dates CHECK (end_date >= start_date AND (end_date - start_date) <= 365),
  CONSTRAINT chk_challenge_cohort_access CHECK (access_level <> 'cohort' OR cohort_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_challenges_status_dates
  ON public.challenges (status, start_date DESC);

-- 2. 날짜별 개별 미션 (mission_mode = 'daily'용)
CREATE TABLE IF NOT EXISTS public.challenge_daily_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  mission_date DATE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_challenge_daily_mission UNIQUE (challenge_id, mission_date)
);

CREATE INDEX IF NOT EXISTS idx_challenge_daily_missions_challenge_date
  ON public.challenge_daily_missions (challenge_id, mission_date ASC);

-- 3. 챌린지 참여자 등록 명단
CREATE TABLE IF NOT EXISTS public.challenge_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_challenge_participant UNIQUE (challenge_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_challenge_participants_challenge
  ON public.challenge_participants (challenge_id, joined_at ASC);

-- 4. 일일 미션 완료 체크 기록
-- 복합 외래키로 실제 참여 등록된 회원(challenge_participants)만 체크인 가능하도록 DB 수준 강제
CREATE TABLE IF NOT EXISTS public.challenge_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL,
  user_id UUID NOT NULL,
  mission_date DATE NOT NULL,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_challenge_checkin UNIQUE (challenge_id, user_id, mission_date),
  CONSTRAINT fk_challenge_checkin_participant
    FOREIGN KEY (challenge_id, user_id)
    REFERENCES public.challenge_participants(challenge_id, user_id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_challenge_checkins_challenge_user
  ON public.challenge_checkins (challenge_id, user_id, mission_date ASC);

-- 5. 챌린지 열람/참여 권한 판별 함수
-- - archived는 관리자만 열람
-- - active / ended는 member(로그인) 또는 cohort(유효 수강권·보충수강권) 열람 가능
CREATE OR REPLACE FUNCTION public.can_access_challenge(target_challenge_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.challenges c
    WHERE c.id = target_challenge_id
      AND (
        public.is_admin()
        OR (
          c.status IN ('active', 'ended')
          AND auth.uid() IS NOT NULL
          AND (
            c.access_level = 'member'
            OR (
              c.access_level = 'cohort'
              AND c.cohort_id IS NOT NULL
              AND public.has_cohort_access(c.cohort_id)
            )
          )
        )
      )
  );
$$;

-- 6. RLS 활성화 및 정책 적용
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_daily_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_checkins ENABLE ROW LEVEL SECURITY;

-- 6-1. challenges
DROP POLICY IF EXISTS "challenges_select_policy" ON public.challenges;
CREATE POLICY "challenges_select_policy"
  ON public.challenges
  FOR SELECT
  USING (public.can_access_challenge(id));

DROP POLICY IF EXISTS "challenges_admin_all" ON public.challenges;
CREATE POLICY "challenges_admin_all"
  ON public.challenges
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6-2. challenge_daily_missions
DROP POLICY IF EXISTS "challenge_missions_select_policy" ON public.challenge_daily_missions;
CREATE POLICY "challenge_missions_select_policy"
  ON public.challenge_daily_missions
  FOR SELECT
  USING (public.can_access_challenge(challenge_id));

DROP POLICY IF EXISTS "challenge_missions_admin_all" ON public.challenge_daily_missions;
CREATE POLICY "challenge_missions_admin_all"
  ON public.challenge_daily_missions
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6-3. challenge_participants (본인 참여 여부만 조회, 진행 중 + 종료일 미경과 시에만 신규 참여)
DROP POLICY IF EXISTS "challenge_participants_select_own" ON public.challenge_participants;
CREATE POLICY "challenge_participants_select_own"
  ON public.challenge_participants
  FOR SELECT
  TO authenticated
  USING (public.is_admin() OR user_id = auth.uid());

DROP POLICY IF EXISTS "challenge_participants_insert_own" ON public.challenge_participants;
CREATE POLICY "challenge_participants_insert_own"
  ON public.challenge_participants
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.challenges c
      WHERE c.id = challenge_id
        AND c.status = 'active'
        AND (now() AT TIME ZONE 'Asia/Seoul')::date <= c.end_date
        AND public.can_access_challenge(c.id)
    )
  );

DROP POLICY IF EXISTS "challenge_participants_admin_all" ON public.challenge_participants;
CREATE POLICY "challenge_participants_admin_all"
  ON public.challenge_participants
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6-4. challenge_checkins (본인 기록만 조회/생성/삭제 + KST 미래 차단 + 종료일 자동 마감 + 지난날짜 옵션)
DROP POLICY IF EXISTS "challenge_checkins_select_own" ON public.challenge_checkins;
CREATE POLICY "challenge_checkins_select_own"
  ON public.challenge_checkins
  FOR SELECT
  TO authenticated
  USING (public.is_admin() OR user_id = auth.uid());

DROP POLICY IF EXISTS "challenge_checkins_insert_own" ON public.challenge_checkins;
CREATE POLICY "challenge_checkins_insert_own"
  ON public.challenge_checkins
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.challenges c
      WHERE c.id = challenge_id
        AND c.status = 'active'
        AND (now() AT TIME ZONE 'Asia/Seoul')::date <= c.end_date
        AND mission_date >= c.start_date
        AND mission_date <= c.end_date
        AND mission_date <= (now() AT TIME ZONE 'Asia/Seoul')::date
        AND (c.allow_past_checkin = true OR mission_date = (now() AT TIME ZONE 'Asia/Seoul')::date)
        AND public.can_access_challenge(c.id)
    )
  );

DROP POLICY IF EXISTS "challenge_checkins_delete_own" ON public.challenge_checkins;
CREATE POLICY "challenge_checkins_delete_own"
  ON public.challenge_checkins
  FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.challenges c
      WHERE c.id = challenge_id
        AND c.status = 'active'
        AND (now() AT TIME ZONE 'Asia/Seoul')::date <= c.end_date
        AND mission_date <= (now() AT TIME ZONE 'Asia/Seoul')::date
        AND (c.allow_past_checkin = true OR mission_date = (now() AT TIME ZONE 'Asia/Seoul')::date)
        AND public.can_access_challenge(c.id)
    )
  );

DROP POLICY IF EXISTS "challenge_checkins_admin_all" ON public.challenge_checkins;
CREATE POLICY "challenge_checkins_admin_all"
  ON public.challenge_checkins
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. 참여 기록 존재 시 중요 설정 변경 및 영구 삭제 차단 DB 트리거
CREATE OR REPLACE FUNCTION public.protect_challenge_with_records()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_has_records BOOLEAN;
BEGIN
  SELECT (
    EXISTS (SELECT 1 FROM public.challenge_participants WHERE challenge_id = OLD.id)
    OR EXISTS (SELECT 1 FROM public.challenge_checkins WHERE challenge_id = OLD.id)
  ) INTO v_has_records;

  IF NOT v_has_records THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'DELETE_BLOCKED_HAS_RECORDS: 참여 기록이 있는 챌린지는 영구 삭제할 수 없습니다.'
      USING ERRCODE = 'P0001';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.start_date IS DISTINCT FROM OLD.start_date
      OR NEW.end_date IS DISTINCT FROM OLD.end_date
      OR NEW.mission_mode IS DISTINCT FROM OLD.mission_mode
      OR NEW.completion_threshold_percent IS DISTINCT FROM OLD.completion_threshold_percent
      OR NEW.allow_past_checkin IS DISTINCT FROM OLD.allow_past_checkin
    THEN
      RAISE EXCEPTION 'SETTINGS_LOCKED_BY_RECORDS: 참여 기록이 있는 챌린지의 중요 설정은 변경할 수 없습니다.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_challenge_with_records ON public.challenges;
CREATE TRIGGER trg_protect_challenge_with_records
  BEFORE UPDATE OR DELETE ON public.challenges
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_challenge_with_records();

COMMIT;
