import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import {
  checkBoardAccess,
  createSignedBoardAssetUrl,
  PRIVATE_NO_STORE_HEADERS,
} from '@/lib/boards/server';
import type { BoardCardItem, BoardColumnItem, BoardDetailPayload } from '@/lib/boards/types';

/**
 * 사용자용 교육 콘텐츠 보드 조회 API (고유 slug 기준)
 * - 사용자별 권한 응답이 공유 캐시를 통해 노출되지 않도록 Cache-Control: private, no-store 강제
 * - 비공개 카드, 보관된 보드, 권한 만료 사용자 접근 차단
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const cleanSlug = (slug || '').trim().toLowerCase();
    if (!cleanSlug) {
      return NextResponse.json(
        { ok: false, message: '보드 주소가 올바르지 않습니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const user = await getAuthenticatedServerUser(request);
    const admin = createSupabaseAdminClient();

    const { data: board, error } = await admin
      .from('content_boards')
      .select(
        'id, slug, title, description, purpose_type, access_level, cohort_id, status, bg_color, bg_image_path, cohort:course_cohorts(title)'
      )
      .eq('slug', cleanSlug)
      .maybeSingle();

    if (error) {
      if (error.message.includes('content_boards')) {
        return NextResponse.json(
          { ok: false, migrationPending: true, message: '교육 콘텐츠 보드 DB 마이그레이션 적용 전입니다.' },
          { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error.message);
    }

    if (!board) {
      return NextResponse.json(
        { ok: false, code: 'NOT_FOUND', message: '교육 콘텐츠 보드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const access = await checkBoardAccess(admin, board, user);
    if (!access.allowed) {
      const status = access.reason === 'login_required' ? 401 : 403;
      const message =
        access.reason === 'login_required'
          ? '로그인이 필요한 교육 콘텐츠 보드입니다.'
          : access.reason === 'archived'
          ? '보관 처리된 교육 콘텐츠 보드입니다.'
          : access.reason === 'cohort_required'
          ? '해당 기수 수강생 또는 보충 수강 권한이 있는 회원만 열람할 수 있습니다.'
          : '비공개 교육 콘텐츠 보드입니다.';

      return NextResponse.json(
        { ok: false, code: access.reason?.toUpperCase() || 'FORBIDDEN', message },
        { status, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const [{ data: colRows }, { data: cardRows }] = await Promise.all([
      admin
        .from('content_board_columns')
        .select('id, board_id, title, sort_order')
        .eq('board_id', board.id)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      admin
        .from('content_board_cards')
        .select(
          'id, board_id, column_id, title, description, card_type, clone_group, external_url, prompt_text, thumbnail_url, thumbnail_storage_path, storage_path, file_name, file_size, mime_type, is_published, sort_order, created_at'
        )
        .eq('board_id', board.id)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

    // 일반 사용자에게는 is_published = true인 카드만 노출
    const visibleCards = (cardRows || []).filter((c) => access.isAdmin || c.is_published);

    // 썸네일/배경 비공개 이미지 Signed URL 생성 (5분 유효)
    const bgImageUrl = await createSignedBoardAssetUrl(admin, board.bg_image_path, 300);

    const cardItems: BoardCardItem[] = await Promise.all(
      visibleCards.map(async (c) => {
        let resolvedThumb = c.thumbnail_url as string | null;
        if (!resolvedThumb && c.thumbnail_storage_path) {
          resolvedThumb = await createSignedBoardAssetUrl(admin, c.thumbnail_storage_path as string, 300);
        }
        // 이미지 카드 자체에 별도 썸네일이 없고 비공개 파일이 있으면 미리보기용 Signed URL 제공
        if (!resolvedThumb && c.card_type === 'image' && c.storage_path) {
          resolvedThumb = await createSignedBoardAssetUrl(admin, c.storage_path as string, 300);
        }

        return {
          id: c.id as string,
          board_id: c.board_id as string,
          column_id: c.column_id as string,
          title: c.title as string,
          description: (c.description as string | null) || null,
          card_type: c.card_type as BoardCardItem['card_type'],
          clone_group: c.clone_group as BoardCardItem['clone_group'],
          external_url: (c.external_url as string | null) || null,
          prompt_text: (c.prompt_text as string | null) || null,
          thumbnail_url: resolvedThumb,
          has_file: Boolean(c.storage_path),
          file_name: (c.file_name as string | null) || null,
          file_size: (c.file_size as number | null) || null,
          mime_type: (c.mime_type as string | null) || null,
          is_published: Boolean(c.is_published),
          sort_order: Number(c.sort_order || 0),
          created_at: c.created_at as string,
        };
      })
    );

    const columns: BoardColumnItem[] = (colRows || []).map((col) => ({
      id: col.id as string,
      board_id: col.board_id as string,
      title: col.title as string,
      sort_order: Number(col.sort_order || 0),
      cards: cardItems.filter((card) => card.column_id === col.id),
    }));

    const cohortObj = Array.isArray(board.cohort)
      ? board.cohort[0]
      : (board.cohort as { title?: string } | null);

    const payload: BoardDetailPayload = {
      id: board.id as string,
      slug: board.slug as string,
      title: board.title as string,
      description: (board.description as string | null) || null,
      purpose_type: board.purpose_type as BoardDetailPayload['purpose_type'],
      access_level: board.access_level as BoardDetailPayload['access_level'],
      cohort_id: (board.cohort_id as string | null) || null,
      cohort_title: cohortObj?.title || null,
      status: board.status as BoardDetailPayload['status'],
      bg_color: (board.bg_color as string) || '#FAF7F2',
      bg_image_url: bgImageUrl,
      columns,
    };

    return NextResponse.json(
      { ok: true, board: payload, isAdmin: access.isAdmin },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 조회 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
