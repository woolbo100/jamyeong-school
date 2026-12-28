import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import { getCurrentKstYearMonth, getKstMonthRangeIso } from '@/lib/kst-date';

export interface PublicScheduleItem {
  id: string;
  title: string;
  description: string | null;
  event_type: 'regular' | 'free_class' | 'oneday' | 'makeup';
  visibility: 'public' | 'cohort';
  cohort_id: string | null;
  cohort_title: string | null;
  starts_at: string;
  ends_at: string;
  apply_url: string | null;
  status: string;
  join_url_access: 'public' | 'member' | 'cohort' | 'none';
  join_url: string | null;
  join_url_restricted: boolean;
}

/**
 * 월별 교육 일정 조회 API (KST 기준)
 * - 일정 공개 권한(visibility)과 강의 접속 링크 권한(join_url_access)을 서버에서 이중 검증합니다.
 * - 권한이 없는 사용자에게는 join_url을 응답 JSON에 절대 포함하지 않습니다(null).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const current = getCurrentKstYearMonth();
    const year = Math.min(2100, Math.max(2020, Number(searchParams.get('year')) || current.year));
    const month = Math.min(12, Math.max(1, Number(searchParams.get('month')) || current.month));

    const { startIso, endExclusiveIso } = getKstMonthRangeIso(year, month);
    const user = await getAuthenticatedServerUser(request);
    const admin = createSupabaseAdminClient();

    let isAdmin = false;
    const allowedCohortIds = new Set<string>();

    if (user) {
      const nowIso = new Date().toISOString();
      const [{ data: profile }, { data: enrollments }, { data: makeups }] = await Promise.all([
        admin.from('profiles').select('role').eq('id', user.id).maybeSingle(),
        admin
          .from('course_enrollments')
          .select('cohort_id, valid_from, valid_until')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .lte('valid_from', nowIso),
        admin
          .from('makeup_grants')
          .select('target_cohort_id')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .lte('valid_from', nowIso)
          .gte('valid_until', nowIso),
      ]);

      isAdmin = profile?.role === 'admin';
      for (const e of enrollments || []) {
        if (!e.valid_until || new Date(e.valid_until) >= new Date()) {
          allowedCohortIds.add(e.cohort_id as string);
        }
      }
      for (const m of makeups || []) {
        allowedCohortIds.add(m.target_cohort_id as string);
      }
    }

    const { data: rows, error } = await admin
      .from('education_schedules')
      .select('id, title, description, event_type, visibility, cohort_id, starts_at, ends_at, apply_url, status, cohort:course_cohorts(title)')
      .gte('starts_at', startIso)
      .lt('starts_at', endExclusiveIso)
      .neq('status', 'cancelled')
      .order('starts_at', { ascending: true });

    if (error) {
      // 마이그레이션 적용 전 로컬 테스트 환경에서도 안전하게 빈 배열 반환
      if (error.message.includes('education_schedules')) {
        return NextResponse.json({ ok: true, year, month, schedules: [], migrationPending: true });
      }
      throw new Error(error.message);
    }

    // 1단계: 일정 공개 권한 필터링
    const visibleRows = (rows || []).filter((r) => {
      if (isAdmin) return true;
      if (r.visibility === 'public') return true;
      if (r.visibility === 'cohort' && r.cohort_id && allowedCohortIds.has(r.cohort_id as string)) {
        return true;
      }
      return false;
    });

    // 2단계: 분리된 접속 링크 테이블 조회 및 접근 권한별 엄격 필터링
    const visibleIds = visibleRows.map((r) => r.id as string);
    const linkMap = new Map<string, { join_url: string | null; access_level: string }>();

    if (visibleIds.length > 0) {
      const { data: links } = await admin
        .from('education_schedule_links')
        .select('schedule_id, join_url, access_level')
        .in('schedule_id', visibleIds);

      for (const l of links || []) {
        linkMap.set(l.schedule_id as string, {
          join_url: l.join_url,
          access_level: l.access_level,
        });
      }
    }

    const schedules: PublicScheduleItem[] = visibleRows.map((r) => {
      const linkRow = linkMap.get(r.id as string);
      const accessLevel = (linkRow?.access_level || 'none') as PublicScheduleItem['join_url_access'];
      const hasRawLink = Boolean(linkRow?.join_url && linkRow.join_url.trim().length > 0);

      let canViewJoinUrl = false;
      if (hasRawLink) {
        if (isAdmin) {
          canViewJoinUrl = true;
        } else if (accessLevel === 'public') {
          canViewJoinUrl = true;
        } else if (accessLevel === 'member') {
          canViewJoinUrl = Boolean(user);
        } else if (accessLevel === 'cohort') {
          canViewJoinUrl = Boolean(user && r.cohort_id && allowedCohortIds.has(r.cohort_id as string));
        }
      }

      const cohortObj = Array.isArray(r.cohort) ? r.cohort[0] : (r.cohort as { title?: string } | null);

      return {
        id: r.id,
        title: r.title,
        description: r.description,
        event_type: r.event_type,
        visibility: r.visibility,
        cohort_id: r.cohort_id,
        cohort_title: cohortObj?.title || null,
        starts_at: r.starts_at,
        ends_at: r.ends_at,
        apply_url: r.apply_url,
        status: r.status,
        join_url_access: accessLevel,
        join_url: canViewJoinUrl ? linkRow!.join_url : null,
        join_url_restricted: hasRawLink && !canViewJoinUrl,
      };
    });

    return NextResponse.json({ ok: true, year, month, schedules });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '교육 일정 조회 오류' },
      { status: 500 }
    );
  }
}
