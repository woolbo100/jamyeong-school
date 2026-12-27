'use client';

import React, { useState } from 'react';
import { ShoppingBag, Search, CheckCircle2, RotateCcw, Eye } from 'lucide-react';

export interface AdminOrderRow {
  id: string;
  merchant_uid: string;
  buyer_name: string;
  buyer_email: string;
  payment_method: string | null;
  payment_status: string;
  order_status: string;
  subtotal_amount: number;
  discount_amount: number;
  total_amount: number;
  depositor_name: string | null;
  is_test: boolean;
  created_at: string;
  items?: Array<{ id: string; product_name: string; product_type: string; quantity: number; line_total: number }>;
}

const STATUS_FILTERS = ['all', '결제대기', '결제완료', '환불완료', '취소완료'];

export default function OrdersClient({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);
  const [refundTarget, setRefundTarget] = useState<AdminOrderRow | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('관리자 환불 처리');
  const [revokeEntitlements, setRevokeEntitlements] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchOrders = async (nextStatus = statusFilter, nextQ = query) => {
    const params = new URLSearchParams();
    if (nextStatus !== 'all') params.set('status', nextStatus);
    if (nextQ.trim()) params.set('q', nextQ.trim());
    const res = await fetch(`/api/admin/orders?${params.toString()}`);
    const data = await res.json();
    if (res.ok && data.ok) setOrders(data.orders);
  };

  const handleConfirmDeposit = async (order: AdminOrderRow) => {
    if (!confirm(`[${order.merchant_uid}] 무통장입금을 확인하고 수강권/권한을 부여할까요?`)) return;
    setBusyId(order.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/confirm-deposit`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(`오류: ${data.message}`);
        return;
      }
      setNotice(data.alreadyPaid ? '이미 입금 확인된 주문입니다.' : '입금 확인 및 권한 부여가 완료되었습니다.');
      await fetchOrders();
    } finally {
      setBusyId(null);
    }
  };

  const openRefundModal = (order: AdminOrderRow) => {
    setRefundTarget(order);
    setRefundAmount(String(order.total_amount));
    setRefundReason('관리자 취소/환불 처리');
    setRevokeEntitlements(true);
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    setBusyId(refundTarget.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/orders/${refundTarget.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: refundReason,
          refundAmount: refundTarget.payment_status === '결제완료' ? Number(refundAmount) : undefined,
          revokeEntitlements,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(`오류: ${data.message}`);
        return;
      }
      setNotice(
        data.alreadyProcessed
          ? '이미 취소/환불된 주문입니다.'
          : data.status === 'partial_refunded'
            ? `부분 환불(${Number(data.refundAmount || 0).toLocaleString()}원) 완료 (잔여 ${Number(data.remainingRefundable || 0).toLocaleString()}원)`
            : '전액 취소/환불 처리가 완료되었습니다.'
      );
      setRefundTarget(null);
      await fetchOrders();
    } finally {
      setBusyId(null);
    }
  };

  const paidRevenue = orders
    .filter((o) => o.payment_status === '결제완료')
    .reduce((acc, o) => acc + Number(o.total_amount || 0), 0);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#8E6D38]" />
            주문 · 매출 관리
          </h1>
          <p className="text-sm text-[#7C6656] mt-1">주문 상태 조회, 무통장입금 확인, 취소·환불 및 권한 회수를 관리합니다.</p>
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-white border border-[#E8DFD3] text-right">
          <span className="text-[11px] text-[#7C6656] block">현재 목록 결제완료 합계</span>
          <span className="text-lg font-black text-[#8E6D38]">{paidRevenue.toLocaleString()}원</span>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C6A66B]/40 text-sm text-[#2E2723]">
          {notice}
        </div>
      )}

      {/* 필터 & 검색 */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                fetchOrders(st, query);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#2E2723] text-[#FAF7F2]'
                  : 'bg-white border border-[#E8DFD3] text-[#5C4E42] hover:bg-[#FAF7F2]'
              }`}
            >
              {st === 'all' ? '전체' : st}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrders(statusFilter, query);
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-[#8C7B6E] absolute left-3 top-2.5" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="주문번호 / 이름 / 이메일"
              className="pl-9 pr-3 py-2 rounded-lg border border-[#E0D5C5] bg-white text-xs w-60"
            />
          </div>
          <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#C6A66B] text-[#141210] text-xs font-bold cursor-pointer">
            검색
          </button>
        </form>
      </div>

      {/* 주문 목록 */}
      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">주문번호 / 일시</th>
                <th className="py-3 px-4">구매자</th>
                <th className="py-3 px-4">상품</th>
                <th className="py-3 px-4">결제금액</th>
                <th className="py-3 px-4">상태</th>
                <th className="py-3 px-4 text-right">처리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {orders.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-[#8C7B6E]">조회된 주문이 없습니다.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs font-bold text-[#2E2723] flex items-center gap-1.5">
                        {o.merchant_uid}
                        {o.is_test && <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-100 text-amber-800">TEST</span>}
                      </div>
                      <div className="text-[11px] text-[#8C7B6E]">{new Date(o.created_at).toLocaleString('ko-KR')}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#2E2723]">{o.buyer_name}</div>
                      <div className="text-xs text-[#8C7B6E]">{o.buyer_email}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4A3F35]">
                      {o.items && o.items.length > 0
                        ? `${o.items[0].product_name}${o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ''}`
                        : '-'}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#2E2723]">
                      {o.total_amount.toLocaleString()}원
                      {o.discount_amount > 0 && (
                        <div className="text-[11px] font-normal text-[#8E6D38]">할인 -{o.discount_amount.toLocaleString()}원</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        o.payment_status === '결제완료'
                          ? 'bg-emerald-50 text-emerald-700'
                          : o.payment_status === '결제대기'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelected(o)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E0D5C5] text-xs font-semibold text-[#4A3F35] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> 상세
                      </button>
                      {o.payment_method === 'bank_transfer_manual' && o.payment_status === '결제대기' && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => handleConfirmDeposit(o)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> 입금확인
                        </button>
                      )}
                      {o.payment_status !== '환불완료' && o.payment_status !== '취소완료' && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => openRefundModal(o)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> 취소/환불
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 취소/부분·전액 환불 모달 */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setRefundTarget(null)}>
          <form onSubmit={handleRefundSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DFD3] pb-3">
              <h3 className="font-bold text-[#2E2723]">취소 / 부분·전액 환불 ({refundTarget.merchant_uid})</h3>
              <button type="button" onClick={() => setRefundTarget(null)} className="text-sm text-[#8C7B6E] cursor-pointer">닫기</button>
            </div>
            {refundTarget.payment_status === '결제완료' && (
              <div>
                <label className="block text-xs font-semibold text-[#5C4E42] mb-1">
                  환불 금액 (결제 총액 {refundTarget.total_amount.toLocaleString()}원)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={refundTarget.total_amount}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
                />
                <p className="text-[11px] text-[#8C7B6E] mt-1">부분 환불 시 쿠폰은 자동 복원되지 않으며, 기사용 원데이 이력은 보존됩니다.</p>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">환불 사유 (감사 로그 기록)</label>
              <input
                required
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <label className="flex items-start gap-2 text-xs text-[#4A3F35] cursor-pointer">
              <input
                type="checkbox"
                checked={revokeEntitlements}
                onChange={(e) => setRevokeEntitlements(e.target.checked)}
                className="mt-0.5"
              />
              <span>수강권 및 미사용 교육 혜택 회수 (수강 계약 종료 시 체크 / 가격 조정 부분 환불 시 해제 가능)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setRefundTarget(null)} className="px-4 py-2 rounded-xl border border-[#E0D5C5] text-xs font-semibold cursor-pointer">
                취소
              </button>
              <button type="submit" disabled={busyId === refundTarget.id} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50">
                {busyId === refundTarget.id ? '처리 중...' : '환불 실행'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 주문 상세 모달 */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DFD3] pb-3">
              <h3 className="font-bold text-[#2E2723]">주문 상세 ({selected.merchant_uid})</h3>
              <button type="button" onClick={() => setSelected(null)} className="text-sm text-[#8C7B6E] cursor-pointer">닫기</button>
            </div>
            <div className="text-xs space-y-1.5 text-[#4A3F35]">
              <div><strong>구매자:</strong> {selected.buyer_name} ({selected.buyer_email})</div>
              <div><strong>결제수단:</strong> {selected.payment_method || '-'} {selected.depositor_name ? `(입금자: ${selected.depositor_name})` : ''}</div>
              <div><strong>금액:</strong> 소계 {selected.subtotal_amount.toLocaleString()}원 / 할인 {selected.discount_amount.toLocaleString()}원 / 최종 {selected.total_amount.toLocaleString()}원</div>
              <div><strong>상태:</strong> {selected.payment_status} ({selected.order_status})</div>
            </div>
            <div className="border-t border-[#E8DFD3] pt-3 space-y-1.5">
              <div className="text-xs font-bold text-[#2E2723]">주문 상품</div>
              {(selected.items || []).map((it) => (
                <div key={it.id} className="flex justify-between text-xs text-[#5C4E42]">
                  <span>{it.product_name} × {it.quantity}</span>
                  <span>{it.line_total.toLocaleString()}원</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
