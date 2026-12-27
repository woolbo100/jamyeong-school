import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const { searchParams } = new URL(request.url);
    const cohortId = searchParams.get('cohortId');

    const admin = createSupabaseAdminClient();
    let query = admin
      .from('course_enrollments')
      .select('*, cohort:course_cohorts(id, cohort_code, title), product:products(id, name)')
      .order('created_at', { ascending: false });

    if (cohortId) {
      query = query.eq('cohort_id', cohortId);
    }

    const { data: enrollments, error } = await query;
    if (error) throw new Error(error.message);

    // profiles 매핑
    const userIds = [...new Set((enrollments || []).map((e) => e.user_id as string))];
    const profileMap = new Map<string, { name: string | null; email: string | null }>();
    if (userIds.length > 0) {
      const { data: profiles } = await admin
        .from('profiles')
        .select('id, name, email')
        .in('id', userIds);
      for (const p of profiles || []) {
        profileMap.set(p.id, { name: p.name, email: p.email });
      }
    }

    const enriched = (enrollments || []).map((e) => ({
      ...e,
      profile: profileMap.get(e.user_id) || { name: null, email: null },
    }));

    return NextResponse.json({ ok: true, enrollments: enriched });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '수강권 조회 오류' }, { status: 500 });
  }
}

/**
 * 수강권 단건 수동 부여 및 기존 수강생 이메일 목록 일괄 부여
 */
export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const cohortId = String(body.cohort_id || '').trim();
    const rawEmails: string[] = Array.isArray(body.emails)
      ? body.emails
      : typeof body.email === 'string'
        ? [body.email]
        : [];
    const emails = [...new Set(rawEmails.map((e) => e.trim().toLowerCase()).filter(Boolean))];
    const grantOnedayBenefit = Boolean(body.grant_oneday_benefit);
    const validUntil = body.valid_until || null;

    if (!cohortId || emails.length === 0) {
      return NextResponse.json({ ok: false, message: '기수와 최소 1개 이상의 회원 이메일이 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: cohort } = await admin
      .from('course_cohorts')
      .select('id, product_id, title')
      .eq('id', cohortId)
      .maybeSingle();

    if (!cohort) {
      return NextResponse.json({ ok: false, message: '해당 기수를 찾을 수 없습니다.' }, { status: 404 });
    }

    const { data: matchedProfiles } = await admin
      .from('profiles')
      .select('id, email')
      .in('email', emails);

    const profileByEmail = new Map((matchedProfiles || []).map((p) => [(p.email as string).toLowerCase(), p.id as string]));
    const granted: string[] = [];
    const notFound: string[] = [];

    for (const email of emails) {
      const userId = profileByEmail.get(email);
      if (!userId) {
        notFound.push(email);
        continue;
      }

      const { data: enrollment, error: enrErr } = await admin
        .from('course_enrollments')
        .upsert(
          {
            user_id: userId,
            product_id: cohort.product_id,
            cohort_id: cohort.id,
            status: 'active',
            valid_from: new Date().toISOString(),
            valid_until: validUntil,
            granted_by: adminUser.id,
            revoked_at: null,
            revoke_reason: null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,cohort_id' }
        )
        .select('id')
        .single();

      if (enrErr) continue;

      if (grantOnedayBenefit && enrollment) {
        const { count } = await admin
          .from('oneday_attendance_benefits')
          .select('id', { count: 'exact', head: true })
          .eq('source_enrollment_id', enrollment.id);

        if ((count || 0) === 0) {
          await admin.from('oneday_attendance_benefits').insert({
            user_id: userId,
            source_enrollment_id: enrollment.id,
            total_credits: 2,
            used_credits: 0,
            status: 'active',
          });
        }
      }

      granted.push(email);
    }

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: emails.length > 1 ? 'batch_grant_enrollments' : 'manual_grant_enrollment',
      target_table: 'course_enrollments',
      target_id: cohortId,
      detail: { granted_count: granted.length, not_found_count: notFound.length, grant_oneday_benefit: grantOnedayBenefit },
    });

    return NextResponse.json({
      ok: true,
      grantedCount: granted.length,
      granted,
      notFound,
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '수강권 부여 오류' }, { status: 500 });
  }
}

/**
 * 수강권 상태 변경 (회수 / 재활성화 / 기간 변경)
 */
export async function PATCH(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const enrollmentId = String(body.id || '').trim();
    const status = String(body.status || '');
    const reason = body.reason ? String(body.reason).trim() : null;

    if (!enrollmentId || !['active', 'paused', 'expired', 'revoked'].includes(status)) {
      return NextResponse.json({ ok: false, message: '올바른 수강권 ID와 상태가 필요합니다.' }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('course_enrollments')
      .update({
        status,
        revoked_at: status === 'revoked' ? nowIso : null,
        revoke_reason: status === 'revoked' ? (reason || '관리자 수동 회수') : null,
        updated_at: nowIso,
      })
      .eq('id', enrollmentId)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: status === 'revoked' ? 'revoke_enrollment' : 'update_enrollment_status',
      target_table: 'course_enrollments',
      target_id: enrollmentId,
      detail: { status, reason },
    });

    return NextResponse.json({ ok: true, enrollment: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '수강권 변경 오류' }, { status: 500 });
  }
}
