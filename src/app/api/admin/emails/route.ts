import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || '';

    const admin = createSupabaseAdminClient();
    let query = admin
      .from('email_outbox')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true, emails: data || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '이메일 Outbox 조회 오류' }, { status: 500 });
  }
}

/**
 * Outbox 큐 상태 관리 (재시도 대기 전환 / 발송 취소)
 * 주의: 실제 외부 이메일 발송은 수행하지 않고 DB 큐 상태만 안전하게 전환합니다.
 */
export async function PATCH(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const id = String(body.id || '').trim();
    const nextStatus = body.status === 'cancelled' ? 'cancelled' : body.status === 'pending' ? 'pending' : '';

    if (!id || !nextStatus) {
      return NextResponse.json({ ok: false, message: '올바른 Outbox ID와 상태(pending/cancelled)가 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('email_outbox')
      .update({
        status: nextStatus,
        next_retry_at: nextStatus === 'pending' ? new Date().toISOString() : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'update_email_outbox_status',
      target_table: 'email_outbox',
      target_id: id,
      detail: { status: nextStatus },
    });

    return NextResponse.json({ ok: true, email: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '이메일 Outbox 상태 변경 오류' }, { status: 500 });
  }
}
