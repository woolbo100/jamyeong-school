import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import PartnersClient, { AdminPartner } from './PartnersClient';

export const metadata: Metadata = {
  title: '추천인·파트너 관리 | 자명스쿨 어드민',
};

export default async function AdminPartnersPage() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from('affiliate_partners')
    .select('*')
    .order('created_at', { ascending: false });

  return <PartnersClient initialPartners={(data || []) as AdminPartner[]} />;
}
