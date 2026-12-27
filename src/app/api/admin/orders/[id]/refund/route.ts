import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { cancelOrRefundOrder } from '@/lib/server/order-service';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminUser(request);
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const reason = String(body.reason || '관리자 취소/환불 처리');
    const refundAmount = body.refundAmount !== undefined && body.refundAmount !== null && body.refundAmount !== ''
      ? Number(body.refundAmount)
      : undefined;
    const revokeEntitlements = typeof body.revokeEntitlements === 'boolean'
      ? body.revokeEntitlements
      : undefined;

    const result = await cancelOrRefundOrder({
      orderId: id,
      adminUserId: adminUser.id,
      reason,
      refundAmount,
      revokeEntitlements,
    });
    if (!result.ok) {
      return NextResponse.json(result, { status: result.status });
    }
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '환불 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
