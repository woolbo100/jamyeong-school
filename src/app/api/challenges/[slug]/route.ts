import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  checkChallengeAccess,
  getKstTodayDateKey,
} from '@/lib/challenges/server';
import {
  computeChallengeProgress,
  enumerateDateKeys,
  type ChallengeDayItem,
  type StudentChallengePayload,
} from '@/lib/challenges/types';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const cleanSlug = (slug || '').trim().toLowerCase();
    if (!cleanSlug) {
      return NextResponse.json(
        { ok: false, message: '챌린지 주소가 올바르지 않습니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const user = await getAuthenticatedServerUser(request);
    const admin = createSupabaseAdminClient();

    const { data: challenge, error } = await admin
      .from('challenges')
      .select(
        'id, slug, title, description, start_date, end_date, mission_mode, default_mission_title, default_mission_description, access_level, cohort_id, allow_past_checkin, completion_threshold_percent, status, cohort:course_cohorts(title)'
      )
      .eq('slug', cleanSlug)
      .maybeSingle();

    if (error) {
      if (error.message.includes('challenges')) {
        return NextResponse.json(
          { ok: false, migrationPending: true, message: '챌린지 DB 마이그레이션 적용 전입니다.' },
          { status: 503, headers: CHALLENGE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error.message);
    }

    if (!challenge) {
      return NextResponse.json(
        { ok: false, code: 'NOT_FOUND', message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const access = await checkChallengeAccess(admin, challenge, user);
    if (!access.allowed) {
      const status = access.reason === 'login_required' ? 401 : 403;
      const message =
        access.reason === 'login_required'
          ? '자명스쿨 계정으로 로그인한 뒤 챌린지에 참여할 수 있습니다.'
          : access.reason === 'archived'
          ? '보관 처리된 챌린지입니다.'
          : '해당 기수 수강생 또는 보충 수강 권한이 있는 회원만 참여할 수 있습니다.';

      return NextResponse.json(
        {
          ok: false,
          code: access.reason?.toUpperCase() || 'FORBIDDEN',
          message,
          challengeTitle: challenge.title,
        },
        { status, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const kstToday = getKstTodayDateKey();
    const isEffectivelyEnded =
      challenge.status === 'ended' ||
      challenge.status === 'archived' ||
      kstToday > (challenge.end_date as string);

    const [{ data: dailyMissions }, { data: participant }, { data: checkins }] = await Promise.all([
      admin
        .from('challenge_daily_missions')
        .select('mission_date, title, description')
        .eq('challenge_id', challenge.id)
        .order('mission_date', { ascending: true }),
      admin
        .from('challenge_participants')
        .select('id, joined_at')
        .eq('challenge_id', challenge.id)
        .eq('user_id', user!.id)
        .maybeSingle(),
      admin
        .from('challenge_checkins')
        .select('mission_date, checked_at')
        .eq('challenge_id', challenge.id)
        .eq('user_id', user!.id),
    ]);

    const missionMap = new Map<string, { title: string; description: string | null }>();
    for (const m of dailyMissions || []) {
      missionMap.set(m.mission_date as string, {
        title: m.title as string,
        description: (m.description as string | null) || null,
      });
    }

    const checkinMap = new Map<string, string>();
    for (const c of checkins || []) {
      checkinMap.set(c.mission_date as string, c.checked_at as string);
    }

    const dateKeys = enumerateDateKeys(challenge.start_date as string, challenge.end_date as string);
    const joined = Boolean(participant);

    const days: ChallengeDayItem[] = dateKeys.map((dateKey, idx) => {
      const dayNumber = idx + 1;
      const custom = missionMap.get(dateKey);
      const isDailyMode = challenge.mission_mode === 'daily';
      const isMissingCustomMission = isDailyMode && !custom;

      const title = isDailyMode
        ? custom?.title || (challenge.default_mission_title as string) || `${dayNumber}일차 미션`
        : (challenge.default_mission_title as string) || `${dayNumber}일차 미션`;
      const description = isDailyMode
        ? custom?.description ?? (challenge.default_mission_description as string | null) ?? null
        : (challenge.default_mission_description as string | null) ?? null;

      const checkedAt = checkinMap.get(dateKey) || null;
      const isToday = dateKey === kstToday;
      const isFuture = dateKey > kstToday;
      const isPast = dateKey < kstToday;

      const canToggle =
        joined &&
        !isEffectivelyEnded &&
        !isFuture &&
        (Boolean(challenge.allow_past_checkin) || isToday);

      return {
        dayNumber,
        date: dateKey,
        title,
        description,
        isMissingCustomMission,
        checked: Boolean(checkedAt),
        checkedAt,
        canToggle,
        isToday,
        isFuture,
        isPast,
      };
    });

    const completedDays = days.filter((d) => d.checked).length;
    const { progressPercent, isCompleted } = computeChallengeProgress(
      completedDays,
      days.length,
      Number(challenge.completion_threshold_percent || 100)
    );

    const cohortObj = Array.isArray(challenge.cohort)
      ? challenge.cohort[0]
      : (challenge.cohort as { title?: string } | null);

    const payload: StudentChallengePayload = {
      id: challenge.id as string,
      slug: challenge.slug as string,
      title: challenge.title as string,
      description: (challenge.description as string | null) || null,
      start_date: challenge.start_date as string,
      end_date: challenge.end_date as string,
      mission_mode: challenge.mission_mode as StudentChallengePayload['mission_mode'],
      default_mission_title: (challenge.default_mission_title as string | null) || null,
      default_mission_description: (challenge.default_mission_description as string | null) || null,
      access_level: challenge.access_level as StudentChallengePayload['access_level'],
      cohort_title: cohortObj?.title || null,
      allow_past_checkin: Boolean(challenge.allow_past_checkin),
      completion_threshold_percent: Number(challenge.completion_threshold_percent || 100),
      status: challenge.status as StudentChallengePayload['status'],
      is_effectively_ended: isEffectivelyEnded,
      kst_today: kstToday,
      joined,
      joined_at: (participant?.joined_at as string | null) || null,
      total_days: days.length,
      completed_days: completedDays,
      progress_percent: progressPercent,
      is_completed: isCompleted,
      days,
    };

    return NextResponse.json(
      { ok: true, challenge: payload },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 조회 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
