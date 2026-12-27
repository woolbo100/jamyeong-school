import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminUser(request);
    const { id } = await context.params;

    const admin = createSupabaseAdminClient();
    const [{ data: order, error }, { data: items }, { data: payments }, { data: claims }] = await Promise.all([
      admin.from('orders').select('*').eq('id', id).maybeSingle(),
      admin.from('order_items').select('*').eq('order_id', id).order('created_at', { ascending: true }),
      admin.from('payments').select('*').eq('order_id', id).order('created_at', { ascending: false }),
      admin.from('order_claim_requests').select('*').eq('order_id', id).order('created_at', { ascending: false }),
    ]);

    if (error) throw new Error(error.message);
    if (!order) {
      return NextResponse.json({ ok: false, message: '주문을 찾을 수 없습니다.' }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      order,
      items: items || [],
      payments: payments || [],
      claims: claims || [],
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '주문 상세 조회 오류' }, { status: 500 });
  }
}
