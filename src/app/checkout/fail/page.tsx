import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: '결제 실패/취소 | 자명스쿨',
  robots: { index: false, follow: false },
};

export default async function CheckoutFailPage(props: {
  searchParams: Promise<{ message?: string; product?: string }>;
}) {
  const { message, product } = await props.searchParams;

  return (
    <main className="min-h-screen bg-[#0B0B10] text-white flex items-center justify-center px-4 py-24">
      <div className="max-w-md w-full bg-[#141218] border border-rose-500/30 rounded-2xl p-8 text-center space-y-5">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <div>
          <h1 className="text-xl font-bold text-white">결제가 완료되지 않았습니다</h1>
          <p className="text-sm text-white/65 mt-2 break-keep">
            {message || '사용자에 의해 결제가 취소되었거나 승인 중 오류가 발생했습니다.'}
          </p>
        </div>
        <div className="flex justify-center gap-3 pt-2">
          {product && (
            <Link
              href={`/checkout?product=${encodeURIComponent(product)}`}
              className="px-5 py-2.5 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold"
            >
              다시 시도하기
            </Link>
          )}
          <Link href="/" className="px-5 py-2.5 rounded-xl border border-white/15 text-sm font-semibold">
            홈으로 이동
          </Link>
        </div>
      </div>
    </main>
  );
}
