import React from "react";
import type { AidramaProblemItem } from "@/data/aidramaClassData";

export interface ProblemEmpathyProps {
  engLabel: string;
  title: string;
  subtitle: string;
  problems: AidramaProblemItem[];
  transitionQuote: string;
  transitionSub: string;
}

/**
 * 고객 고민 및 문제 제기 섹션
 * - 다크 차콜 배경 위에서 창작 욕구와 현실적인 막막함을 공감형으로 정리
 */
export default function ProblemEmpathy({
  engLabel,
  title,
  subtitle,
  problems,
  transitionQuote,
  transitionSub,
}: ProblemEmpathyProps) {
  return (
    <section className="w-full bg-[#161311] bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,169,122,0.12)_0%,rgba(36,33,31,0.85)_55%,#161311_100%)] text-[#FAF7F2] py-16 md:py-24 border-b border-[#2E2723]">
      <div className="site-container">
        <div className="max-w-3xl mb-12 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7F3EB] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#C4B7A8] leading-relaxed break-keep">
            {subtitle}
          </p>
        </div>

        {/* 6가지 고민 리스트 (반복되는 작은 아이콘 카드 대신 편집형 그리드) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {problems.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-[#201C19] border border-[#342C26] flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold tracking-widest text-[#C7A97A] block">
                  {item.number}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#F7F3EB] break-keep">
                  {item.title}
                </h3>
                <p className="text-sm text-[#BFB2A3] leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 전환 카피 */}
        <div className="p-7 sm:p-10 rounded-2xl bg-[#24211F] border border-[#4D3E33] text-center space-y-2.5">
          <p className="text-lg sm:text-2xl font-bold text-[#E6D5B8] leading-snug break-keep">
            “{transitionQuote}”
          </p>
          <p className="text-xs sm:text-sm text-[#BFB2A3] max-w-2xl mx-auto break-keep">
            {transitionSub}
          </p>
        </div>
      </div>
    </section>
  );
}
