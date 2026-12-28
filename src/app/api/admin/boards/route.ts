import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { PRIVATE_NO_STORE_HEADERS, requireAdminUser, writeAdminAuditLog } from '@/lib/boards/server';

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 76);
}

export async function GET(request: Request) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'active';
    const q = (searchParams.get('q') || '').trim();

    const admin = createSupabaseAdminClient();
    let query = admin
      .from('content_boards')
      .select(
        'id, slug, title, description, purpose_type, access_level, cohort_id, status, bg_color, bg_image_path, created_at, updated_at, cohort:course_cohorts(id, title, cohort_code)'
      )
      .order('updated_at', { ascending: false });

    if (status === 'active' || status === 'archived') {
      query = query.eq('status', status);
    }
    if (q) {
      query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%`);
    }

    const [{ data: boards, error }, { data: cohorts }] = await Promise.all([
      query,
      admin
        .from('course_cohorts')
        .select('id, title, cohort_code, status')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (error) {
      if (error.message.includes('content_boards')) {
        return NextResponse.json(
          { ok: true, boards: [], cohorts: cohorts || [], migrationPending: true },
          { headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error.message);
    }

    // 보드별 컬럼/카드 개수 집계
    const boardIds = (boards || []).map((b) => b.id as string);
    const countMap = new Map<string, { columns: number; cards: number }>();
    if (boardIds.length > 0) {
      const [{ data: cols }, { data: cards }] = await Promise.all([
        admin.from('content_board_columns').select('board_id').in('board_id', boardIds),
        admin.from('content_board_cards').select('board_id').in('board_id', boardIds),
      ]);
      for (const c of cols || []) {
        const cur = countMap.get(c.board_id as string) || { columns: 0, cards: 0 };
        cur.columns += 1;
        countMap.set(c.board_id as string, cur);
      }
      for (const c of cards || []) {
        const cur = countMap.get(c.board_id as string) || { columns: 0, cards: 0 };
        cur.cards += 1;
        countMap.set(c.board_id as string, cur);
      }
    }

    const formatted = (boards || []).map((b) => {
      const counts = countMap.get(b.id as string) || { columns: 0, cards: 0 };
      const cohortObj = Array.isArray(b.cohort) ? b.cohort[0] : b.cohort;
      return {
        ...b,
        cohort: cohortObj || null,
        column_count: counts.columns,
        card_count: counts.cards,
      };
    });

    return NextResponse.json(
      { ok: true, boards: formatted, cohorts: cohorts || [] },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 목록 조회 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const rawSlug = String(body.slug || '').trim();
    const slug = normalizeSlug(rawSlug || `board-${Date.now().toString(36)}`);
    const description = body.description ? String(body.description).trim() : null;
    const purpose_type = body.purpose_type || 'course';
    const access_level = body.access_level || 'cohort';
    const cohort_id = body.cohort_id ? String(body.cohort_id) : null;
    const bg_color = /^#[0-9A-Fa-f]{6}$/.test(String(body.bg_color || ''))
      ? String(body.bg_color)
      : '#FAF7F2';

    if (!title) {
      return NextResponse.json(
        { ok: false, message: '보드 제목을 입력해 주세요.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(slug)) {
      return NextResponse.json(
        { ok: false, message: '고유 주소(slug)는 영문 소문자, 숫자, 하이픈(-) 3~80자로 입력해 주세요.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (access_level === 'cohort' && !cohort_id) {
      return NextResponse.json(
        { ok: false, message: '기수 전용 보드는 연결할 기수를 선택해야 합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: created, error } = await admin
      .from('content_boards')
      .insert({
        slug,
        title,
        description,
        purpose_type,
        access_level,
        cohort_id: access_level === 'cohort' ? cohort_id : cohort_id || null,
        status: 'active',
        bg_color,
        created_by: guard.user.id,
      })
      .select('*')
      .single();

    if (error || !created) {
      if (error?.message?.includes('duplicate key') || error?.code === '23505') {
        return NextResponse.json(
          { ok: false, message: '이미 사용 중인 고유 주소(slug)입니다. 다른 주소를 입력해 주세요.' },
          { status: 409, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error?.message || '보드 생성 실패');
    }

    // 기본 시작 카테고리 2개 자동 생성 (빠른 자료 등록 편의)
    await admin.from('content_board_columns').insert([
      { board_id: created.id, title: '공지 및 안내', sort_order: 0 },
      { board_id: created.id, title: '1주차 자료', sort_order: 1 },
    ]);

    await writeAdminAuditLog({
      actorId: guard.user.id,
      action: 'content_board.create',
      targetType: 'content_board',
      targetId: created.id,
      afterState: { slug: created.slug, title: created.title, access_level: created.access_level },
    });

    return NextResponse.json(
      { ok: true, board: created },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 생성 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
