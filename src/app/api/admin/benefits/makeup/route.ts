import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();

    const { data: grants, error } = await admin
      .from('makeup_grants')
      .select('*, target_cohort:course_cohorts(id, cohort_code, title, is_makeup_eligible)')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw new Error(error.message);

    const userIds = [...new Set((grants || []).map((g) => g.user_id as string))];
    const profileMap = new Map<string, { name: string | null; email: string | null }>();
    if (userIds.length > 0) {
      const { data: profiles } = await admin.from('profiles').select('id, name, email').in('id', userIds);
      for (const p of profiles || []) profileMap.set(p.id, { name: p.name, email: p.email });
    }

    return NextResponse.json({
      ok: true,
      grants: (grants || []).map((g) => ({ ...g, profile: profileMap.get(g.user_id) || { name: null, email: null } })),
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '보충 수강 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const sourceEnrollmentId = String(body.source_enrollment_id || '').trim();
    const targetCohortId = String(body.target_cohort_id || '').trim();
    const validUntil = String(body.valid_until || '').trim();
    const reason = String(body.reason || '').trim();

    if (!sourceEnrollmentId || !targetCohortId || !validUntil || !reason) {
      return NextResponse.json({ ok: false, message: '원본 수강권, 보충 기수, 만료일, 부여 사유는 모두 필수입니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const [{ data: enrollment }, { data: targetCohort }] = await Promise.all([
      admin.from('course_enrollments').select('id, user_id, product_id, status').eq('id', sourceEnrollmentId).maybeSingle(),
      admin.from('course_cohorts').select('id, product_id, is_makeup_eligible, title').eq('id', targetCohortId).maybeSingle(),
    ]);

    if (!enrollment) {
      return NextResponse.json({ ok: false, message: '원본 수강권을 찾을 수 없습니다.' }, { status: 404 });
    }
    if (!targetCohort || !targetCohort.is_makeup_eligible) {
      return NextResponse.json({ ok: false, message: '보충 수강이 허용되지 않은 기수입니다.' }, { status: 400 });
    }
    if (enrollment.product_id !== targetCohort.product_id) {
      return NextResponse.json({ ok: false, message: '동일한 강의 과정의 기수로만 보충 수강을 부여할 수 있습니다.' }, { status: 400 });
    }

    const { data, error } = await admin
      .from('makeup_grants')
      .upsert(
        {
          user_id: enrollment.user_id,
          source_enrollment_id: enrollment.id,
          target_cohort_id: targetCohort.id,
          status: 'active',
          valid_from: new Date().toISOString(),
          valid_until: new Date(validUntil).toISOString(),
          reason,
          granted_by: adminUser.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,target_cohort_id' }
      )
      .select('*, target_cohort:course_cohorts(id, cohort_code, title, is_makeup_eligible)')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'grant_makeup_access',
      target_table: 'makeup_grants',
      target_id: data.id,
      detail: { user_id: enrollment.user_id, target_cohort_id: targetCohort.id, valid_until: validUntil, reason },
    });

    return NextResponse.json({ ok: true, grant: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '보충 수강 부여 오류' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const id = String(body.id || '').trim();
    const status = String(body.status || '');
    const reason = String(body.reason || '').trim() || '관리자 상태 변경';

    if (!id || !['active', 'expired', 'revoked'].includes(status)) {
      return NextResponse.json({ ok: false, message: '올바른 보충 수강 ID와 상태가 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('makeup_grants')
      .update({ status, reason, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'update_makeup_grant_status',
      target_table: 'makeup_grants',
      target_id: id,
      detail: { status, reason },
    });

    return NextResponse.json({ ok: true, grant: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '보충 수강 변경 오류' }, { status: 500 });
  }
}
