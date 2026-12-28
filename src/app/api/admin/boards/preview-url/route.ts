import { NextResponse } from 'next/server';
import { fetchSafeUrlPreview } from '@/lib/boards/url-preview';
import { PRIVATE_NO_STORE_HEADERS, requireAdminUser } from '@/lib/boards/server';

export async function POST(request: Request) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const url = String(body.url || '').trim();
    if (!url) {
      return NextResponse.json(
        { ok: false, message: '미리보기할 URL을 입력해 주세요.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const preview = await fetchSafeUrlPreview(url);
    return NextResponse.json(
      { ok: true, preview },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        fallbackManual: true,
        message:
          err instanceof Error
            ? `${err.message} — 제목과 썸네일을 직접 입력해 등록할 수 있습니다.`
            : '자동 미리보기에 실패했습니다. 수동으로 입력해 주세요.',
      },
      { status: 422, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
