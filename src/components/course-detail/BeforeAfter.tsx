"use client";

import React, { useState } from "react";
import type { AidramaBeforeAfterItem } from "@/data/aidramaClassData";

export interface BeforeAfterProps {
  engLabel: string;
  title: string;
  subtitle: string;
  items: AidramaBeforeAfterItem[];
}

/**
 * 연출 Before & After 비교 컴포넌트
 * - 캐릭터 일관성, 카메라 구도, 스토리텔링 3가지 핵심 차이 비교
 * - 실제 이미지 등록 시 즉시 렌더링, 미등록 시 비교 설명 및 교체 슬롯 표시
 */
export default function BeforeAfter({
  engLabel,
  title,
  subtitle,
  items,
}: BeforeAfterProps) {
  const [activeTab, setActiveTab] = useState<string>(items[0]?.id ?? "");
  const current = items.find((i) => i.id === activeTab) ?? items[0];

  if (!current) return null;

  return (
    <section className="w-full bg-[#F9F6F0] text-[#2E2723] py-16 md:py-24 border-b border-[#E8DFD3]">
      <div className="site-container">
        <div className="max-w-2xl mb-10 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#5C493B]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#24211F] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#5C493B] break-keep">
            {subtitle}
          </p>
        </div>

        {/* 비교 카테고리 선택 탭 */}
        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="연출 비교 항목">
          {items.map((item) => {
            const isSelected = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors motion-reduce:transition-none border ${
                  isSelected
                    ? "bg-[#24211F] text-[#F7F3EB] border-[#24211F]"
                    : "bg-[#F7F3EB] text-[#5C493B] border-[#D4C8B8] hover:border-[#5C493B]"
                }`}
              >
                {item.number}. {item.category}
              </button>
            );
          })}
        </div>

        {/* 선택된 항목의 Before / After 2단 비교 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* BEFORE */}
          <div className="rounded-2xl bg-[#F7F3EB] border border-[#D4C8B8] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#E8DFD2] text-[#5C493B] text-xs font-extrabold tracking-wider uppercase">
                BEFORE
              </span>
              <span className="text-xs text-[#7C6656]">{current.category}</span>
            </div>

            <div className="aspect-[16/10] rounded-xl bg-[#24211F]/10 border border-dashed border-[#B5A798] flex items-center justify-center overflow-hidden p-4 text-center">
              {current.beforeImageUrl ? (
                <img
                  src={current.beforeImageUrl}
                  alt={`${current.category} Before 예시`}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-xs text-[#5C493B] font-medium">
                  Before 비교 이미지 슬롯 (확보 후 교체)
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[#24211F] break-keep">
                {current.beforeTitle}
              </h3>
              <p className="text-sm text-[#5C493B] leading-relaxed break-keep">
                {current.beforeDesc}
              </p>
            </div>
          </div>

          {/* AFTER */}
          <div className="rounded-2xl bg-[#24211F] text-[#F7F3EB] border border-[#463A31] p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#C7A97A] text-[#1A1410] text-xs font-extrabold tracking-wider uppercase">
                AFTER
              </span>
              <span className="text-xs text-[#C7A97A]">{current.category} 적용</span>
            </div>

            <div className="aspect-[16/10] rounded-xl bg-[#161311] border border-[#463A31] flex items-center justify-center overflow-hidden p-4 text-center">
              {current.afterImageUrl ? (
                <img
                  src={current.afterImageUrl}
                  alt={`${current.category} After 예시`}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-xs text-[#C7A97A] font-medium">
                  After 연출 비교 이미지 슬롯 (확보 후 교체)
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[#E6D5B8] break-keep">
                {current.afterTitle}
              </h3>
              <p className="text-sm text-[#D4C8B8] leading-relaxed break-keep">
                {current.afterDesc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
