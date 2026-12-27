import { NextResponse } from 'next/server';
import { getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import { validateCouponForOrder } from '@/lib/server/coupon-service';

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedServerUser(request);
    const body = await request.json();

    const result = await validateCouponForOrder({
      couponCode: body.couponCode,
      userCouponId: body.userCouponId,
      userId: user?.id ?? null,
      subtotalAmount: Number(body.subtotalAmount || 0),
      productIds: Array.isArray(body.productIds) ? body.productIds : [],
      productTypes: Array.isArray(body.productTypes) ? body.productTypes : [],
      hasSaleItem: Boolean(body.hasSaleItem),
    });

    if (!result.valid) {
      return NextResponse.json({ ok: false, message: result.reason }, { status: 400 });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '쿠폰 검증 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
