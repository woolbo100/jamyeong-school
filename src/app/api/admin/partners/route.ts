import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('affiliate_partners')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, partners: data || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '추천인 목록 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const partnerCode = String(body.partner_code || '').trim().toUpperCase();
    const name = String(body.name || '').trim();
    const commissionRate = Number(body.commission_rate ?? 10);

    if (!partnerCode || !name || Number.isNaN(commissionRate) || commissionRate < 0 || commissionRate > 100) {
      return NextResponse.json({ ok: false, message: '추천 코드, 이름, 올바른 수수료율(0~100%)이 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('affiliate_partners')
      .insert({
        partner_code: partnerCode,
        name,
        email: body.email ? String(body.email).trim().toLowerCase() : null,
        commission_rate: commissionRate,
        status: 'active',
        bank_name: body.bank_name ? String(body.bank_name).trim() : null,
        bank_account: body.bank_account ? String(body.bank_account).trim() : null,
        account_holder: body.account_holder ? String(body.account_holder).trim() : null,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'create_affiliate_partner',
      target_table: 'affiliate_partners',
      target_id: data.id,
      detail: { partner_code: partnerCode, name, commission_rate: commissionRate },
    });

    return NextResponse.json({ ok: true, partner: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '추천인 등록 오류' }, { status: 500 });
  }
}
