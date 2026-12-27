'use client';

import React, { useState } from 'react';
import { Package, Plus, CheckCircle2, PauseCircle } from 'lucide-react';

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  short_description: string | null;
  product_type: string;
  category: string | null;
  base_price: number;
  sale_price: number | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

const TYPE_LABELS: Record<string, string> = {
  course: '정규 강의',
  oneday: '원데이 클래스',
  digital_ebook: '전자책',
  digital_tool: '제작 도구/템플릿',
  bundle: '묶음 상품',
  physical: '실물 상품',
};

export default function ProductsClient({ initialProducts }: { initialProducts: AdminProduct[] }) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    slug: '',
    name: '',
    product_type: 'course',
    category: '',
    base_price: '',
    sale_price: '',
    short_description: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          base_price: Number(form.base_price || 0),
          sale_price: form.sale_price === '' ? null : Number(form.sale_price),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || '상품 등록에 실패했습니다.');
        return;
      }
      setProducts((prev) => [data.product, ...prev]);
      setForm({ slug: '', name: '', product_type: 'course', category: '', base_price: '', sale_price: '', short_description: '' });
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item: AdminProduct) => {
    const res = await fetch(`/api/admin/products/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !item.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setProducts((prev) => prev.map((p) => (p.id === item.id ? data.product : p)));
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
            <Package className="w-6 h-6 text-[#8E6D38]" />
            상품 관리
          </h1>
          <p className="text-sm text-[#7C6656] mt-1">정규 강의, 원데이 클래스, 전자책 및 디지털 제작 도구를 통합 관리합니다.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E2723] text-[#FAF7F2] text-sm font-semibold hover:bg-[#433830] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C6A66B]" />
          {showForm ? '등록 닫기' : '새 상품 등록'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-[#E8DFD3] rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="text-base font-bold text-[#2E2723]">신규 상품 등록</h2>
          {errorMsg && <p className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{errorMsg}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">슬러그 (영문 ID)</label>
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="ai-branding-master"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">상품명</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="AI 브랜딩 마스터 과정"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">상품 유형</label>
              <select
                value={form.product_type}
                onChange={(e) => setForm({ ...form, product_type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
              >
                {Object.entries(TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">정상가 (원)</label>
              <input
                required
                type="number"
                min={0}
                value={form.base_price}
                onChange={(e) => setForm({ ...form, base_price: e.target.value })}
                placeholder="190000"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">할인가 (선택)</label>
              <input
                type="number"
                min={0}
                value={form.sale_price}
                onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
                placeholder="비워두면 정상가 적용"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">카테고리 (선택)</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="AI 브랜딩"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">한 줄 설명</label>
            <input
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              placeholder="상품에 대한 간단한 소개"
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold hover:bg-[#b59355] disabled:opacity-50 cursor-pointer"
            >
              {saving ? '등록 중...' : '상품 저장'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4 font-semibold">상품명 / 슬러그</th>
                <th className="py-3 px-4 font-semibold">유형</th>
                <th className="py-3 px-4 font-semibold">가격</th>
                <th className="py-3 px-4 font-semibold">판매 상태</th>
                <th className="py-3 px-4 font-semibold text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#8C7B6E]">등록된 상품이 없습니다.</td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#2E2723]">{p.name}</div>
                      <div className="text-xs text-[#8C7B6E]">{p.slug}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4EFE6] text-[#6E5636]">
                        {TYPE_LABELS[p.product_type] || p.product_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#2E2723]">
                      {p.sale_price !== null ? (
                        <div>
                          <span className="line-through text-xs text-[#A8988B] mr-1.5">{p.base_price.toLocaleString()}원</span>
                          <span className="text-[#8E6D38] font-bold">{p.sale_price.toLocaleString()}원</span>
                        </div>
                      ) : (
                        `${p.base_price.toLocaleString()}원`
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {p.is_active ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 판매중
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                          <PauseCircle className="w-3.5 h-3.5" /> 판매중지
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(p)}
                        className="px-3 py-1.5 rounded-lg border border-[#E0D5C5] text-xs font-semibold text-[#4A3F35] hover:bg-[#FAF7F2] cursor-pointer"
                      >
                        {p.is_active ? '판매중지' : '판매재개'}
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
