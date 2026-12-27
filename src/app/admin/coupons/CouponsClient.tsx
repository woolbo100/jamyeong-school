'use client';

import React, { useState } from 'react';
import { Ticket, Plus } from 'lucide-react';

export interface AdminCoupon {
  id: string;
  name: string;
  code: string | null;
  discount_type: 'fixed' | 'percent';
  discount_value: number;
  min_order_amount: number;
  issue_type: string;
  is_active: boolean;
  created_at: string;
}

export default function CouponsClient({ initialCoupons }: { initialCoupons: AdminCoupon[] }) {
  const [coupons, setCoupons] = useState<AdminCoupon[]>(initialCoupons);
  const [form, setForm] = useState({
    name: '',
    code: '',
    discount_type: 'fixed',
    discount_value: '',
    min_order_amount: '0',
    issue_type: 'code',
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          discount_value: Number(form.discount_value || 0),
          min_order_amount: Number(form.min_order_amount || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || '쿠폰 생성 실패');
        return;
      }
      setCoupons((prev) => [data.coupon, ...prev]);
      setForm({ name: '', code: '', discount_type: 'fixed', discount_value: '', min_order_amount: '0', issue_type: 'code' });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: AdminCoupon) => {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !c.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setCoupons((prev) => prev.map((x) => (x.id === c.id ? data.coupon : x)));
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
          <Ticket className="w-6 h-6 text-[#8E6D38]" />
          쿠폰 관리
        </h1>
        <p className="text-sm text-[#7C6656] mt-1">할인 쿠폰 코드 발급, 최소 주문 금액 및 활성 상태를 관리합니다.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-4 shadow-sm">
        <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#8E6D38]" /> 새 쿠폰 등록
        </h2>
        {errorMsg && <p className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{errorMsg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="쿠폰명 (예: 원데이 수강생 할인)"
            className="md:col-span-2 px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
          <input
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="쿠폰코드 (예: JM10000)"
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm uppercase"
          />
          <select
            value={form.discount_type}
            onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
          >
            <option value="fixed">정액 할인 (원)</option>
            <option value="percent">정률 할인 (%)</option>
          </select>
          <input
            required
            type="number"
            min={1}
            value={form.discount_value}
            onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
            placeholder="할인값"
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#5C4E42]">
            <span>최소 주문금액(원):</span>
            <input
              type="number"
              min={0}
              value={form.min_order_amount}
              onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })}
              className="w-28 px-2.5 py-1.5 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold hover:bg-[#b59355] cursor-pointer"
          >
            {saving ? '저장 중...' : '쿠폰 생성'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">쿠폰명 / 코드</th>
                <th className="py-3 px-4">할인</th>
                <th className="py-3 px-4">최소 주문</th>
                <th className="py-3 px-4">상태</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {coupons.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-[#8C7B6E]">등록된 쿠폰이 없습니다.</td></tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#2E2723]">{c.name}</div>
                      <div className="text-xs text-[#8E6D38] font-mono">{c.code || '(직접 발급형)'}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-[#2E2723]">
                      {c.discount_type === 'fixed' ? `${c.discount_value.toLocaleString()}원` : `${c.discount_value}%`}
                    </td>
                    <td className="py-3 px-4 text-[#5C4E42]">{c.min_order_amount.toLocaleString()}원</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                      }`}>
                        {c.is_active ? '활성' : '중지'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        className="px-3 py-1 rounded-lg border border-[#E0D5C5] text-xs font-semibold text-[#4A3F35] hover:bg-[#FAF7F2] cursor-pointer"
                      >
                        {c.is_active ? '중지' : '활성화'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
