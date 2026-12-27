import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await requireAdminUser(request);
    const { id } = await context.params;
    const body = await request.json();

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const key of ['title', 'status', 'starts_at', 'ends_at', 'max_capacity', 'is_makeup_eligible']) {
      if (key in body) patch[key] = body[key];
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('course_cohorts')
      .update(patch)
      .eq('id', id)
      .select('*, product:products(id, name, slug, product_type)')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'update_cohort',
      target_table: 'course_cohorts',
      target_id: id,
      detail: patch,
    });

    return NextResponse.json({ ok: true, cohort: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '기수 수정 오류' }, { status: 500 });
  }
}
