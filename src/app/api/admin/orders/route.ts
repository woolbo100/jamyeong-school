import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || '';
    const q = (searchParams.get('q') || '').trim();

    const admin = createSupabaseAdminClient();
    let query = admin
      .from('orders')
      .select('*, items:order_items(id, product_name, product_type, quantity, line_total)')
      .order('created_at', { ascending: false })
      .limit(100);

    if (status && status !== 'all') {
      query = query.eq('payment_status', status);
    }
    if (q) {
      query = query.or(`merchant_uid.ilike.%${q}%,buyer_name.ilike.%${q}%,buyer_email.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true, orders: data || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '주문 목록 조회 오류' }, { status: 500 });
  }
}
