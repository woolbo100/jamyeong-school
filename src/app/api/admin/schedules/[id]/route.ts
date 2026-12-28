import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { kstInputValueToIso } from '@/lib/kst-date';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminUser(request);
    const { id } = await context.params;
    const body = await request.json();

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if ('title' in body) patch.title = String(body.title || '').trim();
    if ('description' in body) patch.description = body.description ? String(body.description).trim() : null;
    if ('event_type' in body) patch.event_type = body.event_type;
    if ('visibility' in body) patch.visibility = body.visibility;
    if ('cohort_id' in body) patch.cohort_id = body.cohort_id || null;
    if ('product_id' in body) patch.product_id = body.product_id || null;
    if ('starts_at' in body && body.starts_at) patch.starts_at = kstInputValueToIso(String(body.starts_at));
    if ('ends_at' in body && body.ends_at) patch.ends_at = kstInputValueToIso(String(body.ends_at));
    if ('apply_url' in body) patch.apply_url = body.apply_url ? String(body.apply_url).trim() : null;
    if ('status' in body) patch.status = body.status;

    const admin = createSupabaseAdminClient();
    const { data: schedule, error } = await admin
      .from('education_schedules')
      .update(patch)
      .eq('id', id)
      .select('*, cohort:course_cohorts(id, cohort_code, title), product:products(id, name)')
      .single();

    if (error) throw new Error(error.message);

    if ('join_url' in body || 'join_url_access' in body) {
      const joinUrl = body.join_url ? String(body.join_url).trim() : null;
      const accessLevel = ['public', 'member', 'cohort', 'none'].includes(body.join_url_access)
        ? body.join_url_access
        : 'cohort';
      await admin.from('education_schedule_links').upsert(
        {
          schedule_id: id,
          join_url: joinUrl,
          access_level: joinUrl ? accessLevel : 'none',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'schedule_id' }
      );
    }

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'update_education_schedule',
      target_table: 'education_schedules',
      target_id: id,
      detail: patch,
    });

    return NextResponse.json({
      ok: true,
      schedule: {
        ...schedule,
        join_url: body.join_url ?? '',
        join_url_access: body.join_url_access ?? 'cohort',
      },
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '일정 수정 오류' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminUser(request);
    const { id } = await context.params;
    const admin = createSupabaseAdminClient();

    const { error } = await admin.from('education_schedules').delete().eq('id', id);
    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'delete_education_schedule',
      target_table: 'education_schedules',
      target_id: id,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '일정 삭제 오류' }, { status: 500 });
  }
}
