import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('course_cohorts')
      .select('*, product:products(id, name, slug, product_type)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, cohorts: data || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '기수 목록 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const productId = String(body.product_id || '').trim();
    const cohortCode = String(body.cohort_code || '').trim().toUpperCase();
    const title = String(body.title || '').trim();

    if (!productId || !cohortCode || !title) {
      return NextResponse.json({ ok: false, message: '연결 강의 상품, 기수 코드, 기수명은 필수입니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('course_cohorts')
      .insert({
        product_id: productId,
        cohort_code: cohortCode,
        title,
        starts_at: body.starts_at || null,
        ends_at: body.ends_at || null,
        max_capacity: body.max_capacity ? Number(body.max_capacity) : null,
        status: body.status || 'recruiting',
        is_makeup_eligible: body.is_makeup_eligible !== false,
      })
      .select('*, product:products(id, name, slug, product_type)')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'create_cohort',
      target_table: 'course_cohorts',
      target_id: data.id,
      detail: { cohort_code: cohortCode, title, product_id: productId },
    });

    return NextResponse.json({ ok: true, cohort: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '기수 등록 오류' }, { status: 500 });
  }
}
