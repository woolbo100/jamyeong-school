import { NextResponse } from 'next/server';
import { getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import { completePortOnePayment } from '@/lib/server/order-service';

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedServerUser(request);
    const body = await request.json();

    if (!body.impUid || !body.merchantUid) {
      return NextResponse.json({ ok: false, message: 'impUid와 merchantUid가 필요합니다.' }, { status: 400 });
    }

    const result = await completePortOnePayment({
      impUid: String(body.impUid),
      merchantUid: String(body.merchantUid),
      userId: user?.id ?? null,
    });

    if (!result.ok) {
      return NextResponse.json(result, { status: result.status });
    }
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '결제 검증 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
