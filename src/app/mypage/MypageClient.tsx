'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LogOut,
  BookOpen,
  ShoppingBag,
  Ticket,
  Sparkles,
  Download,
  ExternalLink,
  RotateCcw,
  CalendarDays,
} from 'lucide-react';

export interface MypageData {
  userName: string;
  userEmail: string;
  provider: string;
  orders: Array<{
    id: string;
    merchant_uid: string;
    payment_status: string;
    order_status: string;
    total_amount: number;
    created_at: string;
    items?: Array<{ id: string; product_name: string; quantity: number; line_total: number }>;
  }>;
  claims: Array<{
    id: string;
    order_id: string;
    claim_type: string;
    reason: string;
    status: string;
    created_at: string;
  }>;
  entitlements: Array<{
    id: string;
    product_id: string;
    entitlement_type: string;
    productName: string;
    assets: Array<{ id: string; display_name: string }>;
  }>;
  coupons: Array<{
    id: string;
    status: string;
    expires_at: string | null;
    name: string;
    code: string | null;
    discount_type: string;
    discount_value: number;
  }>;
  enrollments: Array<{
    id: string;
    status: string;
    valid_until: string | null;
    cohortTitle: string;
    cohortCode: string;
  }>;
  makeups: Array<{
    id: string;
    status: string;
    valid_until: string;
    cohortTitle: string;
  }>;
  onedayBenefits: Array<{
    id: string;
    total_credits: number;
    used_credits: number;
    remaining_credits: number;
    status: string;
  }>;
}

export default function MypageClient({
  data,
  signOutAction,
}: {
  data: MypageData;
  signOutAction: () => Promise<void>;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const totalOnedayRemaining = data.onedayBenefits
    .filter((b) => b.status === 'active')
    .reduce((sum, b) => sum + b.remaining_credits, 0);

  const handleRequestClaim = async (orderId: string, merchantUid: string) => {
    const reason = prompt(`[${merchantUid}] 취소/환불 요청 사유를 입력해 주세요:`);
    if (!reason) return;
    setNotice(null);
    const res = await fetch('/api/orders/claims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, claimType: 'refund', reason }),
    });
    const resData = await res.json();
    if (!res.ok || !resData.ok) {
      setNotice(`오류: ${resData.message || '요청 실패'}`);
      return;
    }
    setNotice('취소/환불 요청이 정상 접수되었습니다. 관리자 확인 후 안내해 드립니다.');
  };

  const handleDownload = async (assetId: string) => {
    setDownloadingId(assetId);
    setNotice(null);
    try {
      const res = await fetch(`/api/downloads/asset/${assetId}`);
      const resData = await res.json();
      if (!res.ok || !resData.ok || !resData.url) {
        setNotice(resData.message || '다운로드 링크 발급에 실패했습니다.');
        return;
      }
      window.open(resData.url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0B10] text-white pt-24 pb-20 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* 상단 헤더 */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#8A6A3F]/25 pb-6">
          <div>
            <p className="text-xs tracking-[0.2em] text-[#C6A66B] uppercase">MY PAGE</p>
            <h1 className="text-3xl font-extrabold text-[#FAF7F2] mt-1">{data.userName} 님</h1>
            <p className="text-xs text-white/55 mt-1">{data.userEmail} · {data.provider}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/my" className="px-4 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> 내강의실 입장
            </Link>
            <Link href="/schedule" className="px-4 py-2 rounded-xl border border-[#C6A66B]/45 text-sm text-[#E5D3B3] hover:bg-[#C6A66B]/15 flex items-center gap-1.5 transition-colors">
              <CalendarDays className="w-4 h-4 text-[#C6A66B]" /> 교육 일정
            </Link>
            <a
              href="https://cafe.naver.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl border border-white/15 text-sm text-white/85 hover:bg-white/10 flex items-center gap-1.5"
            >
              수강생 카페 <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <form action={signOutAction}>
              <button type="submit" className="px-4 py-2 rounded-xl border border-[#8A6A3F]/30 text-sm text-[#D6C6A8] hover:bg-white/10 flex items-center gap-1.5 cursor-pointer">
                <LogOut className="w-4 h-4" /> 로그아웃
              </button>
            </form>
          </div>
        </div>

        {notice && (
          <div className="p-4 rounded-xl bg-[#C6A66B]/15 border border-[#C6A66B]/40 text-sm text-[#FAF7F2]">{notice}</div>
        )}

        {/* 요약 KPI 4개 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[#141218] border border-white/10">
            <span className="text-xs text-white/55">수강 중 기수</span>
            <p className="text-2xl font-black text-[#C6A66B] mt-1">{data.enrollments.filter((e) => e.status === 'active').length}개</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#141218] border border-white/10">
            <span className="text-xs text-white/55">보충 수강 권한</span>
            <p className="text-2xl font-black text-white mt-1">{data.makeups.filter((m) => m.status === 'active').length}건</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#141218] border border-white/10">
            <span className="text-xs text-white/55">원데이 잔여 혜택</span>
            <p className="text-2xl font-black text-emerald-400 mt-1">{totalOnedayRemaining}회</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#141218] border border-white/10">
            <span className="text-xs text-white/55">사용 가능 쿠폰</span>
            <p className="text-2xl font-black text-white mt-1">{data.coupons.filter((c) => c.status === 'available').length}장</p>
          </div>
        </div>

        {/* 1. 수강 중인 강의 / 보충 수강 / 원데이 혜택 */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#141218] border border-white/10 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-[#D6C6A8] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#C6A66B]" /> 수강 중인 강의 · 보충 수강
            </h2>
            {data.enrollments.length === 0 && data.makeups.length === 0 ? (
              <p className="text-xs text-white/50">보유한 수강권이 없습니다.</p>
            ) : (
              <div className="space-y-2.5">
                {data.enrollments.map((e) => (
                  <div key={e.id} className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-white">{e.cohortTitle}</div>
                      <div className="text-[11px] text-white/50">{e.status === 'active' ? '수강 가능' : e.status}</div>
                    </div>
                    {e.status === 'active' && (
                      <Link href="/my" className="text-xs font-bold text-[#C6A66B]">강의실 →</Link>
                    )}
                  </div>
                ))}
                {data.makeups.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-amber-200">{m.cohortTitle} (보충수강)</div>
                      <div className="text-[11px] text-amber-200/70">만료: {new Date(m.valid_until).toLocaleDateString('ko-KR')}</div>
                    </div>
                    <Link href="/my" className="text-xs font-bold text-amber-300">강의실 →</Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. 구매한 전자책/디지털 자료 & 보유 쿠폰 */}
          <div className="bg-[#141218] border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#D6C6A8] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C6A66B]" /> 구매 디지털 자료 · 보유 쿠폰
            </h2>
            {data.entitlements.length === 0 ? (
              <p className="text-xs text-white/50">구매한 전자책·디지털 상품이 없습니다.</p>
            ) : (
              <div className="space-y-2">
                {data.entitlements.map((ent) => (
                  <div key={ent.id} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                    <div className="text-sm font-semibold text-white">{ent.productName}</div>
                    {ent.assets.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        disabled={downloadingId === a.id}
                        onClick={() => handleDownload(a.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-xs font-bold mr-2 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> {a.display_name}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-xs font-bold text-white/75 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#C6A66B]" /> 보유 쿠폰
              </div>
              {data.coupons.length === 0 ? (
                <p className="text-xs text-white/45">보유한 쿠폰이 없습니다.</p>
              ) : (
                data.coupons.map((c) => (
                  <div key={c.id} className="flex justify-between text-xs p-2.5 rounded-lg bg-black/40 border border-white/10">
                    <span>{c.name} ({c.discount_type === 'fixed' ? `${c.discount_value.toLocaleString()}원` : `${c.discount_value}%`})</span>
                    <span className="text-[#C6A66B] font-semibold">{c.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* 3. 주문 · 결제 내역 및 취소/환불 현황 */}
        <section className="bg-[#141218] border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#D6C6A8] flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#C6A66B]" /> 주문 · 결제 내역
          </h2>
          {data.orders.length === 0 ? (
            <p className="text-xs text-white/50">주문 내역이 없습니다.</p>
          ) : (
            <div className="space-y-3">
              {data.orders.map((o) => {
                const claim = data.claims.find((cl) => cl.order_id === o.id);
                return (
                  <div key={o.id} className="p-4 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-[#C6A66B]">{o.merchant_uid}</div>
                      <div className="text-sm font-bold text-white">
                        {o.items?.[0]?.product_name || '자명스쿨 상품'} · {o.total_amount.toLocaleString()}원
                      </div>
                      <div className="text-[11px] text-white/50">
                        {new Date(o.created_at).toLocaleString('ko-KR')} · 상태: {o.payment_status}
                        {claim ? ` (취소/환불 요청: ${claim.status})` : ''}
                      </div>
                    </div>
                    {o.payment_status !== '환불완료' && o.payment_status !== '취소완료' && !claim && (
                      <button
                        type="button"
                        onClick={() => handleRequestClaim(o.id, o.merchant_uid)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs text-white/80 hover:bg-white/10 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> 취소/환불 요청
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
