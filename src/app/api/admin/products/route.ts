import { NextResponse } from 'next/server';
import { AdminAuthError, requireAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    await requireAdminUser(request);
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, products: data || [] });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '상품 목록 조회 오류' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdminUser(request);
    const body = await request.json();

    const slug = String(body.slug || '').trim().toLowerCase();
    const name = String(body.name || '').trim();
    const productType = String(body.product_type || 'course');
    const basePrice = Number(body.base_price ?? 0);
    const salePrice = body.sale_price === '' || body.sale_price === null || body.sale_price === undefined
      ? null
      : Number(body.sale_price);

    if (!slug || !name || Number.isNaN(basePrice) || basePrice < 0) {
      return NextResponse.json({ ok: false, message: '슬러그, 상품명, 정상 가격은 필수입니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('products')
      .insert({
        slug,
        name,
        short_description: body.short_description ? String(body.short_description).trim() : null,
        product_type: productType,
        category: body.category ? String(body.category).trim() : null,
        base_price: basePrice,
        sale_price: salePrice,
        detail_url: body.detail_url ? String(body.detail_url).trim() : null,
        is_active: body.is_active !== false,
        is_featured: Boolean(body.is_featured),
        sort_order: Number(body.sort_order ?? 100),
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    await admin.from('admin_audit_logs').insert({
      actor_user_id: adminUser.id,
      action: 'create_product',
      target_table: 'products',
      target_id: data.id,
      detail: { slug, name, product_type: productType, base_price: basePrice },
    });

    return NextResponse.json({ ok: true, product: data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ ok: false, code: err.code, message: err.message }, { status: err.status });
    }
    return NextResponse.json({ ok: false, message: err instanceof Error ? err.message : '상품 등록 오류' }, { status: 500 });
  }
}
