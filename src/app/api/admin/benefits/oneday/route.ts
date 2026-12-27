import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();

    const [{ data: benefits, error }, { data: logs }] = await Promise.all([
      admin.from('oneday_attendance_benefits').select('*').order('created_at', { ascending: false }).limit(100),
      admin.from('oneday_attendance_logs').select('*').order('attended_at', { ascending: false }).limit(100),
    ]);

    if (error) throw new Error(error.message);

    const userIds = [...new Set((benefits || []).map((b) => b.user_id as string))];
    const profileMap = new Map<string, { name: string | null; email: string | null }>();
    if (userIds.length > 0) {
      const { data: profiles } = await admin.from('profiles').select('id, name, email').in('id', userIds);
      for (const p of profiles || []) profileMap.set(p.id, { name: p.name, email: p.email });
    }

    return NextResponse.json({
      ok: true,
      benefits: (benefits || []).map((b) => ({
        ...b,
        remaining_credits: Math.max(0, Number(b.total_credits) - Number(b.used_credits)),
        profile: profileMap.get(b.user_id) || { name: null, email: null },
      })),
      logs: logs || [],
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '원데이 혜택 조회 오류' }, { status: 500 });
  }
}

/**
 * 원데이 2회 참석 혜택 수동 부여
 */
export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const email = String(body.email || '').trim().toLowerCase();
    const totalCredits = Number(body.total_credits ?? 2);
    const reason = String(body.reason || '').trim() || '관리자 수동 부여';

    if (!email || Number.isNaN(totalCredits) || totalCredits < 1) {
      return NextResponse.json({ ok: false, message: '회원 이메일과 1회 이상의 부여 횟수가 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin.from('profiles').select('id, email').eq('email', email).maybeSingle();
    if (!profile) {
      return NextResponse.json({ ok: false, message: '해당 이메일의 회원을 찾을 수 없습니다.' }, { status: 404 });
    }

    const { data, error } = await admin
      .from('oneday_attendance_benefits')
      .insert({
        user_id: profile.id,
        total_credits: totalCredits,
        used_credits: 0,
        status: 'active',
        expires_at: body.expires_at ? new Date(body.expires_at).toISOString() : null,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'grant_oneday_benefit',
      target_table: 'oneday_attendance_benefits',
      target_id: data.id,
      detail: { email, total_credits: totalCredits, reason },
    });

    return NextResponse.json({ ok: true, benefit: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '원데이 혜택 부여 오류' }, { status: 500 });
  }
}

/**
 * 원데이 참석 차감(use), 취소/복구(restore), 수동 조정(revoke)
 * - 동일 원데이 중복 차감 방지
 * - 낙관적 동시성 제어(eq('used_credits', currentUsed))로 음수/초과 차감 차단
 */
export async function PATCH(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const benefitId = String(body.id || '').trim();
    const action = String(body.action || '');
    const onedayTitle = String(body.oneday_title || '').trim();
    const reason = String(body.reason || '').trim();

    if (!benefitId || !['use', 'restore', 'revoke'].includes(action)) {
      return NextResponse.json({ ok: false, message: '올바른 혜택 ID와 작업(use/restore/revoke)이 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: benefit } = await admin
      .from('oneday_attendance_benefits')
      .select('*')
      .eq('id', benefitId)
      .maybeSingle();

    if (!benefit) {
      return NextResponse.json({ ok: false, message: '원데이 혜택을 찾을 수 없습니다.' }, { status: 404 });
    }

    const currentUsed = Number(benefit.used_credits);
    const totalCredits = Number(benefit.total_credits);
    const nowIso = new Date().toISOString();

    if (action === 'use') {
      if (benefit.status !== 'active' || currentUsed >= totalCredits) {
        return NextResponse.json({ ok: false, message: '사용 가능한 잔여 원데이 참석권이 없습니다.' }, { status: 400 });
      }
      if (!onedayTitle) {
        return NextResponse.json({ ok: false, message: '참석한 원데이 클래스명을 입력해 주세요.' }, { status: 400 });
      }

      // 동일 원데이 참석 건 중복 차감 방지 (동일 benefit_id + 동일 원데이 제목)
      const { count: dupCount } = await admin
        .from('oneday_attendance_logs')
        .select('id', { count: 'exact', head: true })
        .eq('benefit_id', benefitId)
        .eq('oneday_title', onedayTitle)
        .not('memo', 'ilike', '[취소/복구]%');

      if ((dupCount || 0) > 0) {
        return NextResponse.json({ ok: false, message: '이미 동일한 원데이 클래스 참석이 차감되어 있습니다.' }, { status: 409 });
      }

      const nextUsed = currentUsed + 1;
      const nextStatus = nextUsed >= totalCredits ? 'exhausted' : 'active';

      // 낙관적 동시성 검증: currentUsed가 변하지 않았을 때만 차감
      const { data: updated, error: updErr } = await admin
        .from('oneday_attendance_benefits')
        .update({ used_credits: nextUsed, status: nextStatus, updated_at: nowIso })
        .eq('id', benefitId)
        .eq('used_credits', currentUsed)
        .select('*')
        .maybeSingle();

      if (updErr || !updated) {
        return NextResponse.json({ ok: false, message: '동시 요청이 감지되었습니다. 새로고침 후 다시 시도해 주세요.' }, { status: 409 });
      }

      await admin.from('oneday_attendance_logs').insert({
        benefit_id: benefitId,
        user_id: benefit.user_id,
        oneday_product_id: body.oneday_product_id || null,
        oneday_title: onedayTitle,
        checked_by: adminUser.id,
        memo: reason || '관리자 참석 차감',
      });

      await admin.from('admin_audit_logs').insert({
        actor_user_id: adminUser.id,
        action: 'use_oneday_credit',
        target_table: 'oneday_attendance_benefits',
        target_id: benefitId,
        detail: { oneday_title: onedayTitle, prev_used: currentUsed, next_used: nextUsed, reason },
      });

      return NextResponse.json({ ok: true, benefit: updated });
    }

    if (action === 'restore') {
      if (currentUsed <= 0) {
        return NextResponse.json({ ok: false, message: '복구할 사용 내역이 없습니다.' }, { status: 400 });
      }
      if (!reason) {
        return NextResponse.json({ ok: false, message: '복구 사유를 입력해 주세요.' }, { status: 400 });
      }

      const nextUsed = currentUsed - 1;
      const { data: updated, error: updErr } = await admin
        .from('oneday_attendance_benefits')
        .update({ used_credits: nextUsed, status: 'active', updated_at: nowIso })
        .eq('id', benefitId)
        .eq('used_credits', currentUsed)
        .select('*')
        .maybeSingle();

      if (updErr || !updated) {
        return NextResponse.json({ ok: false, message: '동시 요청이 감지되었습니다. 다시 시도해 주세요.' }, { status: 409 });
      }

      await admin.from('oneday_attendance_logs').insert({
        benefit_id: benefitId,
        user_id: benefit.user_id,
        oneday_title: onedayTitle || '참석 취소 복구',
        checked_by: adminUser.id,
        memo: `[취소/복구] ${reason}`,
      });

      await admin.from('admin_audit_logs').insert({
        actor_user_id: adminUser.id,
        action: 'restore_oneday_credit',
        target_table: 'oneday_attendance_benefits',
        target_id: benefitId,
        detail: { prev_used: currentUsed, next_used: nextUsed, reason },
      });

      return NextResponse.json({ ok: true, benefit: updated });
    }

    // revoke
    if (!reason) {
      return NextResponse.json({ ok: false, message: '회수 사유를 입력해 주세요.' }, { status: 400 });
    }
    const { data: revoked, error: revErr } = await admin
      .from('oneday_attendance_benefits')
      .update({ status: 'revoked', updated_at: nowIso })
      .eq('id', benefitId)
      .select('*')
      .single();

    if (revErr) throw new Error(revErr.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'revoke_oneday_benefit',
      target_table: 'oneday_attendance_benefits',
      target_id: benefitId,
      detail: { reason },
    });

    return NextResponse.json({ ok: true, benefit: revoked });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '원데이 혜택 처리 오류' }, { status: 500 });
  }
}
