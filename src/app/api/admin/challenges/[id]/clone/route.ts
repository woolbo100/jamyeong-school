import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  isValidDateKey,
  requireChallengeAdmin,
  writeChallengeAuditLog,
} from '@/lib/challenges/server';
import { addDaysToDateKey, diffDateKeys } from '@/lib/challenges/types';

/**
 * 챌린지 복제 API
 * - 미션과 설정만 복제하며, 기존 참여자(challenge_participants)와 체크 기록(challenge_checkins)은 절대 복제하지 않습니다.
 * - 새 시작일을 지정하면 종료일과 날짜별 미션 날짜가 일차 간격 그대로 자동 이동됩니다.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const { id: sourceId } = await context.params;
    const body = await request.json();
    const admin = createSupabaseAdminClient();

    const [{ data: source }, { data: sourceMissions }] = await Promise.all([
      admin.from('challenges').select('*').eq('id', sourceId).maybeSingle(),
      admin
        .from('challenge_daily_missions')
        .select('mission_date, title, description')
        .eq('challenge_id', sourceId)
        .order('mission_date', { ascending: true }),
    ]);

    if (!source) {
      return NextResponse.json(
        { ok: false, message: '원본 챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const newTitle = String(body.title || `${source.title} (새 기수)`).trim();
    const newSlug = String(body.slug || `${source.slug}-${Date.now().toString(36).slice(-4)}`)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 76);

    if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(newSlug)) {
      return NextResponse.json(
        { ok: false, message: '복제 챌린지의 고유 주소(slug) 형식이 올바르지 않습니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const durationDays = diffDateKeys(source.start_date as string, source.end_date as string);
    const newStartDate = isValidDateKey(body.start_date)
      ? body.start_date
      : (source.start_date as string);
    const newEndDate = isValidDateKey(body.end_date)
      ? body.end_date
      : addDaysToDateKey(newStartDate, durationDays);

    if (newEndDate < newStartDate) {
      return NextResponse.json(
        { ok: false, message: '종료일은 시작일 이후여야 합니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const accessLevel = (body.access_level || source.access_level) as string;
    const cohortId = body.cohort_id !== undefined ? body.cohort_id || null : source.cohort_id;
    if (accessLevel === 'cohort' && !cohortId) {
      return NextResponse.json(
        { ok: false, message: '기수 전용 챌린지로 복제 시 대상 기수를 선택해야 합니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const { data: created, error } = await admin
      .from('challenges')
      .insert({
        slug: newSlug,
        title: newTitle,
        description: source.description,
        start_date: newStartDate,
        end_date: newEndDate,
        mission_mode: source.mission_mode,
        default_mission_title: source.default_mission_title,
        default_mission_description: source.default_mission_description,
        access_level: accessLevel,
        cohort_id: accessLevel === 'cohort' ? cohortId : null,
        allow_past_checkin: source.allow_past_checkin,
        completion_threshold_percent: source.completion_threshold_percent,
        status: 'active',
        created_by: guard.user.id,
      })
      .select('*')
      .single();

    if (error || !created) {
      if (error?.code === '23505') {
        return NextResponse.json(
          { ok: false, message: '이미 사용 중인 고유 주소(slug)입니다.' },
          { status: 409, headers: CHALLENGE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error?.message || '챌린지 복제 실패');
    }

    // 날짜별 개별 미션만 날짜 오프셋 이동하여 복제 (참여자·체크 기록은 복제 제외)
    const dayShift = diffDateKeys(source.start_date as string, newStartDate);
    let clonedMissionCount = 0;
    if ((sourceMissions || []).length > 0) {
      const inserts = (sourceMissions || [])
        .map((m) => {
          const shifted = addDaysToDateKey(m.mission_date as string, dayShift);
          if (shifted < newStartDate || shifted > newEndDate) return null;
          return {
            challenge_id: created.id,
            mission_date: shifted,
            title: m.title,
            description: m.description,
          };
        })
        .filter(Boolean);

      if (inserts.length > 0) {
        const { error: mErr } = await admin.from('challenge_daily_missions').insert(inserts);
        if (mErr) throw new Error(mErr.message);
        clonedMissionCount = inserts.length;
      }
    }

    await writeChallengeAuditLog({
      actorId: guard.user.id,
      action: 'challenge.clone',
      targetId: created.id,
      afterState: {
        sourceId,
        slug: created.slug,
        clonedMissionCount,
        participantsCloned: 0,
      },
    });

    return NextResponse.json(
      { ok: true, challenge: created, clonedMissionCount },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 복제 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
