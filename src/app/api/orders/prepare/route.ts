import { NextResponse } from 'next/server';
import { getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import { prepareOrder } from '@/lib/server/order-service';

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedServerUser(request);
    const body = await request.json();

    if (!body.buyerName || !body.buyerEmail) {
      return NextResponse.json({ ok: false, message: '구매자 이름과 이메일은 필수입니다.' }, { status: 400 });
    }

    const result = await prepareOrder({
      userId: user?.id ?? null,
      buyerName: String(body.buyerName),
      buyerEmail: String(body.buyerEmail),
      buyerPhone: body.buyerPhone ? String(body.buyerPhone) : null,
      paymentMethod: body.paymentMethod === 'bank_transfer_manual'
        ? 'bank_transfer_manual'
        : body.paymentMethod === 'easy_pay'
          ? 'easy_pay'
          : 'card',
      items: Array.isArray(body.items) ? body.items : [],
      couponCode: body.couponCode ? String(body.couponCode) : undefined,
      userCouponId: body.userCouponId ? String(body.userCouponId) : undefined,
      affiliateCode: body.affiliateCode ? String(body.affiliateCode) : null,
      depositorName: body.depositorName ? String(body.depositorName) : null,
    });

    if (!result.ok) {
      return NextResponse.json(result, { status: result.status });
    }
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '주문 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
