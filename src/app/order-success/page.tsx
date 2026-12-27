import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export const metadata: Metadata = {
  title: '주문 완료 | 자명스쿨',
  robots: { index: false, follow: false },
};

export default async function OrderSuccessPage(props: {
  searchParams: Promise<{ merchant_uid?: string }>;
}) {
  const { merchant_uid: merchantUid } = await props.searchParams;
  const admin = createSupabaseAdminClient();

  const { data: order } = merchantUid
    ? await admin
        .from('orders')
        .select('merchant_uid, buyer_name, payment_method, payment_status, total_amount, bank_name, bank_account, account_holder, depositor_name, is_test')
        .eq('merchant_uid', merchantUid)
        .maybeSingle()
    : { data: null };

  return (
    <main className="min-h-screen bg-[#0B0B10] text-white flex items-center justify-center px-4 py-24">
      <div className="max-w-lg w-full bg-[#141218] border border-[#C6A66B]/30 rounded-2xl p-8 space-y-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-[#C6A66B] mx-auto" />
        <div>
          <h1 className="text-2xl font-bold text-[#FAF7F2]">
            {order?.payment_status === '결제완료' ? '결제가 완료되었습니다' : '주문이 정상 접수되었습니다'}
          </h1>
          <p className="text-sm text-white/65 mt-2">
            {order?.merchant_uid ? `주문번호: ${order.merchant_uid}` : '자명스쿨과 함께해 주셔서 감사합니다.'}
          </p>
        </div>

        {order && (
          <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-white/60">결제 금액</span>
              <span className="font-bold text-[#C6A66B]">{Number(order.total_amount).toLocaleString()}원</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">결제 상태</span>
              <span className="font-semibold">{order.payment_status}</span>
            </div>
            {order.payment_method === 'bank_transfer_manual' && order.bank_account && (
              <div className="pt-2 mt-2 border-t border-white/10 text-xs text-white/80 space-y-1">
                <div className="font-bold text-[#D6C6A8]">무통장입금 계좌 안내</div>
                <div>{order.bank_name} {order.bank_account} (예금주: {order.account_holder})</div>
                {order.depositor_name && <div>입금자명: {order.depositor_name}</div>}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link href="/mypage" className="px-5 py-2.5 rounded-xl bg-[#C6A66B] text-[#0B0B10] font-bold text-sm">
            마이페이지 확인
          </Link>
          <Link href="/my" className="px-5 py-2.5 rounded-xl border border-white/15 text-white text-sm font-semibold">
            내강의실 이동
          </Link>
        </div>
      </div>
    </main>
  );
}
