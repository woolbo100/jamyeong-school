import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const { searchParams } = new URL(request.url);
    const cohortId = searchParams.get('cohortId');

    const admin = createSupabaseAdminClient();
    if (!cohortId) {
      return NextResponse.json({ ok: true, modules: [], lessons: [] });
    }

    const [{ data: modules, error: mErr }, { data: lessons, error: lErr }] = await Promise.all([
      admin.from('course_modules').select('*').eq('cohort_id', cohortId).order('sort_order', { ascending: true }),
      admin.from('course_lessons').select('*').eq('cohort_id', cohortId).order('sort_order', { ascending: true }),
    ]);

    if (mErr) throw new Error(mErr.message);
    if (lErr) throw new Error(lErr.message);

    return NextResponse.json({ ok: true, modules: modules || [], lessons: lessons || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '커리큘럼 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();
    const kind = body.kind === 'lesson' ? 'lesson' : 'module';
    const admin = createSupabaseAdminClient();

    if (kind === 'module') {
      const cohortId = String(body.cohort_id || '').trim();
      const title = String(body.title || '').trim();
      if (!cohortId || !title) {
        return NextResponse.json({ ok: false, message: '기수와 모듈(주차) 제목이 필요합니다.' }, { status: 400 });
      }
      const { data, error } = await admin
        .from('course_modules')
        .insert({
          cohort_id: cohortId,
          title,
          description: body.description ? String(body.description).trim() : null,
          sort_order: Number(body.sort_order ?? 100),
          is_published: body.is_published !== false,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);

      await admin.from('admin_audit_logs').insert({
        actor_user_id: adminUser.id,
        action: 'create_course_module',
        target_table: 'course_modules',
        target_id: data.id,
        detail: { cohort_id: cohortId, title },
      });
      return NextResponse.json({ ok: true, module: data });
    }

    // lesson
    const moduleId = String(body.module_id || '').trim();
    const cohortId = String(body.cohort_id || '').trim();
    const title = String(body.title || '').trim();
    const videoId = String(body.video_id || '').trim();
    const videoProvider = String(body.video_provider || 'youtube_unlisted');

    if (!moduleId || !cohortId || !title || !videoId) {
      return NextResponse.json({ ok: false, message: '모듈, 기수, 차시명, 영상 ID/주소는 필수입니다.' }, { status: 400 });
    }

    const { data, error } = await admin
      .from('course_lessons')
      .insert({
        module_id: moduleId,
        cohort_id: cohortId,
        title,
        summary: body.summary ? String(body.summary).trim() : null,
        video_provider: videoProvider,
        video_id: videoId,
        playback_policy: body.playback_policy === 'free_preview' ? 'free_preview' : 'enrolled_only',
        sort_order: Number(body.sort_order ?? 100),
        is_published: body.is_published !== false,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'create_course_lesson',
      target_table: 'course_lessons',
      target_id: data.id,
      detail: { cohort_id: cohortId, module_id: moduleId, title, video_provider: videoProvider },
    });

    return NextResponse.json({ ok: true, lesson: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '커리큘럼 등록 오류' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();
    const kind = body.kind === 'lesson' ? 'lesson' : 'module';
    const id = String(body.id || '').trim();
    if (!id) return NextResponse.json({ ok: false, message: 'ID가 필요합니다.' }, { status: 400 });

    const table = kind === 'lesson' ? 'course_lessons' : 'course_modules';
    const allowed = kind === 'lesson'
      ? ['title', 'summary', 'video_provider', 'video_id', 'playback_policy', 'sort_order', 'is_published']
      : ['title', 'description', 'sort_order', 'is_published'];

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const k of allowed) {
      if (k in body) patch[k] = body[k];
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.from(table).update(patch).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: `update_${table}`,
      target_table: table,
      target_id: id,
      detail: patch,
    });

    return NextResponse.json({ ok: true, item: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '커리큘럼 수정 오류' }, { status: 500 });
  }
}
