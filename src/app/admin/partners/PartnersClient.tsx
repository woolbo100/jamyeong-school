'use client';

import React, { useState } from 'react';
import { Handshake, Plus } from 'lucide-react';

export interface AdminPartner {
  id: string;
  partner_code: string;
  name: string;
  email: string | null;
  commission_rate: number;
  status: 'active' | 'paused' | 'terminated';
  created_at: string;
}

export default function PartnersClient({ initialPartners }: { initialPartners: AdminPartner[] }) {
  const [partners, setPartners] = useState<AdminPartner[]>(initialPartners);
  const [form, setForm] = useState({ partner_code: '', name: '', email: '', commission_rate: '10' });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          commission_rate: Number(form.commission_rate || 10),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || '추천인 등록 실패');
        return;
      }
      setPartners((prev) => [data.partner, ...prev]);
      setForm({ partner_code: '', name: '', email: '', commission_rate: '10' });
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (p: AdminPartner) => {
    const nextStatus = p.status === 'active' ? 'paused' : 'active';
    const res = await fetch(`/api/admin/partners/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setPartners((prev) => prev.map((x) => (x.id === p.id ? data.partner : x)));
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
          <Handshake className="w-6 h-6 text-[#8E6D38]" />
          추천인 · 파트너 관리
        </h1>
        <p className="text-sm text-[#7C6656] mt-1">추천 코드, 파트너별 수수료율 및 활동 상태를 관리합니다.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-4 shadow-sm">
        <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#8E6D38]" /> 새 추천인 등록
        </h2>
        {errorMsg && <p className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{errorMsg}</p>}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            required
            value={form.partner_code}
            onChange={(e) => setForm({ ...form, partner_code: e.target.value })}
            placeholder="추천 코드 (예: JM_MENTOR01)"
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm uppercase"
          />
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="파트너 이름"
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="이메일 (선택)"
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
          <input
            required
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={form.commission_rate}
            onChange={(e) => setForm({ ...form, commission_rate: e.target.value })}
            placeholder="수수료율 (%)"
            className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold hover:bg-[#b59355] cursor-pointer"
          >
            {saving ? '등록 중...' : '추천인 등록'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">코드 / 이름</th>
                <th className="py-3 px-4">이메일</th>
                <th className="py-3 px-4">수수료율</th>
                <th className="py-3 px-4">상태</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {partners.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-[#8C7B6E]">등록된 추천인이 없습니다.</td></tr>
              ) : (
                partners.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#8E6D38] font-mono">{p.partner_code}</div>
                      <div className="text-xs text-[#2E2723]">{p.name}</div>
                    </td>
                    <td className="py-3 px-4 text-[#5C4E42]">{p.email || '-'}</td>
                    <td className="py-3 px-4 font-bold text-[#2E2723]">{p.commission_rate}%</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                      }`}>
                        {p.status === 'active' ? '활성' : '일시중지'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(p)}
                        className="px-3 py-1 rounded-lg border border-[#E0D5C5] text-xs font-semibold text-[#4A3F35] hover:bg-[#FAF7F2] cursor-pointer"
                      >
                        {p.status === 'active' ? '일시중지' : '활성화'}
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
