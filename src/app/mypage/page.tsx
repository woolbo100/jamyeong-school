import { createClient } from '@/utils/supabase/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { redirect } from 'next/navigation';
import MypageClient, { MypageData } from './MypageClient';

export const metadata = {
  title: '마이페이지 - 자명스쿨',
  robots: { index: false, follow: false },
};

export default async function MyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/mypage');
  }

  const admin = createSupabaseAdminClient();
  const [
    { data: orders },
    { data: claims },
    { data: entitlements },
    { data: coupons },
    { data: enrollments },
    { data: makeups },
    { data: onedayBenefits },
  ] = await Promise.all([
    admin
      .from('orders')
      .select('id, merchant_uid, payment_status, order_status, total_amount, created_at, items:order_items(id, product_name, quantity, line_total)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30),
    admin
      .from('order_claim_requests')
      .select('id, order_id, claim_type, reason, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
    admin
      .from('user_entitlements')
      .select('id, product_id, entitlement_type, status, product:products(id, name, slug)')
      .eq('user_id', user.id)
      .eq('status', 'active'),
    admin
      .from('user_coupons')
      .select('id, status, expires_at, coupon:coupons(name, code, discount_type, discount_value)')
      .eq('user_id', user.id)
      .order('issued_at', { ascending: false }),
    admin
      .from('course_enrollments')
      .select('id, status, valid_until, cohort:course_cohorts(id, cohort_code, title)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    admin
      .from('makeup_grants')
      .select('id, status, valid_until, target_cohort:course_cohorts(id, cohort_code, title)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    admin
      .from('oneday_attendance_benefits')
      .select('id, total_credits, used_credits, status, expires_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const entProductIds = [...new Set((entitlements || []).map((e) => e.product_id as string))];
  let assets: Array<{ id: string; product_id: string; display_name: string }> = [];
  if (entProductIds.length > 0) {
    const { data: assetRows } = await admin
      .from('delivery_assets')
      .select('id, product_id, display_name')
      .in('product_id', entProductIds)
      .eq('is_active', true);
    assets = assetRows || [];
  }

  const handleSignOut = async () => {
    'use server';
    const sb = await createClient();
    await sb.auth.signOut();
    redirect('/login');
  };

  const data: MypageData = {
    userName: user.user_metadata?.full_name || user.user_metadata?.name || '자명스쿨 회원',
    userEmail: user.email || '',
    provider: user.app_metadata?.provider || 'Email',
    orders: (orders || []) as MypageData['orders'],
    claims: (claims || []) as MypageData['claims'],
    entitlements: (entitlements || []).map((e) => ({
      id: e.id,
      product_id: e.product_id,
      entitlement_type: e.entitlement_type,
      productName: (Array.isArray(e.product) ? e.product[0]?.name : (e.product as { name?: string } | null)?.name) || '디지털 상품',
      assets: assets.filter((a) => a.product_id === e.product_id),
    })),
    coupons: (coupons || []).map((c) => {
      const cInfo = Array.isArray(c.coupon) ? c.coupon[0] : (c.coupon as { name?: string; code?: string | null; discount_type?: string; discount_value?: number } | null);
      return {
        id: c.id,
        status: c.status,
        expires_at: c.expires_at,
        name: cInfo?.name || '할인 쿠폰',
        code: cInfo?.code || null,
        discount_type: cInfo?.discount_type || 'fixed',
        discount_value: Number(cInfo?.discount_value || 0),
      };
    }),
    enrollments: (enrollments || []).map((e) => {
      const co = Array.isArray(e.cohort) ? e.cohort[0] : (e.cohort as { id?: string; cohort_code?: string; title?: string } | null);
      return {
        id: e.id,
        status: e.status,
        valid_until: e.valid_until,
        cohortTitle: co?.title || '정규 과정',
        cohortCode: co?.cohort_code || '',
      };
    }),
    makeups: (makeups || []).map((m) => {
      const co = Array.isArray(m.target_cohort) ? m.target_cohort[0] : (m.target_cohort as { title?: string } | null);
      return {
        id: m.id,
        status: m.status,
        valid_until: m.valid_until,
        cohortTitle: co?.title || '보충 기수',
      };
    }),
    onedayBenefits: (onedayBenefits || []).map((b) => ({
      id: b.id,
      total_credits: Number(b.total_credits),
      used_credits: Number(b.used_credits),
      remaining_credits: Math.max(0, Number(b.total_credits) - Number(b.used_credits)),
      status: b.status,
    })),
  };

  return <MypageClient data={data} signOutAction={handleSignOut} />;
}
