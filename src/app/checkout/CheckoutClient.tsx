'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { ShieldCheck, Ticket, CreditCard, Building2 } from 'lucide-react';

export interface CheckoutProduct {
  id: string;
  slug: string;
  name: string;
  short_description: string | null;
  product_type: string;
  base_price: number;
  sale_price: number | null;
  sale_starts_at: string | null;
  sale_ends_at: string | null;
  cohorts: Array<{ id: string; cohort_code: string; title: string; status: string }>;
  options: Array<{ id: string; name: string; price_delta: number }>;
}

declare global {
  interface Window {
    IMP?: {
      init: (storeCode: string) => void;
      request_pay: (
        data: Record<string, unknown>,
        callback: (rsp: { success: boolean; imp_uid?: string; merchant_uid?: string; error_msg?: string }) => void
      ) => void;
    };
  }
}

export default function CheckoutClient({
  product,
  initialCohortId,
  initialRefCode,
  initialBuyer,
  isTestMode,
  isPaymentEnabled,
}: {
  product: CheckoutProduct;
  initialCohortId: string;
  initialRefCode: string;
  initialBuyer: { name: string; email: string; phone: string };
  isTestMode: boolean;
  isPaymentEnabled: boolean;
}) {
  const router = useRouter();
  const [cohortId, setCohortId] = useState(initialCohortId || product.cohorts[0]?.id || '');
  const [optionId, setOptionId] = useState(product.options[0]?.id || '');
  const [buyerName, setBuyerName] = useState(initialBuyer.name);
  const [buyerEmail, setBuyerEmail] = useState(initialBuyer.email);
  const [buyerPhone, setBuyerPhone] = useState(initialBuyer.phone);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank_transfer_manual'>('card');
  const [depositorName, setDepositorName] = useState(initialBuyer.name);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; name: string; discountAmount: number } | null>(null);
  const [refCode, setRefCode] = useState(initialRefCode);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const selectedOption = product.options.find((o) => o.id === optionId);
  const hasSale = product.sale_price !== null && product.sale_price < product.base_price;
  const baseUnitPrice = hasSale ? Number(product.sale_price) : product.base_price;
  const subtotal = Math.max(0, baseUnitPrice + Number(selectedOption?.price_delta || 0));
  const discount = appliedCoupon?.discountAmount || 0;
  const finalTotal = Math.max(0, subtotal - discount);

  // URL ref 코드 서버 추적
  useEffect(() => {
    if (!initialRefCode) return;
    fetch('/api/affiliate/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partnerCode: initialRefCode, landingPath: `/checkout?product=${product.slug}` }),
    }).catch(() => {});
  }, [initialRefCode, product.slug]);

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    if (!couponCode.trim()) return;
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        couponCode: couponCode.trim(),
        subtotalAmount: subtotal,
        productIds: [product.id],
        productTypes: [product.product_type],
        hasSaleItem: hasSale,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setAppliedCoupon(null);
      setCouponMsg(data.message || '쿠폰을 적용할 수 없습니다.');
      return;
    }
    setAppliedCoupon({
      code: couponCode.trim().toUpperCase(),
      name: data.couponName || '할인 쿠폰',
      discountAmount: Number(data.discountAmount || 0),
    });
    setCouponMsg(`적용 완료: -${Number(data.discountAmount || 0).toLocaleString()}원`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const prepRes = await fetch('/api/orders/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName,
          buyerEmail,
          buyerPhone,
          paymentMethod,
          depositorName: paymentMethod === 'bank_transfer_manual' ? depositorName || buyerName : null,
          couponCode: appliedCoupon?.code,
          affiliateCode: refCode.trim() || null,
          items: [
            {
              productId: product.id,
              optionId: optionId || null,
              cohortId: cohortId || null,
              quantity: 1,
            },
          ],
        }),
      });
      const prepData = await prepRes.json();
      if (!prepRes.ok || !prepData.ok) {
        setErrorMsg(prepData.message || '주문 생성에 실패했습니다.');
        return;
      }

      const order = prepData.order;

      if (paymentMethod === 'bank_transfer_manual') {
        router.push(`/order-success?merchant_uid=${encodeURIComponent(order.merchantUid)}`);
        return;
      }

      // PortOne 테스트 결제 연동
      const storeCode = process.env.NEXT_PUBLIC_PORTONE_STORE_CODE;
      const pgId = process.env.NEXT_PUBLIC_PORTONE_PG_ID;
      if (!storeCode || !pgId || !window.IMP) {
        setErrorMsg('PortOne 테스트 상점 코드(NEXT_PUBLIC_PORTONE_STORE_CODE / NEXT_PUBLIC_PORTONE_PG_ID)가 아직 설정되지 않았습니다. 무통장입금 신청으로 주문 흐름을 테스트할 수 있습니다.');
        return;
      }

      window.IMP.init(storeCode);
      window.IMP.request_pay(
        {
          pg: pgId,
          pay_method: 'card',
          merchant_uid: order.merchantUid,
          name: product.name,
          amount: order.totalAmount,
          buyer_email: buyerEmail,
          buyer_name: buyerName,
          buyer_tel: buyerPhone,
        },
        async (rsp) => {
          if (!rsp.success || !rsp.imp_uid) {
            router.push(`/checkout/fail?message=${encodeURIComponent(rsp.error_msg || '결제가 취소되었습니다.')}&product=${encodeURIComponent(product.slug)}`);
            return;
          }
          const compRes = await fetch('/api/payments/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ impUid: rsp.imp_uid, merchantUid: order.merchantUid }),
          });
          const compData = await compRes.json();
          if (!compRes.ok || !compData.ok) {
            router.push(`/checkout/fail?message=${encodeURIComponent(compData.message || '결제 검증 실패')}&product=${encodeURIComponent(product.slug)}`);
            return;
          }
          router.push(`/order-success?merchant_uid=${encodeURIComponent(order.merchantUid)}`);
        }
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0B10] text-white pt-24 pb-20 px-4">
      {process.env.NEXT_PUBLIC_PORTONE_STORE_CODE && (
        <Script src="https://cdn.iamport.kr/v1/iamport.js" strategy="afterInteractive" />
      )}

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs tracking-[0.2em] text-[#C6A66B] uppercase">JAMYEONG CHECKOUT</p>
            <h1 className="text-2xl md:text-3xl font-bold text-[#FAF7F2] mt-1">주문 및 결제</h1>
          </div>
          {isTestMode && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
              TEST MODE (실결제 차단)
            </span>
          )}
        </div>

        {!isPaymentEnabled && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 text-sm text-amber-200">
            현재 결제 시스템 점검 모드(<code>SERVER_PAYMENT_ENABLED</code> 비활성)입니다. 테스트 주문 생성을 하려면 로컬 환경에서 활성화해 주세요.
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-400/30 text-sm text-rose-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. 상품 정보 */}
          <section className="bg-[#141218] border border-[#8A6A3F]/25 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#D6C6A8]">1. 주문 상품</h2>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-bold text-lg text-white">{product.name}</div>
                {product.short_description && (
                  <p className="text-xs text-white/60 mt-0.5">{product.short_description}</p>
                )}
              </div>
              <div className="text-right font-bold text-[#C6A66B] text-lg">
                {subtotal.toLocaleString()}원
              </div>
            </div>

            {product.cohorts.length > 0 && (
              <div>
                <label className="block text-xs text-white/70 mb-1.5">수강 기수 선택</label>
                <select
                  required
                  value={cohortId}
                  onChange={(e) => setCohortId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                >
                  {product.cohorts.map((c) => (
                    <option key={c.id} value={c.id}>[{c.cohort_code}] {c.title}</option>
                  ))}
                </select>
              </div>
            )}

            {product.options.length > 0 && (
              <div>
                <label className="block text-xs text-white/70 mb-1.5">옵션 선택</label>
                <select
                  value={optionId}
                  onChange={(e) => setOptionId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                >
                  {product.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} {o.price_delta !== 0 ? `(${o.price_delta > 0 ? '+' : ''}${o.price_delta.toLocaleString()}원)` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </section>

          {/* 2. 구매자 정보 */}
          <section className="bg-[#141218] border border-[#8A6A3F]/25 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#D6C6A8]">2. 구매자 정보</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1">이름 *</label>
                <input
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1">이메일 *</label>
                <input
                  required
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1">연락처</label>
                <input
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="010-0000-0000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1">추천인 코드 (선택)</label>
                <input
                  value={refCode}
                  onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                  placeholder="추천 코드가 있으면 입력"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white uppercase"
                />
              </div>
            </div>
          </section>

          {/* 3. 쿠폰 및 결제 수단 */}
          <section className="bg-[#141218] border border-[#8A6A3F]/25 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#D6C6A8] flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#C6A66B]" /> 3. 쿠폰 및 결제 수단
            </h2>
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="쿠폰 코드 입력"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white uppercase"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2.5 rounded-xl border border-[#C6A66B]/50 text-[#D6C6A8] text-sm font-semibold hover:bg-[#C6A66B]/10 cursor-pointer"
              >
                적용
              </button>
            </div>
            {couponMsg && <p className="text-xs text-[#C6A66B]">{couponMsg}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-[#C6A66B] bg-[#C6A66B]/15 text-white'
                    : 'border-white/15 text-white/70'
                }`}
              >
                <CreditCard className="w-4 h-4 text-[#C6A66B]" />
                <span className="text-sm font-semibold">카드 / 간편결제 (테스트)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('bank_transfer_manual')}
                className={`p-3.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
                  paymentMethod === 'bank_transfer_manual'
                    ? 'border-[#C6A66B] bg-[#C6A66B]/15 text-white'
                    : 'border-white/15 text-white/70'
                }`}
              >
                <Building2 className="w-4 h-4 text-[#C6A66B]" />
                <span className="text-sm font-semibold">무통장입금 신청</span>
              </button>
            </div>

            {paymentMethod === 'bank_transfer_manual' && (
              <div>
                <label className="block text-xs text-white/70 mb-1">입금자명</label>
                <input
                  value={depositorName}
                  onChange={(e) => setDepositorName(e.target.value)}
                  placeholder="실제 입금하실 분 성함"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
            )}
          </section>

          {/* 4. 최종 금액 & 결제 버튼 */}
          <section className="bg-[#141218] border border-[#C6A66B]/40 rounded-2xl p-6 space-y-3">
            <div className="flex justify-between text-sm text-white/70">
              <span>상품 금액</span>
              <span>{subtotal.toLocaleString()}원</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-[#C6A66B]">
                <span>쿠폰 할인 ({appliedCoupon?.name})</span>
                <span>-{discount.toLocaleString()}원</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-white border-t border-white/10 pt-3">
              <span>최종 결제 금액</span>
              <span className="text-[#C6A66B]">{finalTotal.toLocaleString()}원</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-br from-[#C6A66B] to-[#9E7C47] text-[#0B0B10] font-extrabold text-base hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? '처리 중...'
                : paymentMethod === 'bank_transfer_manual'
                  ? `${finalTotal.toLocaleString()}원 무통장입금 신청하기`
                  : `${finalTotal.toLocaleString()}원 결제하기`}
            </button>

            <p className="text-[11px] text-white/45 flex items-center justify-center gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C6A66B]" />
              모든 금액과 쿠폰·추천인은 서버에서 최종 재검증됩니다.
            </p>
          </section>
        </form>
      </div>
    </main>
  );
}
