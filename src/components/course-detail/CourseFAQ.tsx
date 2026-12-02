"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { AidramaFaqItem } from "@/data/aidramaClassData";

export interface CoursePreparationItem {
  title: string;
  description: string;
}

export interface CourseFAQProps {
  prepEngLabel: string;
  prepTitle: string;
  prepSubtitle: string;
  preparations: CoursePreparationItem[];
  faqEngLabel: string;
  faqTitle: string;
  faqSubtitle: string;
  faqs: AidramaFaqItem[];
}

/**
 * 준비물 & 자주 묻는 질문(FAQ) 섹션
 * - 크림 아이보리(#F7F3EB) 배경으로 가독성 확보
 * - 아코디언 형태로 깔끔하게 정리 (첫 번째 질문 기본 펼침)
 */
export default function CourseFAQ({
  prepEngLabel,
  prepTitle,
  prepSubtitle,
  preparations,
  faqEngLabel,
  faqTitle,
  faqSubtitle,
  faqs,
}: CourseFAQProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section className="w-full bg-[#F9F6F0] text-[#2E2723] py-16 md:py-24 border-b border-[#E8DFD3]">
      <div className="site-container space-y-16">
        {/* 1. 수업 전 준비물 및 확인 사항 */}
        <div>
          <div className="max-w-2xl mb-10 space-y-2.5">
            <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#5C493B]">
              {prepEngLabel}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#24211F] break-keep">
              {prepTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5C493B] break-keep">
              {prepSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {preparations.map((prep) => (
              <div
                key={prep.title}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E5DAC8] space-y-1.5"
              >
                <h3 className="text-base sm:text-lg font-bold text-[#24211F]">
                  {prep.title}
                </h3>
                <p className="text-sm text-[#5C493B] leading-relaxed break-keep">
                  {prep.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 2. 자주 묻는 질문 */}
        <div>
          <div className="max-w-2xl mb-10 space-y-2.5">
            <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#5C493B]">
              {faqEngLabel}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#24211F] break-keep">
              {faqTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5C493B] break-keep">
              {faqSubtitle}
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white border border-[#E5DAC8] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#24211F] break-keep">
                      <span className="text-[#8E6D38] mr-2">Q.</span>
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5C493B] shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-[#4A3F35] leading-relaxed break-keep border-t border-[#F0E8DC]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
