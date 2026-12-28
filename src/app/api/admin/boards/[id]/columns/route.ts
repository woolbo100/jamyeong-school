import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  PRIVATE_NO_STORE_HEADERS,
  requireAdminUser,
  safeRemoveStoragePathsIfUnreferenced,
} from '@/lib/boards/server';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const { id: boardId } = await context.params;
    const body = await request.json();
    const title = String(body.title || '').trim();
    if (!title) {
      return NextResponse.json(
        { ok: false, message: '카테고리 이름을 입력해 주세요.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existingCols } = await admin
      .from('content_board_columns')
      .select('sort_order')
      .eq('board_id', boardId)
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextOrder = existingCols && existingCols.length > 0 ? Number(existingCols[0].sort_order) + 1 : 0;

    const { data: created, error } = await admin
      .from('content_board_columns')
      .insert({ board_id: boardId, title, sort_order: nextOrder })
      .select('*')
      .single();

    if (error || !created) throw new Error(error?.message || '카테고리 생성 실패');
    return NextResponse.json({ ok: true, column: created }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '카테고리 생성 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const { id: boardId } = await context.params;
    const body = await request.json();
    const admin = createSupabaseAdminClient();

    // 일괄 순서 변경: { orderedIds: string[] }
    if (Array.isArray(body.orderedIds)) {
      const orderedIds = body.orderedIds.map((v: unknown) => String(v));
      await Promise.all(
        orderedIds.map((colId: string, idx: number) =>
          admin
            .from('content_board_columns')
            .update({ sort_order: idx, updated_at: new Date().toISOString() })
            .eq('id', colId)
            .eq('board_id', boardId)
        )
      );
      return NextResponse.json({ ok: true }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    // 단건 이름/순서 수정
    const columnId = String(body.columnId || '');
    const title = String(body.title || '').trim();
    if (!columnId || !title) {
      return NextResponse.json(
        { ok: false, message: '수정할 카테고리 ID와 이름을 입력해 주세요.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const { data: updated, error } = await admin
      .from('content_board_columns')
      .update({ title, updated_at: new Date().toISOString() })
      .eq('id', columnId)
      .eq('board_id', boardId)
      .select('*')
      .single();

    if (error || !updated) throw new Error(error?.message || '카테고리 수정 실패');
    return NextResponse.json({ ok: true, column: updated }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '카테고리 수정 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const { id: boardId } = await context.params;
    const { searchParams } = new URL(request.url);
    const columnId = searchParams.get('columnId') || '';
    if (!columnId) {
      return NextResponse.json(
        { ok: false, message: '삭제할 카테고리 ID가 필요합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: cards } = await admin
      .from('content_board_cards')
      .select('storage_path, thumbnail_storage_path')
      .eq('board_id', boardId)
      .eq('column_id', columnId);

    const candidatePaths: Array<string | null | undefined> = [];
    for (const c of cards || []) {
      candidatePaths.push(c.storage_path as string | null);
      candidatePaths.push(c.thumbnail_storage_path as string | null);
    }

    const { error } = await admin
      .from('content_board_columns')
      .delete()
      .eq('id', columnId)
      .eq('board_id', boardId);

    if (error) throw new Error(error.message);

    await safeRemoveStoragePathsIfUnreferenced(admin, candidatePaths);
    return NextResponse.json({ ok: true }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '카테고리 삭제 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
