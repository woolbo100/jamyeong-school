import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  checkChallengeAccess,
  getKstTodayDateKey,
} from '@/lib/challenges/server';

/**
 * 챌린지 참여 등록 API
 * - 한국 시간(KST) 기준 종료일 경과 또는 종료/보관 상태에서는 신규 참여 차단
 * - 중복 참여 요청은 멱등하게 처리(이미 참여 중이면 정상 응답)
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const cleanSlug = (slug || '').trim().toLowerCase();
    const user = await getAuthenticatedServerUser(request);
    if (!user) {
      return NextResponse.json(
        { ok: false, code: 'LOGIN_REQUIRED', message: '로그인이 필요합니다.' },
        { status: 401, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: challenge } = await admin
      .from('challenges')
      .select('id, status, access_level, cohort_id, end_date')
      .eq('slug', cleanSlug)
      .maybeSingle();

    if (!challenge) {
      return NextResponse.json(
        { ok: false, message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const access = await checkChallengeAccess(admin, challenge, user);
    if (!access.allowed) {
      return NextResponse.json(
        { ok: false, message: '이 챌린지에 참여할 권한이 없습니다.' },
        { status: 403, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const kstToday = getKstTodayDateKey();
    if (challenge.status !== 'active' || kstToday > (challenge.end_date as string)) {
      return NextResponse.json(
        { ok: false, code: 'CHALLENGE_ENDED', message: '이미 종료된 챌린지는 신규 참여가 불가합니다.' },
        { status: 409, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const { error } = await admin
      .from('challenge_participants')
      .upsert(
        { challenge_id: challenge.id, user_id: user.id },
        { onConflict: 'challenge_id,user_id', ignoreDuplicates: true }
      );

    if (error) throw new Error(error.message);

    return NextResponse.json(
      { ok: true, joined: true },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 참여 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
