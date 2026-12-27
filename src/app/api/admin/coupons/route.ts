import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('coupons')
      .select('*')
      .eq('is_archived', false)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, coupons: data || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '쿠폰 목록 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const name = String(body.name || '').trim();
    const code = body.code ? String(body.code).trim().toUpperCase() : null;
    const discountType = body.discount_type === 'percent' ? 'percent' : 'fixed';
    const discountValue = Number(body.discount_value ?? 0);

    if (!name || Number.isNaN(discountValue) || discountValue <= 0) {
      return NextResponse.json({ ok: false, message: '쿠폰명과 0보다 큰 할인 금액/비율이 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('coupons')
      .insert({
        name,
        code,
        description: body.description ? String(body.description).trim() : null,
        discount_type: discountType,
        discount_value: discountValue,
        max_discount_amount: body.max_discount_amount ? Number(body.max_discount_amount) : null,
        min_order_amount: Number(body.min_order_amount ?? 0),
        issue_type: body.issue_type || 'code',
        target_audience: body.target_audience || 'member',
        apply_scope: body.apply_scope || 'all',
        per_user_limit: Number(body.per_user_limit ?? 1),
        starts_at: body.starts_at || null,
        ends_at: body.ends_at || null,
        is_active: body.is_active !== false,
        created_by: adminUser.id,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'create_coupon',
      target_table: 'coupons',
      target_id: data.id,
      detail: { name, code, discount_type: discountType, discount_value: discountValue },
    });

    return NextResponse.json({ ok: true, coupon: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '쿠폰 생성 오류' }, { status: 500 });
  }
}
