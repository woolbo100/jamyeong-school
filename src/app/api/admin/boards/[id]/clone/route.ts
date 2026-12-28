import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { PRIVATE_NO_STORE_HEADERS, requireAdminUser, writeAdminAuditLog } from '@/lib/boards/server';

/**
 * 교육 콘텐츠 보드 선택 복제 API
 * - 기본값: includeRecordings = false (공통 자료만 복제, 강의 녹화본 제외)
 * - 복제된 카드의 storage_path 참조는 안전하게 공유되며, 삭제 시 참조 카운트를 확인해
 *   원본 또는 복제본 삭제 시 상대 보드의 파일이 손상되지 않도록 보호합니다.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const { id: sourceBoardId } = await context.params;
    const body = await request.json();

    const includeRecordings = Boolean(body.includeRecordings === true); // 기본값 false (공통 자료만)
    const admin = createSupabaseAdminClient();

    const [{ data: source }, { data: sourceCols }, { data: sourceCards }] = await Promise.all([
      admin.from('content_boards').select('*').eq('id', sourceBoardId).maybeSingle(),
      admin
        .from('content_board_columns')
        .select('*')
        .eq('board_id', sourceBoardId)
        .order('sort_order', { ascending: true }),
      admin
        .from('content_board_cards')
        .select('*')
        .eq('board_id', sourceBoardId)
        .order('sort_order', { ascending: true }),
    ]);

    if (!source) {
      return NextResponse.json(
        { ok: false, message: '원본 보드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const newTitle = String(body.title || `${source.title} (복제)`).trim();
    const rawSlug = String(body.slug || `${source.slug}-${Date.now().toString(36).slice(-4)}`)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 76);

    if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(rawSlug)) {
      return NextResponse.json(
        { ok: false, message: '복제 보드의 고유 주소(slug) 형식이 올바르지 않습니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const accessLevel = (body.access_level || source.access_level) as string;
    const cohortId = body.cohort_id !== undefined ? body.cohort_id || null : source.cohort_id;
    if (accessLevel === 'cohort' && !cohortId) {
      return NextResponse.json(
        { ok: false, message: '기수 전용 보드로 복제할 때는 대상 기수를 선택해야 합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 1. 새 보드 생성
    const { data: newBoard, error: boardErr } = await admin
      .from('content_boards')
      .insert({
        slug: rawSlug,
        title: newTitle,
        description: source.description,
        purpose_type: body.purpose_type || source.purpose_type,
        access_level: accessLevel,
        cohort_id: cohortId,
        status: 'active',
        bg_color: source.bg_color || '#FAF7F2',
        bg_image_path: source.bg_image_path || null,
        created_by: guard.user.id,
      })
      .select('*')
      .single();

    if (boardErr || !newBoard) {
      if (boardErr?.code === '23505') {
        return NextResponse.json(
          { ok: false, message: '이미 사용 중인 고유 주소(slug)입니다.' },
          { status: 409, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      throw new Error(boardErr?.message || '복제 보드 생성 실패');
    }

    // 2. 카테고리 복제 및 매핑
    const colIdMap = new Map<string, string>();
    for (const col of sourceCols || []) {
      const { data: insertedCol, error: colErr } = await admin
        .from('content_board_columns')
        .insert({
          board_id: newBoard.id,
          title: col.title,
          sort_order: col.sort_order,
        })
        .select('id')
        .single();
      if (colErr || !insertedCol) throw new Error(colErr?.message || '카테고리 복제 실패');
      colIdMap.set(col.id as string, insertedCol.id as string);
    }

    // 3. 카드 선택 복제 (기본값: common 공통 자료만, 옵션 켜면 recording 녹화본 포함)
    const filteredCards = (sourceCards || []).filter(
      (c) => includeRecordings || c.clone_group !== 'recording'
    );

    let clonedCardCount = 0;
    if (filteredCards.length > 0) {
      const cardInserts = filteredCards
        .map((c) => {
          const targetColId = colIdMap.get(c.column_id as string);
          if (!targetColId) return null;
          return {
            board_id: newBoard.id,
            column_id: targetColId,
            title: c.title,
            description: c.description,
            card_type: c.card_type,
            clone_group: c.clone_group,
            external_url: c.external_url,
            prompt_text: c.prompt_text,
            thumbnail_url: c.thumbnail_url,
            thumbnail_storage_path: c.thumbnail_storage_path,
            storage_path: c.storage_path,
            file_name: c.file_name,
            file_size: c.file_size,
            mime_type: c.mime_type,
            is_published: c.is_published,
            sort_order: c.sort_order,
          };
        })
        .filter(Boolean);

      if (cardInserts.length > 0) {
        const { error: cardErr } = await admin.from('content_board_cards').insert(cardInserts);
        if (cardErr) throw new Error(cardErr.message);
        clonedCardCount = cardInserts.length;
      }
    }

    await writeAdminAuditLog({
      actorId: guard.user.id,
      action: 'content_board.clone',
      targetType: 'content_board',
      targetId: newBoard.id,
      afterState: {
        sourceBoardId,
        slug: newBoard.slug,
        includeRecordings,
        clonedColumnCount: colIdMap.size,
        clonedCardCount,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        board: newBoard,
        clonedColumnCount: colIdMap.size,
        clonedCardCount,
        excludedRecordingCount: (sourceCards || []).length - clonedCardCount,
      },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 복제 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
