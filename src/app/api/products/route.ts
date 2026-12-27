import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const slug = searchParams.get('slug');

    const admin = createSupabaseAdminClient();
    let query = admin
      .from('products')
      .select('id, slug, name, short_description, product_type, category, base_price, sale_price, sale_starts_at, sale_ends_at, thumbnail_url, detail_url, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (type) query = query.eq('product_type', type);
    if (slug) query = query.eq('slug', slug);

    const { data: products, error } = await query;
    if (error) throw new Error(error.message);

    const productIds = (products || []).map((p) => p.id as string);
    let cohorts: Array<Record<string, unknown>> = [];
    if (productIds.length > 0) {
      const { data: cRows } = await admin
        .from('course_cohorts')
        .select('id, product_id, cohort_code, title, status, starts_at, ends_at, max_capacity')
        .in('product_id', productIds)
        .in('status', ['recruiting', 'upcoming'])
        .order('created_at', { ascending: false });
      cohorts = cRows || [];
    }

    return NextResponse.json({
      ok: true,
      products: (products || []).map((p) => ({
        ...p,
        cohorts: cohorts.filter((c) => c.product_id === p.id),
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '상품 조회 오류' },
      { status: 500 }
    );
  }
}
