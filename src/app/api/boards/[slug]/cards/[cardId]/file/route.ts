import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import {
  checkBoardAccess,
  createSignedBoardAssetUrl,
  isSafeBoardStoragePath,
  PRIVATE_NO_STORE_HEADERS,
} from '@/lib/boards/server';

/**
 * 교육 콘텐츠 보드 비공개 파일 서명 URL 발급 API (60초 만료)
 * 차단 대상:
 *  - 보관된 보드 / 권한 없는 사용자 / 권한 만료 사용자
 *  - 다른 보드에 소속된 cardId 우회 요청 (board_id 일치 검증)
 *  - 비공개 카드(is_published = false)
 *  - boards/ 경로 외 임의 스토리지 경로
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string; cardId: string }> }
) {
  try {
    const { slug, cardId } = await context.params;
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') === 'download' ? 'download' : 'view';

    const cleanSlug = (slug || '').trim().toLowerCase();
    if (!cleanSlug || !cardId) {
      return NextResponse.json(
        { ok: false, message: '잘못된 요청입니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const user = await getAuthenticatedServerUser(request);
    const admin = createSupabaseAdminClient();

    const { data: board } = await admin
      .from('content_boards')
      .select('id, status, access_level, cohort_id')
      .eq('slug', cleanSlug)
      .maybeSingle();

    if (!board) {
      return NextResponse.json(
        { ok: false, message: '보드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const access = await checkBoardAccess(admin, board, user);
    if (!access.allowed) {
      const status = access.reason === 'login_required' ? 401 : 403;
      return NextResponse.json(
        { ok: false, message: '이 파일에 접근할 권한이 없습니다.' },
        { status, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 반드시 해당 board_id에 소속된 카드만 조회 (다른 보드의 cardId 접근 차단)
    const { data: card } = await admin
      .from('content_board_cards')
      .select('id, board_id, storage_path, file_name, is_published')
      .eq('id', cardId)
      .eq('board_id', board.id)
      .maybeSingle();

    if (!card) {
      return NextResponse.json(
        { ok: false, message: '해당 보드에서 자료를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (!card.is_published && !access.isAdmin) {
      return NextResponse.json(
        { ok: false, message: '비공개 처리된 자료입니다.' },
        { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (!isSafeBoardStoragePath(card.storage_path)) {
      return NextResponse.json(
        { ok: false, message: '첨부된 파일이 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const signedUrl = await createSignedBoardAssetUrl(
      admin,
      card.storage_path,
      60,
      mode === 'download' ? (card.file_name as string) || 'download' : undefined
    );

    if (!signedUrl) {
      return NextResponse.json(
        { ok: false, message: '파일 링크 생성에 실패했습니다.' },
        { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        url: signedUrl,
        fileName: card.file_name || 'file',
        expiresInSeconds: 60,
      },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '파일 링크 발급 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
