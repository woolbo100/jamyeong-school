import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedServerUser(request);
    if (!user) {
      return NextResponse.json({ ok: false, message: '로그인이 필요합니다.' }, { status: 401 });
    }

    const body = await request.json();
    const lessonId = String(body.lessonId || '').trim();
    const watchedSeconds = Math.max(0, Math.floor(Number(body.watchedSeconds ?? 0)));
    const isCompleted = Boolean(body.isCompleted);

    if (!lessonId) {
      return NextResponse.json({ ok: false, message: '차시 ID가 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: lesson } = await admin
      .from('course_lessons')
      .select('id, cohort_id, playback_policy, is_published')
      .eq('id', lessonId)
      .maybeSingle();

    if (!lesson || !lesson.is_published) {
      return NextResponse.json({ ok: false, message: '차시를 찾을 수 없습니다.' }, { status: 404 });
    }

    // 해당 기수 수강권 또는 보충수강 권한 검증 (타 기수/미구매 회원 차단)
    const [{ data: profile }, { data: enrollment }, { data: makeup }] = await Promise.all([
      admin.from('profiles').select('role').eq('id', user.id).maybeSingle(),
      admin
        .from('course_enrollments')
        .select('id, valid_until')
        .eq('user_id', user.id)
        .eq('cohort_id', lesson.cohort_id)
        .eq('status', 'active')
        .maybeSingle(),
      admin
        .from('makeup_grants')
        .select('id, valid_until')
        .eq('user_id', user.id)
        .eq('target_cohort_id', lesson.cohort_id)
        .eq('status', 'active')
        .gte('valid_until', new Date().toISOString())
        .maybeSingle(),
    ]);

    const hasEnrollment = enrollment && (!enrollment.valid_until || new Date(enrollment.valid_until) >= new Date());
    const hasAccess = profile?.role === 'admin' || Boolean(hasEnrollment) || Boolean(makeup) || lesson.playback_policy === 'free_preview';

    if (!hasAccess) {
      return NextResponse.json({ ok: false, message: '해당 강의실 접근 권한이 없습니다.' }, { status: 403 });
    }

    const nowIso = new Date().toISOString();
    const { data: progress, error } = await admin
      .from('lesson_progress')
      .upsert(
        {
          user_id: user.id,
          lesson_id: lessonId,
          enrollment_id: enrollment?.id || null,
          watched_seconds: watchedSeconds,
          is_completed: isCompleted,
          completed_at: isCompleted ? nowIso : null,
          last_watched_at: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      )
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true, progress });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '학습 진도 저장 오류' },
      { status: 500 }
    );
  }
}
