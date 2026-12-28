import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  getKstTodayDateKey,
  isValidDateKey,
  requireChallengeAdmin,
  writeChallengeAuditLog,
} from '@/lib/challenges/server';
import {
  computeChallengeProgress,
  diffDateKeys,
  enumerateDateKeys,
} from '@/lib/challenges/types';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const admin = createSupabaseAdminClient();

    const [
      { data: challenge, error },
      { data: missions },
      { data: participants },
      { data: checkins },
      { data: cohorts },
    ] = await Promise.all([
      admin
        .from('challenges')
        .select('*, cohort:course_cohorts(id, title, cohort_code)')
        .eq('id', id)
        .maybeSingle(),
      admin
        .from('challenge_daily_missions')
        .select('*')
        .eq('challenge_id', id)
        .order('mission_date', { ascending: true }),
      admin
        .from('challenge_participants')
        .select('id, user_id, joined_at')
        .eq('challenge_id', id)
        .order('joined_at', { ascending: true }),
      admin
        .from('challenge_checkins')
        .select('user_id, mission_date, checked_at')
        .eq('challenge_id', id),
      admin
        .from('course_cohorts')
        .select('id, title, cohort_code')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (error) throw new Error(error.message);
    if (!challenge) {
      return NextResponse.json(
        { ok: false, message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const userIds = (participants || []).map((p) => p.user_id as string);
    const profileMap = new Map<string, { name: string | null; email: string | null }>();
    if (userIds.length > 0) {
      const { data: profiles } = await admin
        .from('profiles')
        .select('id, name, email')
        .in('id', userIds);
      for (const pr of profiles || []) {
        profileMap.set(pr.id as string, {
          name: (pr.name as string | null) || null,
          email: (pr.email as string | null) || null,
        });
      }
    }

    const dateKeys = enumerateDateKeys(challenge.start_date as string, challenge.end_date as string);
    const threshold = Number(challenge.completion_threshold_percent || 100);

    const userCheckinMap = new Map<string, Set<string>>();
    for (const c of checkins || []) {
      const set = userCheckinMap.get(c.user_id as string) || new Set<string>();
      set.add(c.mission_date as string);
      userCheckinMap.set(c.user_id as string, set);
    }

    const participantRows = (participants || []).map((p) => {
      const prof = profileMap.get(p.user_id as string);
      const checkedDates = userCheckinMap.get(p.user_id as string) || new Set<string>();
      const completedDays = dateKeys.filter((d) => checkedDates.has(d)).length;
      const { progressPercent, isCompleted } = computeChallengeProgress(
        completedDays,
        dateKeys.length,
        threshold
      );
      return {
        user_id: p.user_id as string,
        name: prof?.name || '이름 미등록',
        email: prof?.email || '',
        joined_at: p.joined_at as string,
        completed_days: completedDays,
        total_days: dateKeys.length,
        progress_percent: progressPercent,
        is_completed: isCompleted,
        checked_dates: [...checkedDates].sort(),
      };
    });

    const completedParticipants = participantRows.filter((r) => r.is_completed).length;
    const avgProgress =
      participantRows.length > 0
        ? Math.round(
            participantRows.reduce((acc, r) => acc + r.progress_percent, 0) / participantRows.length
          )
        : 0;

    const kstToday = getKstTodayDateKey();
    const hasParticipationRecords = (participants || []).length > 0 || (checkins || []).length > 0;

    return NextResponse.json(
      {
        ok: true,
        challenge: {
          ...challenge,
          cohort: Array.isArray(challenge.cohort) ? challenge.cohort[0] : challenge.cohort,
          is_effectively_ended:
            challenge.status !== 'active' || kstToday > (challenge.end_date as string),
        },
        kstToday,
        dateKeys,
        missions: missions || [],
        participants: participantRows,
        hasParticipationRecords,
        summary: {
          totalParticipants: participantRows.length,
          completedParticipants,
          avgProgressPercent: avgProgress,
          totalDays: dateKeys.length,
        },
        cohorts: cohorts || [],
      },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 상세 조회 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const admin = createSupabaseAdminClient();

    const [{ data: existing }, { count: partCnt }, { count: checkCnt }] = await Promise.all([
      admin.from('challenges').select('*').eq('id', id).maybeSingle(),
      admin
        .from('challenge_participants')
        .select('*', { count: 'exact', head: true })
        .eq('challenge_id', id),
      admin
        .from('challenge_checkins')
        .select('*', { count: 'exact', head: true })
        .eq('challenge_id', id),
    ]);

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const hasRecords = (partCnt || 0) > 0 || (checkCnt || 0) > 0;

    // 참여 기록이 이미 생성된 경우 기존 기록에 영향을 주는 중요 설정 변경 차단
    if (hasRecords) {
      const lockedViolations: string[] = [];
      if (body.start_date !== undefined && body.start_date !== existing.start_date) {
        lockedViolations.push('시작일');
      }
      if (body.end_date !== undefined && body.end_date !== existing.end_date) {
        lockedViolations.push('종료일');
      }
      if (body.mission_mode !== undefined && body.mission_mode !== existing.mission_mode) {
        lockedViolations.push('미션 방식');
      }
      if (
        body.completion_threshold_percent !== undefined &&
        Number(body.completion_threshold_percent) !== Number(existing.completion_threshold_percent)
      ) {
        lockedViolations.push('완주 기준');
      }
      if (
        body.allow_past_checkin !== undefined &&
        Boolean(body.allow_past_checkin) !== Boolean(existing.allow_past_checkin)
      ) {
        lockedViolations.push('지난 날짜 체크 허용 여부');
      }

      if (lockedViolations.length > 0) {
        return NextResponse.json(
          {
            ok: false,
            code: 'SETTINGS_LOCKED_BY_RECORDS',
            message: `참여 기록이 존재하는 챌린지는 기록 무결성 보호를 위해 다음 설정을 변경할 수 없습니다: ${lockedViolations.join(', ')}`,
          },
          { status: 409, headers: CHALLENGE_NO_STORE_HEADERS }
        );
      }
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) patch.title = String(body.title).trim();
    if (body.description !== undefined) {
      patch.description = body.description ? String(body.description).trim() : null;
    }
    if (body.default_mission_title !== undefined) {
      patch.default_mission_title = body.default_mission_title
        ? String(body.default_mission_title).trim()
        : null;
    }
    if (body.default_mission_description !== undefined) {
      patch.default_mission_description = body.default_mission_description
        ? String(body.default_mission_description).trim()
        : null;
    }
    if (body.status !== undefined) {
      if (!['active', 'ended', 'archived'].includes(String(body.status))) {
        return NextResponse.json(
          { ok: false, message: '올바르지 않은 상태값입니다.' },
          { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
        );
      }
      patch.status = body.status;
    }
    if (body.access_level !== undefined) patch.access_level = body.access_level;
    if (body.cohort_id !== undefined) patch.cohort_id = body.cohort_id || null;

    if (!hasRecords) {
      if (body.start_date !== undefined) patch.start_date = body.start_date;
      if (body.end_date !== undefined) patch.end_date = body.end_date;
      if (body.mission_mode !== undefined) patch.mission_mode = body.mission_mode;
      if (body.allow_past_checkin !== undefined) {
        patch.allow_past_checkin = Boolean(body.allow_past_checkin);
      }
      if (body.completion_threshold_percent !== undefined) {
        patch.completion_threshold_percent = Math.min(
          100,
          Math.max(1, Number(body.completion_threshold_percent))
        );
      }
    }

    const nextStart = String(patch.start_date ?? existing.start_date);
    const nextEnd = String(patch.end_date ?? existing.end_date);
    if (!isValidDateKey(nextStart) || !isValidDateKey(nextEnd) || nextEnd < nextStart || diffDateKeys(nextStart, nextEnd) > 365) {
      return NextResponse.json(
        { ok: false, message: '시작일과 종료일이 올바르지 않습니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const nextAccess = String(patch.access_level ?? existing.access_level);
    const nextCohort = patch.cohort_id !== undefined ? patch.cohort_id : existing.cohort_id;
    if (nextAccess === 'cohort' && !nextCohort) {
      return NextResponse.json(
        { ok: false, message: '기수 전용 챌린지는 기수를 선택해야 합니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const { data: updated, error } = await admin
      .from('challenges')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await writeChallengeAuditLog({
      actorId: guard.user.id,
      action: 'challenge.update',
      targetId: id,
      beforeState: { title: existing.title, status: existing.status },
      afterState: { title: updated.title, status: updated.status },
    });

    return NextResponse.json(
      { ok: true, challenge: updated },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 수정 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const admin = createSupabaseAdminClient();

    const [{ data: existing }, { count: partCnt }, { count: checkCnt }] = await Promise.all([
      admin.from('challenges').select('id, title, slug').eq('id', id).maybeSingle(),
      admin
        .from('challenge_participants')
        .select('*', { count: 'exact', head: true })
        .eq('challenge_id', id),
      admin
        .from('challenge_checkins')
        .select('*', { count: 'exact', head: true })
        .eq('challenge_id', id),
    ]);

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: '챌린지를 찾을 수 없습니다.' },
        { status: 404, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    // 참여 기록이 있는 챌린지는 영구 삭제 차단 (종료 또는 보관 유도)
    if ((partCnt || 0) > 0 || (checkCnt || 0) > 0) {
      return NextResponse.json(
        {
          ok: false,
          code: 'DELETE_BLOCKED_HAS_RECORDS',
          message:
            '참여 기록이 있는 챌린지는 기록 보존을 위해 영구 삭제할 수 없습니다. 종료 또는 보관 기능을 사용해 주세요.',
        },
        { status: 409, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const { error } = await admin.from('challenges').delete().eq('id', id);
    if (error) throw new Error(error.message);

    await writeChallengeAuditLog({
      actorId: guard.user.id,
      action: 'challenge.delete',
      targetId: id,
      beforeState: { title: existing.title, slug: existing.slug },
    });

    return NextResponse.json({ ok: true }, { headers: CHALLENGE_NO_STORE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 삭제 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
