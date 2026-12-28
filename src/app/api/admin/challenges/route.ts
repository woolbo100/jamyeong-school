import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  CHALLENGE_NO_STORE_HEADERS,
  getKstTodayDateKey,
  isValidDateKey,
  requireChallengeAdmin,
  writeChallengeAuditLog,
} from '@/lib/challenges/server';
import { diffDateKeys } from '@/lib/challenges/types';

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 76);
}

export async function GET(request: Request) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'all';
    const q = (searchParams.get('q') || '').trim();

    const admin = createSupabaseAdminClient();
    let query = admin
      .from('challenges')
      .select(
        'id, slug, title, description, start_date, end_date, mission_mode, access_level, cohort_id, allow_past_checkin, completion_threshold_percent, status, created_at, updated_at, cohort:course_cohorts(id, title, cohort_code)'
      )
      .order('created_at', { ascending: false });

    if (status === 'active' || status === 'ended' || status === 'archived') {
      query = query.eq('status', status);
    }
    if (q) {
      query = query.or(`title.ilike.%${q}%,slug.ilike.%${q}%`);
    }

    const [{ data: rows, error }, { data: cohorts }] = await Promise.all([
      query,
      admin
        .from('course_cohorts')
        .select('id, title, cohort_code, status')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (error) {
      if (error.message.includes('challenges')) {
        return NextResponse.json(
          { ok: true, challenges: [], cohorts: cohorts || [], migrationPending: true },
          { headers: CHALLENGE_NO_STORE_HEADERS }
        );
      }
      throw new Error(error.message);
    }

    const ids = (rows || []).map((r) => r.id as string);
    const partMap = new Map<string, number>();
    const checkinMap = new Map<string, number>();

    if (ids.length > 0) {
      const [{ data: parts }, { data: checks }] = await Promise.all([
        admin.from('challenge_participants').select('challenge_id').in('challenge_id', ids),
        admin.from('challenge_checkins').select('challenge_id').in('challenge_id', ids),
      ]);
      for (const p of parts || []) {
        partMap.set(p.challenge_id as string, (partMap.get(p.challenge_id as string) || 0) + 1);
      }
      for (const c of checks || []) {
        checkinMap.set(c.challenge_id as string, (checkinMap.get(c.challenge_id as string) || 0) + 1);
      }
    }

    const kstToday = getKstTodayDateKey();
    const challenges = (rows || []).map((r) => {
      const cohortObj = Array.isArray(r.cohort) ? r.cohort[0] : r.cohort;
      const totalDays = diffDateKeys(r.start_date as string, r.end_date as string) + 1;
      const participantCount = partMap.get(r.id as string) || 0;
      const checkinCount = checkinMap.get(r.id as string) || 0;
      return {
        ...r,
        cohort: cohortObj || null,
        total_days: totalDays,
        participant_count: participantCount,
        checkin_count: checkinCount,
        is_effectively_ended: r.status !== 'active' || kstToday > (r.end_date as string),
      };
    });

    return NextResponse.json(
      { ok: true, challenges, cohorts: cohorts || [], kstToday },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 목록 조회 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const guard = await requireChallengeAdmin(request);
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const slug = normalizeSlug(String(body.slug || '') || `challenge-${Date.now().toString(36)}`);
    const description = body.description ? String(body.description).trim() : null;
    const start_date = body.start_date;
    const end_date = body.end_date;
    const mission_mode = body.mission_mode === 'daily' ? 'daily' : 'same';
    const default_mission_title = body.default_mission_title
      ? String(body.default_mission_title).trim()
      : null;
    const default_mission_description = body.default_mission_description
      ? String(body.default_mission_description).trim()
      : null;
    const access_level = body.access_level === 'cohort' ? 'cohort' : 'member';
    const cohort_id = body.cohort_id ? String(body.cohort_id) : null;
    const allow_past_checkin = body.allow_past_checkin !== false; // 기본값 true
    const completion_threshold_percent = Math.min(
      100,
      Math.max(1, Number(body.completion_threshold_percent || 100))
    );

    if (!title) {
      return NextResponse.json(
        { ok: false, message: '챌린지 제목을 입력해 주세요.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }
    if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(slug)) {
      return NextResponse.json(
        { ok: false, message: '고유 주소(slug)는 영문 소문자, 숫자, 하이픈(-) 3~80자로 입력해 주세요.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }
    if (!isValidDateKey(start_date) || !isValidDateKey(end_date) || end_date < start_date) {
      return NextResponse.json(
        { ok: false, message: '시작일과 종료일을 올바르게 입력해 주세요. (종료일 >= 시작일)' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }
    if (diffDateKeys(start_date, end_date) > 365) {
      return NextResponse.json(
        { ok: false, message: '챌린지 기간은 최대 366일까지 설정할 수 있습니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }
    if (access_level === 'cohort' && !cohort_id) {
      return NextResponse.json(
        { ok: false, message: '특정 기수 전용 챌린지는 기수를 선택해야 합니다.' },
        { status: 400, headers: CHALLENGE_NO_STORE_HEADERS }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: created, error } = await admin
      .from('challenges')
      .insert({
        slug,
        title,
        description,
        start_date,
        end_date,
        mission_mode,
        default_mission_title,
        default_mission_description,
        access_level,
        cohort_id: access_level === 'cohort' ? cohort_id : null,
        allow_past_checkin,
        completion_threshold_percent,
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
      throw new Error(error?.message || '챌린지 생성 실패');
    }

    await writeChallengeAuditLog({
      actorId: guard.user.id,
      action: 'challenge.create',
      targetId: created.id,
      afterState: { slug: created.slug, title: created.title, start_date, end_date },
    });

    return NextResponse.json(
      { ok: true, challenge: created },
      { headers: CHALLENGE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '챌린지 생성 오류' },
      { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
    );
  }
}
