-- ============================================================================
-- 자명스쿨 교육 콘텐츠 보드 스키마 (20261229_002_content_boards.sql)
-- 주의: 대표 승인 전 운영 DB 직접 실행 금지 (로컬 검토 및 승인 후 적용)
-- 설계 원칙:
--   1. 기존 LMS, VOD, 마이페이지, 자명자료실, 교육 일정 달력과 완전 독립된 신규 3개 테이블.
--   2. 보드와 카테고리 간 소속 관계를 복합 외래키(column_id, board_id)로 DB 수준 강제.
--   3. 기존 public.is_admin() 및 public.has_cohort_access(cohort_id) 함수 재사용.
--   4. 카드별 clone_group('common' | 'recording')으로 공통 자료/녹화본 선택 복제 지원.
-- ============================================================================

BEGIN;

-- 1. 교육 콘텐츠 보드 마스터
CREATE TABLE IF NOT EXISTS public.content_boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$'),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description TEXT,
  purpose_type TEXT NOT NULL DEFAULT 'course'
    CHECK (purpose_type IN ('course', 'free_class', 'oneday', 'project', 'general')),
  access_level TEXT NOT NULL DEFAULT 'cohort'
    CHECK (access_level IN ('public', 'member', 'cohort', 'private')),
  cohort_id UUID REFERENCES public.course_cohorts(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'archived')),
  bg_color TEXT NOT NULL DEFAULT '#FAF7F2'
    CHECK (bg_color ~ '^#[0-9A-Fa-f]{6}$'),
  bg_image_path TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_board_cohort_access CHECK (access_level <> 'cohort' OR cohort_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_content_boards_status_updated
  ON public.content_boards (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_boards_cohort
  ON public.content_boards (cohort_id);

-- 2. 보드 카테고리 컬럼 (패들렛 섹션/열)
CREATE TABLE IF NOT EXISTS public.content_board_columns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID NOT NULL REFERENCES public.content_boards(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_board_columns_id_board UNIQUE (id, board_id)
);

CREATE INDEX IF NOT EXISTS idx_content_board_columns_board_sort
  ON public.content_board_columns (board_id, sort_order ASC, created_at ASC);

-- 3. 보드 자료 카드
CREATE TABLE IF NOT EXISTS public.content_board_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID NOT NULL REFERENCES public.content_boards(id) ON DELETE CASCADE,
  column_id UUID NOT NULL,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  description TEXT,
  card_type TEXT NOT NULL DEFAULT 'link'
    CHECK (card_type IN ('link', 'youtube', 'pdf', 'image', 'prompt', 'file')),
  clone_group TEXT NOT NULL DEFAULT 'common'
    CHECK (clone_group IN ('common', 'recording')),
  external_url TEXT,
  prompt_text TEXT,
  thumbnail_url TEXT,
  thumbnail_storage_path TEXT,
  storage_path TEXT,
  file_name TEXT,
  file_size BIGINT,
  mime_type TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- 보드와 카테고리 간 소속 관계 DB 수준 강제 (다른 보드의 카테고리에 카드 배정 불가)
  CONSTRAINT fk_board_cards_column_same_board
    FOREIGN KEY (column_id, board_id)
    REFERENCES public.content_board_columns(id, board_id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_content_board_cards_col_sort
  ON public.content_board_cards (board_id, column_id, sort_order ASC, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_content_board_cards_storage_path
  ON public.content_board_cards (storage_path)
  WHERE storage_path IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_content_board_cards_thumb_path
  ON public.content_board_cards (thumbnail_storage_path)
  WHERE thumbnail_storage_path IS NOT NULL;

-- 4. 보드 접근 권한 판별 헬퍼 함수 (DB RLS 일관성 보장)
CREATE OR REPLACE FUNCTION public.can_access_content_board(target_board_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.content_boards b
    WHERE b.id = target_board_id
      AND (
        public.is_admin()
        OR (
          b.status = 'active'
          AND (
            b.access_level = 'public'
            OR (b.access_level = 'member' AND auth.uid() IS NOT NULL)
            OR (
              b.access_level = 'cohort'
              AND auth.uid() IS NOT NULL
              AND b.cohort_id IS NOT NULL
              AND public.has_cohort_access(b.cohort_id)
            )
          )
        )
      )
  );
$$;

-- 5. RLS 활성화 및 정책 적용
ALTER TABLE public.content_boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_board_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_board_cards ENABLE ROW LEVEL SECURITY;

-- 5-1. content_boards
DROP POLICY IF EXISTS "content_boards_select_policy" ON public.content_boards;
CREATE POLICY "content_boards_select_policy"
  ON public.content_boards
  FOR SELECT
  USING (public.can_access_content_board(id));

DROP POLICY IF EXISTS "content_boards_admin_all" ON public.content_boards;
CREATE POLICY "content_boards_admin_all"
  ON public.content_boards
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5-2. content_board_columns
DROP POLICY IF EXISTS "content_board_columns_select_policy" ON public.content_board_columns;
CREATE POLICY "content_board_columns_select_policy"
  ON public.content_board_columns
  FOR SELECT
  USING (public.can_access_content_board(board_id));

DROP POLICY IF EXISTS "content_board_columns_admin_all" ON public.content_board_columns;
CREATE POLICY "content_board_columns_admin_all"
  ON public.content_board_columns
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5-3. content_board_cards (비공개 카드는 관리자 외 차단)
DROP POLICY IF EXISTS "content_board_cards_select_policy" ON public.content_board_cards;
CREATE POLICY "content_board_cards_select_policy"
  ON public.content_board_cards
  FOR SELECT
  USING (
    public.is_admin()
    OR (is_published = true AND public.can_access_content_board(board_id))
  );

DROP POLICY IF EXISTS "content_board_cards_admin_all" ON public.content_board_cards;
CREATE POLICY "content_board_cards_admin_all"
  ON public.content_board_cards
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

COMMIT;
