import { NextResponse } from 'next/server';
import { handlePortOneWebhook } from '@/lib/server/order-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await handlePortOneWebhook({
      imp_uid: body.imp_uid ? String(body.imp_uid) : undefined,
      merchant_uid: body.merchant_uid ? String(body.merchant_uid) : undefined,
      status: body.status ? String(body.status) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json(result, { status: result.status });
    }
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '웹훅 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
