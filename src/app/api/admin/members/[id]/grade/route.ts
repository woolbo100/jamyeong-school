import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

const NO_STORE_HEADERS: Record<string, string> = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Vary: 'Cookie, Authorization',
};

/**
 * 관리자 회원 등급 수동 변경 API (general <-> student)
 * - profiles.role(관리자 권한), user_entitlements(상품 구매 권한), course_enrollments(기수 수강권)은 절대 변경하지 않습니다.
 * - 등급 부여 및 회수 시 admin_audit_logs에 감사 로그를 기록합니다.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminUser(request);
    const { id: targetUserId } = await context.params;

    if (!targetUserId || !/^[0-9a-f-]{36}$/i.test(targetUserId)) {
      return NextResponse.json(
        { ok: false, message: '올바른 회원 ID가 아닙니다.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const nextGrade = body?.member_grade;
    const reason = body?.reason ? String(body.reason).trim().slice(0, 200) : null;

    if (nextGrade !== 'general' && nextGrade !== 'student') {
      return NextResponse.json(
        { ok: false, message: "회원 등급은 'general'(일반회원) 또는 'student'(정회원)만 지정할 수 있습니다." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existing, error: fetchErr } = await admin
      .from('profiles')
      .select('id, email, name, role, member_grade')
      .eq('id', targetUserId)
      .maybeSingle();

    if (fetchErr) {
      if (fetchErr.message.includes('member_grade')) {
        return NextResponse.json(
          { ok: false, migrationPending: true, message: '회원 등급 DB 마이그레이션 적용 전입니다.' },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }
      throw new Error(fetchErr.message);
    }

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: '회원을 찾을 수 없습니다.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const prevGrade = (existing.member_grade as string) || 'general';
    if (prevGrade === nextGrade) {
      return NextResponse.json(
        { ok: true, member_grade: nextGrade, unchanged: true },
        { headers: NO_STORE_HEADERS }
      );
    }

    const { data: updated, error: updErr } = await admin
      .from('profiles')
      .update({
        member_grade: nextGrade,
        updated_at: new Date().toISOString(),
      })
      .eq('id', targetUserId)
      .select('id, member_grade')
      .single();

    if (updErr || !updated) {
      throw new Error(updErr?.message || '회원 등급 변경에 실패했습니다.');
    }

    // 등급 변경·회수 감사 로그 기록
    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: nextGrade === 'student' ? 'member.grade_grant' : 'member.grade_revoke',
      target_table: 'profiles',
      target_id: targetUserId,
      detail: {
        before_grade: prevGrade,
        after_grade: nextGrade,
        email: existing.email,
        reason,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        id: updated.id,
        member_grade: updated.member_grade,
        previous_grade: prevGrade,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { ok: false, code: err.code, message: err.message },
        { status: err.status, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '회원 등급 변경 오류' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
