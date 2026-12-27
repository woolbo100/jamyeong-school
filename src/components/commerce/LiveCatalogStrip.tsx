'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

interface LiveProduct {
  id: string;
  slug: string;
  name: string;
  short_description: string | null;
  product_type: string;
  base_price: number;
  sale_price: number | null;
  cohorts?: Array<{ id: string; cohort_code: string; title: string; status: string }>;
}

/**
 * DB에 판매중(is_active=true)으로 등록된 상품이 있을 때만
 * 기존 정적 페이지 디자인을 해치지 않고 바로 신청/결제 섹션을 연결합니다.
 */
export default function LiveCatalogStrip({
  productType,
  heading,
}: {
  productType: 'digital_ebook' | 'course' | 'oneday';
  heading: string;
}) {
  const [products, setProducts] = useState<LiveProduct[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`/api/products?type=${encodeURIComponent(productType)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.ok && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [productType]);

  if (products.length === 0) return null;

  return (
    <section className="py-12 px-6 border-t border-[#E8DFD3]/80 bg-[#FAF7F2]">
      <div className="max-w-[1280px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl md:text-2xl font-bold text-[#2E2723] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#8E6D38]" />
            {heading}
          </h2>
          <span className="text-xs font-semibold text-[#8E6D38]">실시간 신청 가능</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => {
            const hasSale = p.sale_price !== null && p.sale_price < p.base_price;
            const displayPrice = hasSale ? Number(p.sale_price) : p.base_price;
            const openCohort = p.cohorts?.[0];
            const checkoutHref = openCohort
              ? `/checkout?product=${encodeURIComponent(p.slug)}&cohort=${encodeURIComponent(openCohort.id)}`
              : `/checkout?product=${encodeURIComponent(p.slug)}`;

            return (
              <div
                key={p.id}
                className="bg-white border border-[#E8DFD3] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm hover:border-[#C6A66B] transition-colors"
              >
                <div className="space-y-2">
                  {openCohort && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C6A66B]/15 text-[#8E6D38]">
                      {openCohort.title}
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-[#2E2723] break-keep">{p.name}</h3>
                  {p.short_description && (
                    <p className="text-sm text-[#6E5C4E] leading-relaxed break-keep">{p.short_description}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F0E8DC] flex items-center justify-between gap-3">
                  <div>
                    {hasSale && (
                      <span className="block text-xs line-through text-[#A8988B]">{p.base_price.toLocaleString()}원</span>
                    )}
                    <span className="text-lg font-extrabold text-[#2E2723]">{displayPrice.toLocaleString()}원</span>
                  </div>
                  <Link
                    href={checkoutHref}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E2723] text-[#FAF7F2] text-sm font-bold hover:bg-[#433830] transition-colors"
                  >
                    신청·결제
                    <ArrowRight className="w-4 h-4 text-[#C6A66B]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
