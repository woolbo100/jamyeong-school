import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { kstInputValueToIso } from '@/lib/kst-date';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();

    const { data: rows, error } = await admin
      .from('education_schedules')
      .select('*, cohort:course_cohorts(id, cohort_code, title), product:products(id, name)')
      .order('starts_at', { ascending: false })
      .limit(200);

    if (error) {
      if (error.message.includes('education_schedules')) {
        return NextResponse.json({ ok: true, schedules: [], migrationPending: true });
      }
      throw new Error(error.message);
    }

    const ids = (rows || []).map((r) => r.id as string);
    const linkMap = new Map<string, { join_url: string | null; access_level: string }>();
    if (ids.length > 0) {
      const { data: links } = await admin
        .from('education_schedule_links')
        .select('schedule_id, join_url, access_level')
        .in('schedule_id', ids);
      for (const l of links || []) {
        linkMap.set(l.schedule_id as string, { join_url: l.join_url, access_level: l.access_level });
      }
    }

    const schedules = (rows || []).map((r) => ({
      ...r,
      join_url: linkMap.get(r.id)?.join_url || '',
      join_url_access: linkMap.get(r.id)?.access_level || 'cohort',
    }));

    return NextResponse.json({ ok: true, schedules });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '일정 목록 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const title = String(body.title || '').trim();
    const eventType = ['regular', 'free_class', 'oneday', 'makeup'].includes(body.event_type)
      ? body.event_type
      : 'regular';
    const visibility = body.visibility === 'cohort' ? 'cohort' : 'public';
    const cohortId = body.cohort_id ? String(body.cohort_id).trim() : null;
    const productId = body.product_id ? String(body.product_id).trim() : null;
    const startsIso = kstInputValueToIso(String(body.starts_at || ''));
    const endsIso = kstInputValueToIso(String(body.ends_at || ''));
    const joinUrl = body.join_url ? String(body.join_url).trim() : null;
    const joinUrlAccess = ['public', 'member', 'cohort', 'none'].includes(body.join_url_access)
      ? body.join_url_access
      : 'cohort';

    if (!title || !startsIso || !endsIso) {
      return NextResponse.json({ ok: false, message: '일정명, 시작 일시, 종료 일시는 필수입니다.' }, { status: 400 });
    }
    if (new Date(endsIso) <= new Date(startsIso)) {
      return NextResponse.json({ ok: false, message: '종료 일시는 시작 일시보다 이후여야 합니다.' }, { status: 400 });
    }
    if (visibility === 'cohort' && !cohortId) {
      return NextResponse.json({ ok: false, message: '기수별 공개 일정은 대상 기수를 선택해야 합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: schedule, error } = await admin
      .from('education_schedules')
      .insert({
        title,
        description: body.description ? String(body.description).trim() : null,
        event_type: eventType,
        visibility,
        cohort_id: cohortId,
        product_id: productId,
        starts_at: startsIso,
        ends_at: endsIso,
        apply_url: body.apply_url ? String(body.apply_url).trim() : null,
        status: 'scheduled',
        created_by: adminUser.id,
      })
      .select('*, cohort:course_cohorts(id, cohort_code, title), product:products(id, name)')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('education_schedule_links').upsert(
      {
        schedule_id: schedule.id,
        join_url: joinUrl,
        access_level: joinUrl ? joinUrlAccess : 'none',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'schedule_id' }
    );

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'create_education_schedule',
      target_table: 'education_schedules',
      target_id: schedule.id,
      detail: { title, event_type: eventType, visibility, join_url_access: joinUrlAccess, starts_at: startsIso },
    });

    return NextResponse.json({
      ok: true,
      schedule: { ...schedule, join_url: joinUrl || '', join_url_access: joinUrl ? joinUrlAccess : 'none' },
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '일정 등록 오류' }, { status: 500 });
  }
}
