import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  createSignedBoardAssetUrl,
  isSafeBoardStoragePath,
  PRIVATE_NO_STORE_HEADERS,
  requireAdminUser,
  safeRemoveStoragePathsIfUnreferenced,
  writeAdminAuditLog,
} from '@/lib/boards/server';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const admin = createSupabaseAdminClient();

    const [{ data: board, error }, { data: cols }, { data: cards }, { data: cohorts }] =
      await Promise.all([
        admin
          .from('content_boards')
          .select('*, cohort:course_cohorts(id, title, cohort_code)')
          .eq('id', id)
          .maybeSingle(),
        admin
          .from('content_board_columns')
          .select('*')
          .eq('board_id', id)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        admin
          .from('content_board_cards')
          .select('*')
          .eq('board_id', id)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        admin
          .from('course_cohorts')
          .select('id, title, cohort_code, status')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

    if (error) throw new Error(error.message);
    if (!board) {
      return NextResponse.json(
        { ok: false, message: '보드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const bgImageUrl = await createSignedBoardAssetUrl(admin, board.bg_image_path, 300);

    const enrichedCards = await Promise.all(
      (cards || []).map(async (c) => {
        let previewThumb = c.thumbnail_url as string | null;
        if (!previewThumb && c.thumbnail_storage_path) {
          previewThumb = await createSignedBoardAssetUrl(admin, c.thumbnail_storage_path as string, 300);
        }
        if (!previewThumb && c.card_type === 'image' && c.storage_path) {
          previewThumb = await createSignedBoardAssetUrl(admin, c.storage_path as string, 300);
        }
        return {
          ...c,
          has_file: Boolean(c.storage_path),
          preview_thumbnail_url: previewThumb,
        };
      })
    );

    const columns = (cols || []).map((col) => ({
      ...col,
      cards: enrichedCards.filter((c) => c.column_id === col.id),
    }));

    return NextResponse.json(
      {
        ok: true,
        board: {
          ...board,
          cohort: Array.isArray(board.cohort) ? board.cohort[0] : board.cohort,
          bg_image_url: bgImageUrl,
          columns,
        },
        cohorts: cohorts || [],
      },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 상세 조회 오류' },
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
    const { id } = await context.params;
    const body = await request.json();
    const admin = createSupabaseAdminClient();

    const { data: existing } = await admin
      .from('content_boards')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: '보드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) patch.title = String(body.title).trim();
    if (body.description !== undefined) {
      patch.description = body.description ? String(body.description).trim() : null;
    }
    if (body.slug !== undefined) {
      const cleanSlug = String(body.slug).trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(cleanSlug)) {
        return NextResponse.json(
          { ok: false, message: '고유 주소(slug) 형식이 올바르지 않습니다.' },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      patch.slug = cleanSlug;
    }
    if (body.purpose_type !== undefined) patch.purpose_type = body.purpose_type;
    if (body.access_level !== undefined) patch.access_level = body.access_level;
    if (body.cohort_id !== undefined) patch.cohort_id = body.cohort_id || null;
    if (body.status !== undefined) patch.status = body.status;
    if (body.bg_color !== undefined) {
      if (!/^#[0-9A-Fa-f]{6}$/.test(String(body.bg_color))) {
        return NextResponse.json(
          { ok: false, message: '배경색은 #RRGGBB 형식이어야 합니다.' },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      patch.bg_color = String(body.bg_color);
    }

    let oldBgToCheck: string | null = null;
    if (body.bg_image_path !== undefined) {
      if (body.bg_image_path === null || body.bg_image_path === '') {
        patch.bg_image_path = null;
        if (existing.bg_image_path) oldBgToCheck = existing.bg_image_path as string;
      } else if (isSafeBoardStoragePath(body.bg_image_path)) {
        patch.bg_image_path = body.bg_image_path;
        if (existing.bg_image_path && existing.bg_image_path !== body.bg_image_path) {
          oldBgToCheck = existing.bg_image_path as string;
        }
      } else {
        return NextResponse.json(
          { ok: false, message: '허용되지 않은 배경 이미지 경로입니다.' },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
    }

    const nextAccess = (patch.access_level ?? existing.access_level) as string;
    const nextCohort = patch.cohort_id !== undefined ? patch.cohort_id : existing.cohort_id;
    if (nextAccess === 'cohort' && !nextCohort) {
      return NextResponse.json(
        { ok: false, message: '기수 전용 보드는 기수를 반드시 선택해야 합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const { data: updated, error } = await admin
      .from('content_boards')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { ok: false, message: '이미 사용 중인 고유 주소(slug)입니다.' },
          { status: 409, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error.message);
    }

    if (oldBgToCheck) {
      await safeRemoveStoragePathsIfUnreferenced(admin, [oldBgToCheck]);
    }

    await writeAdminAuditLog({
      actorId: guard.user.id,
      action: 'content_board.update',
      targetType: 'content_board',
      targetId: id,
      beforeState: { title: existing.title, status: existing.status, access_level: existing.access_level },
      afterState: { title: updated.title, status: updated.status, access_level: updated.access_level },
    });

    return NextResponse.json({ ok: true, board: updated }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 수정 오류' },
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
    const { id } = await context.params;
    const admin = createSupabaseAdminClient();

    const [{ data: existing }, { data: cards }] = await Promise.all([
      admin.from('content_boards').select('id, title, slug, bg_image_path').eq('id', id).maybeSingle(),
      admin
        .from('content_board_cards')
        .select('storage_path, thumbnail_storage_path')
        .eq('board_id', id),
    ]);

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: '보드를 찾을 수 없습니다.' },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const candidatePaths: Array<string | null | undefined> = [existing.bg_image_path as string | null];
    for (const c of cards || []) {
      candidatePaths.push(c.storage_path as string | null);
      candidatePaths.push(c.thumbnail_storage_path as string | null);
    }

    const { error } = await admin.from('content_boards').delete().eq('id', id);
    if (error) throw new Error(error.message);

    // 다른 복제 보드에서 참조하지 않는 파일만 Storage에서 안전 삭제
    await safeRemoveStoragePathsIfUnreferenced(admin, candidatePaths);

    await writeAdminAuditLog({
      actorId: guard.user.id,
      action: 'content_board.delete',
      targetType: 'content_board',
      targetId: id,
      beforeState: { title: existing.title, slug: existing.slug },
    });

    return NextResponse.json({ ok: true }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '보드 삭제 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
