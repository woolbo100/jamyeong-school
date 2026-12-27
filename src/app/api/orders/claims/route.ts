import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedServerUser(request);
    if (!user) {
      return NextResponse.json({ ok: false, message: '로그인이 필요합니다.' }, { status: 401 });
    }

    const body = await request.json();
    const orderId = String(body.orderId || '');
    const claimType = body.claimType === 'cancel' ? 'cancel' : 'refund';
    const reason = String(body.reason || '').trim();

    if (!orderId || !reason) {
      return NextResponse.json({ ok: false, message: '주문 ID와 사유가 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: order } = await admin
      .from('orders')
      .select('id, user_id')
      .eq('id', orderId)
      .maybeSingle();

    if (!order || order.user_id !== user.id) {
      return NextResponse.json({ ok: false, message: '본인 주문에 대해서만 요청할 수 있습니다.' }, { status: 403 });
    }

    const { data: claim, error } = await admin
      .from('order_claim_requests')
      .insert({
        order_id: orderId,
        user_id: user.id,
        claim_type: claimType,
        reason,
        refund_bank_name: body.refundBankName ? String(body.refundBankName) : null,
        refund_account_number: body.refundAccountNumber ? String(body.refundAccountNumber) : null,
        refund_account_holder: body.refundAccountHolder ? String(body.refundAccountHolder) : null,
      })
      .select('id, status')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ ok: true, claim });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '취소/환불 요청 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
