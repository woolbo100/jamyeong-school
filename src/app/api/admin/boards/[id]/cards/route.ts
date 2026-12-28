import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  isSafeBoardStoragePath,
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

    const column_id = String(body.column_id || '').trim();
    const title = String(body.title || '').trim();
    const description = body.description ? String(body.description).trim() : null;
    const card_type = body.card_type || 'link';
    const clone_group = body.clone_group === 'recording' ? 'recording' : 'common';
    const external_url = body.external_url ? String(body.external_url).trim() : null;
    const prompt_text = body.prompt_text ? String(body.prompt_text) : null;
    const thumbnail_url = body.thumbnail_url ? String(body.thumbnail_url).trim() : null;
    const thumbnail_storage_path = body.thumbnail_storage_path
      ? String(body.thumbnail_storage_path).trim()
      : null;
    const storage_path = body.storage_path ? String(body.storage_path).trim() : null;
    const file_name = body.file_name ? String(body.file_name).trim() : null;
    const file_size = body.file_size ? Number(body.file_size) : null;
    const mime_type = body.mime_type ? String(body.mime_type).trim() : null;
    const is_published = body.is_published !== false;

    if (!column_id || !title) {
      return NextResponse.json(
        { ok: false, message: '카테고리와 자료 제목은 필수입니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (storage_path && !isSafeBoardStoragePath(storage_path)) {
      return NextResponse.json(
        { ok: false, message: '허용되지 않은 파일 경로입니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }
    if (thumbnail_storage_path && !isSafeBoardStoragePath(thumbnail_storage_path)) {
      return NextResponse.json(
        { ok: false, message: '허용되지 않은 썸네일 경로입니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existingCards } = await admin
      .from('content_board_cards')
      .select('sort_order')
      .eq('board_id', boardId)
      .eq('column_id', column_id)
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextOrder =
      existingCards && existingCards.length > 0 ? Number(existingCards[0].sort_order) + 1 : 0;

    const { data: created, error } = await admin
      .from('content_board_cards')
      .insert({
        board_id: boardId,
        column_id,
        title,
        description,
        card_type,
        clone_group,
        external_url,
        prompt_text,
        thumbnail_url,
        thumbnail_storage_path,
        storage_path,
        file_name,
        file_size,
        mime_type,
        is_published,
        sort_order: nextOrder,
      })
      .select('*')
      .single();

    if (error || !created) throw new Error(error?.message || '자료 카드 생성 실패');
    return NextResponse.json({ ok: true, card: created }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '자료 카드 생성 오류' },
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

    // 카테고리 내 카드 일괄 순서 변경: { columnId, orderedIds: string[] }
    if (Array.isArray(body.orderedIds) && body.columnId) {
      const orderedIds = body.orderedIds.map((v: unknown) => String(v));
      const columnId = String(body.columnId);
      await Promise.all(
        orderedIds.map((cardId: string, idx: number) =>
          admin
            .from('content_board_cards')
            .update({ sort_order: idx, column_id: columnId, updated_at: new Date().toISOString() })
            .eq('id', cardId)
            .eq('board_id', boardId)
        )
      );
      return NextResponse.json({ ok: true }, { headers: PRIVATE_NO_STORE_HEADERS });
    }

    const cardId = String(body.cardId || '');
    if (!cardId) {
      return NextResponse.json(
        { ok: false, message: '수정할 카드 ID가 필요합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const { data: existing } = await admin
      .from('content_board_cards')
      .select('*')
      .eq('id', cardId)
      .eq('board_id', boardId)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: '카드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fields = [
      'column_id',
      'title',
      'description',
      'card_type',
      'clone_group',
      'external_url',
      'prompt_text',
      'thumbnail_url',
      'file_name',
      'file_size',
      'mime_type',
      'is_published',
      'sort_order',
    ] as const;

    for (const f of fields) {
      if (body[f] !== undefined) patch[f] = body[f];
    }

    const oldPaths: Array<string | null> = [];
    if (body.storage_path !== undefined) {
      if (body.storage_path && !isSafeBoardStoragePath(body.storage_path)) {
        return NextResponse.json(
          { ok: false, message: '허용되지 않은 파일 경로입니다.' },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      patch.storage_path = body.storage_path || null;
      if (existing.storage_path && existing.storage_path !== patch.storage_path) {
        oldPaths.push(existing.storage_path as string);
      }
    }
    if (body.thumbnail_storage_path !== undefined) {
      if (body.thumbnail_storage_path && !isSafeBoardStoragePath(body.thumbnail_storage_path)) {
        return NextResponse.json(
          { ok: false, message: '허용되지 않은 썸네일 경로입니다.' },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      patch.thumbnail_storage_path = body.thumbnail_storage_path || null;
      if (
        existing.thumbnail_storage_path &&
        existing.thumbnail_storage_path !== patch.thumbnail_storage_path
      ) {
        oldPaths.push(existing.thumbnail_storage_path as string);
      }
    }

    const { data: updated, error } = await admin
      .from('content_board_cards')
      .update(patch)
      .eq('id', cardId)
      .eq('board_id', boardId)
      .select('*')
      .single();

    if (error || !updated) throw new Error(error?.message || '자료 카드 수정 실패');

    if (oldPaths.length > 0) {
      await safeRemoveStoragePathsIfUnreferenced(admin, oldPaths);
    }

    return NextResponse.json({ ok: true, card: updated }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '자료 카드 수정 오류' },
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
    const cardId = searchParams.get('cardId') || '';
    if (!cardId) {
      return NextResponse.json(
        { ok: false, message: '삭제할 카드 ID가 필요합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existing } = await admin
      .from('content_board_cards')
      .select('storage_path, thumbnail_storage_path')
      .eq('id', cardId)
      .eq('board_id', boardId)
      .maybeSingle();

    const { error } = await admin
      .from('content_board_cards')
      .delete()
      .eq('id', cardId)
      .eq('board_id', boardId);

    if (error) throw new Error(error.message);

    // 복제 보드에서 참조 중이지 않을 때만 Storage에서 안전 삭제
    if (existing) {
      await safeRemoveStoragePathsIfUnreferenced(admin, [
        existing.storage_path as string | null,
        existing.thumbnail_storage_path as string | null,
      ]);
    }

    return NextResponse.json({ ok: true }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '자료 카드 삭제 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
