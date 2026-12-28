import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  checkChallengeAccess,
  getKstTodayDateKey,
  isValidDateKey,
} from '@/lib/challenges/server';

async function validateCheckinRequest(
  request: Request,
  slug: string,
  missionDate: unknown
) {
  const user = await getAuthenticatedServerUser(request);
  if (!user) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, message: '로그인이 필요합니다.' },
        { status: 401, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  if (!isValidDateKey(missionDate)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, message: '올바른 날짜 형식(YYYY-MM-DD)이 아닙니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: challenge } = await admin
    .from('challenges')
    .select('id, status, access_level, cohort_id, start_date, end_date, allow_past_checkin')
    .eq('slug', slug.trim().toLowerCase())
    .maybeSingle();

  if (!challenge) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  const access = await checkChallengeAccess(admin, challenge, user);
  if (!access.allowed) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, message: '이 챌린지에 접근할 권한이 없습니다.' },
        { status: 403, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  const kstToday = getKstTodayDateKey();
  if (challenge.status !== 'active' || kstToday > (challenge.end_date as string)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, code: 'CHALLENGE_ENDED', message: '종료된 챌린지의 완료 기록은 변경할 수 없습니다.' },
        { status: 409, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  // 실제 참여 등록된 회원인지 확인 (DB 복합 FK + API 이중 검증)
  const { data: participant } = await admin
    .from('challenge_participants')
    .select('id')
    .eq('challenge_id', challenge.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!participant) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, code: 'NOT_JOINED', message: '먼저 챌린지 참여하기를 완료해 주세요.' },
        { status: 403, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  if (missionDate < (challenge.start_date as string) || missionDate > (challenge.end_date as string)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, code: 'OUT_OF_RANGE', message: '챌린지 기간 내의 날짜만 체크할 수 있습니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  if (missionDate > kstToday) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, code: 'FUTURE_DATE_BLOCKED', message: '미래 날짜의 미션은 미리 완료 체크할 수 없습니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  if (!challenge.allow_past_checkin && missionDate < kstToday) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, code: 'PAST_DATE_BLOCKED', message: '이 챌린지는 당일(오늘) 미션만 완료 체크 및 취소가 가능합니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }

  return { ok: true as const, admin, user, challenge, missionDate };
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await request.json().catch(() => ({}));
    const check = await validateCheckinRequest(request, slug, body?.mission_date);
    if (!check.ok) return check.response;

    const { error } = await check.admin.from('challenge_checkins').upsert(
      {
        challenge_id: check.challenge.id,
        user_id: check.user.id,
        mission_date: check.missionDate,
      },
      { onConflict: 'challenge_id,user_id,mission_date', ignoreDuplicates: true }
    );

    if (error) throw new Error(error.message);

    return NextResponse.json(
      { ok: true, checked: true, mission_date: check.missionDate },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '완료 체크 처리 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const missionDate = searchParams.get('mission_date');
    const check = await validateCheckinRequest(request, slug, missionDate);
    if (!check.ok) return check.response;

    const { error } = await check.admin
      .from('challenge_checkins')
      .delete()
      .eq('challenge_id', check.challenge.id)
      .eq('user_id', check.user.id)
      .eq('mission_date', check.missionDate);

    if (error) throw new Error(error.message);

    return NextResponse.json(
      { ok: true, checked: false, mission_date: check.missionDate },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '완료 체크 취소 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
