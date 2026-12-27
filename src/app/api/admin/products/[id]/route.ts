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
    const allowed = [
      'slug', 'name', 'short_description', 'product_type', 'category',
      'base_price', 'sale_price', 'detail_url', 'is_active', 'is_featured', 'sort_order',
    ];
    for (const key of allowed) {
      if (key in body) patch[key] = body[key];
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('products')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'update_product',
      target_table: 'products',
      target_id: id,
      detail: patch,
    });

    return NextResponse.json({ ok: true, product: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '상품 수정 오류' }, { status: 500 });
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
    // 주문/기수 연결 보호를 위해 삭제 대신 비활성화 권장, 연결 없을 때만 삭제
    const { error } = await admin.from('products').delete().eq('id', id);
    if (error) {
      return NextResponse.json(
        { ok: false, message: '연결된 기수나 주문이 있어 삭제할 수 없습니다. 판매중지(비활성화)를 사용해 주세요.' },
        { status: 409 }
      );
    }

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'delete_product',
      target_table: 'products',
      target_id: id,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '상품 삭제 오류' }, { status: 500 });
  }
}
