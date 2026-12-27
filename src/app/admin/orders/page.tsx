import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import OrdersClient, { AdminOrderRow } from './OrdersClient';

export const metadata: Metadata = {
  title: '주문·매출 관리 | 자명스쿨 어드민',
};

export default async function AdminOrdersPage() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from('orders')
    .select('*, items:order_items(id, product_name, product_type, quantity, line_total)')
    .order('created_at', { ascending: false })
    .limit(100);

  return <OrdersClient initialOrders={(data || []) as AdminOrderRow[]} />;
}
