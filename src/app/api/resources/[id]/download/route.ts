import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';

const NO_STORE_HEADERS: Record<string, string> = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Vary: 'Cookie, Authorization',
};

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const returnUrl = body.returnUrl || `/resources`;
    const utmSource = body.utm_source || null;
    const utmCampaign = body.utm_campaign || null;
    const referrer = request.headers.get('referer') || null;

    const admin = createSupabaseAdminClient();

    // 1. 자료 조회
    const { data: resource, error: resError } = await admin
      .from('jamyung_resources')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (resError || !resource) {
      return NextResponse.json(
        { error: '자료를 찾을 수 없습니다.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // 2. 상태 확인
    if (resource.status !== 'published') {
      return NextResponse.json(
        { error: '현재 다운로드할 수 없는 상태의 자료입니다.' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    // 3. 사용자 인증 및 등급(visibility: public | member | student) 권한 검증
    const user = await getAuthenticatedServerUser(request);

    if (resource.visibility === 'member' && !user) {
      return NextResponse.json(
        {
          error: '회원 전용 자료입니다. 로그인 후 다운로드하실 수 있습니다.',
          loginRequired: true,
          redirectUrl: `/login?redirect=${encodeURIComponent(returnUrl)}`,
        },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (resource.visibility === 'student') {
      if (!user) {
        return NextResponse.json(
          {
            error: '정회원 전용 자료입니다. 로그인 후 정회원 등급을 확인해 주세요.',
            loginRequired: true,
            redirectUrl: `/login?redirect=${encodeURIComponent(returnUrl)}`,
          },
          { status: 401, headers: NO_STORE_HEADERS }
        );
      }

      const { data: profile } = await admin
        .from('profiles')
        .select('role, member_grade')
        .eq('id', user.id)
        .maybeSingle();

      const isAuthorizedStudent =
        profile?.role === 'admin' || profile?.member_grade === 'student';

      if (!isAuthorizedStudent) {
        return NextResponse.json(
          {
            error: '정회원 전용 자료입니다. 정회원 등급 회원만 다운로드할 수 있습니다.',
            gradeRequired: 'student',
          },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    // 4. 다운로드 카운트 증가
    await admin
      .from('jamyung_resources')
      .update({ download_count: (resource.download_count || 0) + 1 })
      .eq('id', id);

    // 5. 다운로드 로그 기록
    await admin.from('jamyung_resource_downloads').insert({
      resource_id: id,
      user_id: user?.id || null,
      source: 'web',
      utm_source: utmSource,
      utm_campaign: utmCampaign,
      referrer: referrer,
    });

    // 6. 비공개 스토리지 Signed URL 발급 (유효시간: 300초 = 5분)
    const { data: signedData, error: signError } = await admin.storage
      .from('jamyung-resources')
      .createSignedUrl(resource.file_path, 300, {
        download: resource.file_name || true,
      });

    if (signError || !signedData?.signedUrl) {
      if (
        typeof resource.file_path === 'string' &&
        (resource.file_path.startsWith('http://') || resource.file_path.startsWith('https://'))
      ) {
        return NextResponse.json(
          {
            success: true,
            downloadUrl: resource.file_path,
            fileName: resource.file_name,
          },
          { headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { error: '파일 다운로드 링크 생성에 실패했습니다. 관리자에게 문의해 주세요.' },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        downloadUrl: signedData.signedUrl,
        fileName: resource.file_name,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('Download API error:', error);
    return NextResponse.json(
      { error: '다운로드 처리 중 오류가 발생했습니다.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
