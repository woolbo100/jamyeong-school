import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { confirmBankTransferDeposit } from '@/lib/server/order-service';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminUser(request);
    const { id } = await context.params;
    const result = await confirmBankTransferDeposit(id, adminUser.id);
    if (!result.ok) {
      return NextResponse.json(result, { status: result.status });
    }
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '입금 확인 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
