import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  isValidDateKey,
  requireChallengeAdmin,
} from '@/lib/challenges/server';

/**
 * 날짜별 개별 미션 일괄 저장 API (PUT)
 * - 챌린지 기간(start_date ~ end_date) 내 날짜만 허용
 * - 제목이 비어 있는 날짜는 해당 날짜 커스텀 미션 제거(기본 미션으로 폴백)
 */
export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const { id: challengeId } = await context.params;
    const body = await request.json();
    const items = Array.isArray(body.missions) ? body.missions : [];

    const admin = createSupabaseAdminClient();
    const { data: challenge } = await admin
      .from('challenges')
      .select('id, start_date, end_date')
      .eq('id', challengeId)
      .maybeSingle();

    if (!challenge) {
      return NextResponse.json(
        { ok: false, message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const toUpsert: Array<{
      challenge_id: string;
      mission_date: string;
      title: string;
      description: string | null;
      updated_at: string;
    }> = [];
    const toDeleteDates: string[] = [];

    for (const raw of items) {
      const missionDate = raw?.mission_date;
      if (!isValidDateKey(missionDate)) continue;
      if (missionDate < (challenge.start_date as string) || missionDate > (challenge.end_date as string)) {
        continue;
      }
      const title = String(raw?.title || '').trim();
      const description = raw?.description ? String(raw.description).trim() : null;
      if (title) {
        toUpsert.push({
          challenge_id: challengeId,
          mission_date: missionDate,
          title: title.slice(0, 200),
          description,
          updated_at: new Date().toISOString(),
        });
      } else {
        toDeleteDates.push(missionDate);
      }
    }

    if (toUpsert.length > 0) {
      const { error } = await admin
        .from('challenge_daily_missions')
        .upsert(toUpsert, { onConflict: 'challenge_id,mission_date' });
      if (error) throw new Error(error.message);
    }

    if (toDeleteDates.length > 0) {
      await admin
        .from('challenge_daily_missions')
        .delete()
        .eq('challenge_id', challengeId)
        .in('mission_date', toDeleteDates);
    }

    return NextResponse.json(
      { ok: true, savedCount: toUpsert.length },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '날짜별 미션 저장 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
