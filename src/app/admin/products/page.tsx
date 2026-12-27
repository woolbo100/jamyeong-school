import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import ProductsClient, { AdminProduct } from './ProductsClient';

export const metadata: Metadata = {
  title: '상품 관리 | 자명스쿨 어드민',
};

export default async function AdminProductsPage() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  return <ProductsClient initialProducts={(data || []) as AdminProduct[]} />;
}
