import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { createSupabaseAdminClient, getAuthenticatedServerUser } from '@/lib/server/supabase-admin';
import { isPortOneTestMode, isServerPaymentEnabled } from '@/lib/server/payment-config';
import CheckoutClient, { CheckoutProduct } from './CheckoutClient';

export const metadata: Metadata = {
  title: '주문 및 결제 | 자명스쿨',
  robots: { index: false, follow: false },
};

export default async function CheckoutPage(props: {
  searchParams: Promise<{ product?: string; cohort?: string; ref?: string }>;
}) {
  const searchParams = await props.searchParams;
  const slug = (searchParams.product || '').trim().toLowerCase();
  const initialCohortId = searchParams.cohort || '';
  const cookieStore = await cookies();
  const refCode = (searchParams.ref || cookieStore.get('jm_ref')?.value || '').trim().toUpperCase();

  const user = await getAuthenticatedServerUser();
  const admin = createSupabaseAdminClient();

  let product: CheckoutProduct | null = null;
  if (slug) {
    const { data: pRow } = await admin
      .from('products')
      .select('id, slug, name, short_description, product_type, base_price, sale_price, sale_starts_at, sale_ends_at')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (pRow) {
      const [{ data: cohorts }, { data: options }] = await Promise.all([
        admin
          .from('course_cohorts')
          .select('id, cohort_code, title, status')
          .eq('product_id', pRow.id)
          .in('status', ['recruiting', 'upcoming'])
          .order('created_at', { ascending: false }),
        admin
          .from('product_options')
          .select('id, name, price_delta')
          .eq('product_id', pRow.id)
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      product = {
        ...pRow,
        cohorts: cohorts || [],
        options: options || [],
      };
    }
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#0B0B10] text-white flex items-center justify-center px-4 py-24">
        <div className="max-w-md w-full bg-[#141218] border border-[#8A6A3F]/30 rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#D6C6A8]">선택된 상품이 없습니다</h1>
          <p className="text-sm text-white/65">판매 중인 상품을 선택한 뒤 결제를 진행해 주세요.</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/ebooks" className="px-4 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold">자명서재</Link>
            <Link href="/apply" className="px-4 py-2 rounded-xl border border-white/15 text-sm font-semibold">정규과정</Link>
          </div>
        </div>
      </main>
    );
  }

  let profileName = '';
  let profilePhone = '';
  if (user) {
    const { data: prof } = await admin
      .from('profiles')
      .select('name, phone')
      .eq('id', user.id)
      .maybeSingle();
    profileName = prof?.name || '';
    profilePhone = prof?.phone || '';
  }

  return (
    <CheckoutClient
      product={product}
      initialCohortId={initialCohortId}
      initialRefCode={refCode}
      initialBuyer={{
        name: profileName,
        email: user?.email || '',
        phone: profilePhone,
      }}
      isTestMode={isPortOneTestMode()}
      isPaymentEnabled={isServerPaymentEnabled()}
    />
  );
}
