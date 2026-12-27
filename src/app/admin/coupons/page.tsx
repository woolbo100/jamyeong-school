import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import CouponsClient, { AdminCoupon } from './CouponsClient';

export const metadata: Metadata = {
  title: '쿠폰 관리 | 자명스쿨 어드민',
};

export default async function AdminCouponsPage() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from('coupons')
    .select('*')
    .eq('is_archived', false)
    .order('created_at', { ascending: false });

  return <CouponsClient initialCoupons={(data || []) as AdminCoupon[]} />;
}
