import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';

/**
 * 비공개 자료/전자책/강의자료 서명 다운로드 API (60초 만료 Signed URL)
 * - 비로그인(401), 미구매/타 기수/환불 회수 회원(403) 완전 차단
 * - 파일 경로 직접 추측 접근 차단 및 다운로드 로그 기록
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedServerUser(request);
    if (!user) {
      return NextResponse.json({ ok: false, message: '로그인이 필요합니다.' }, { status: 401 });
    }

    const { id: assetId } = await context.params;
    const admin = createSupabaseAdminClient();

    const { data: asset } = await admin
      .from('delivery_assets')
      .select('id, product_id, display_name, storage_bucket, storage_path, is_active')
      .eq('id', assetId)
      .maybeSingle();

    if (!asset || !asset.is_active || !asset.storage_path) {
      return NextResponse.json({ ok: false, message: '다운로드 가능한 자료를 찾을 수 없습니다.' }, { status: 404 });
    }

    // 1) 관리자 여부 확인
    const { data: profile } = await admin.from('profiles').select('role').eq('id', user.id).maybeSingle();
    const isAdmin = profile?.role === 'admin';

    // 2) 활성 구매 권한(user_entitlements) 또는 활성 수강권(course_enrollments) 또는 보충수강(makeup_grants) 검증
    let hasAccess = isAdmin;
    let matchedOrderId: string | null = null;

    if (!hasAccess) {
      const { data: ent } = await admin
        .from('user_entitlements')
        .select('id, order_id, expires_at')
        .eq('user_id', user.id)
        .eq('product_id', asset.product_id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();

      if (ent && (!ent.expires_at || new Date(ent.expires_at) >= new Date())) {
        hasAccess = true;
        matchedOrderId = ent.order_id || null;
      }
    }

    if (!hasAccess) {
      const { data: enr } = await admin
        .from('course_enrollments')
        .select('id, order_id, valid_until')
        .eq('user_id', user.id)
        .eq('product_id', asset.product_id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();

      if (enr && (!enr.valid_until || new Date(enr.valid_until) >= new Date())) {
        hasAccess = true;
        matchedOrderId = enr.order_id || null;
      }
    }

    if (!hasAccess) {
      const { data: cohorts } = await admin
        .from('course_cohorts')
        .select('id')
        .eq('product_id', asset.product_id);

      const cohortIds = (cohorts || []).map((c) => c.id as string);
      if (cohortIds.length > 0) {
        const { data: makeup } = await admin
          .from('makeup_grants')
          .select('id, valid_until')
          .eq('user_id', user.id)
          .in('target_cohort_id', cohortIds)
          .eq('status', 'active')
          .gte('valid_until', new Date().toISOString())
          .limit(1)
          .maybeSingle();

        if (makeup) hasAccess = true;
      }
    }

    if (!hasAccess) {
      return NextResponse.json(
        { ok: false, message: '해당 자료에 대한 유효한 구매 또는 수강 권한이 없습니다.' },
        { status: 403 }
      );
    }

    // 60초 유효기간 서명 다운로드 링크 발급
    const { data: signed, error: signErr } = await admin.storage
      .from(asset.storage_bucket)
      .createSignedUrl(asset.storage_path, 60, { download: asset.display_name });

    if (signErr || !signed?.signedUrl) {
      return NextResponse.json({ ok: false, message: '서명 다운로드 링크 생성에 실패했습니다.' }, { status: 500 });
    }

    await admin.from('download_link_logs').insert({
      user_id: user.id,
      order_id: matchedOrderId,
      asset_id: asset.id,
    });

    return NextResponse.json({
      ok: true,
      url: signed.signedUrl,
      expiresInSeconds: 60,
      fileName: asset.display_name,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '자료 다운로드 오류' },
      { status: 500 }
    );
  }
}
