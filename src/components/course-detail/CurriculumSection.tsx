import React from "react";
import type { AidramaCurriculumStep } from "@/data/aidramaClassData";

export interface CurriculumSectionProps {
  engLabel: string;
  title: string;
  subtitle: string;
  steps: AidramaCurriculumStep[];
}

/**
 * 5단계 실전 커리큘럼 섹션
 * - 각 단계별로 [무엇을 배우는가 / 무엇을 실습하는가 / 어떤 결과물을 얻는가] 명확히 표기
 */
export default function CurriculumSection({
  engLabel,
  title,
  subtitle,
  steps,
}: CurriculumSectionProps) {
  return (
    <section className="w-full bg-[#F9F6F0] text-[#2E2723] py-16 md:py-24 border-b border-[#E8DFD3]">
      <div className="site-container">
        <div className="max-w-2xl mb-12 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#5C493B]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#24211F] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#5C493B] leading-relaxed break-keep">
            {subtitle}
          </p>
        </div>

        <div className="space-y-5">
          {steps.map((item) => (
            <article
              key={item.step}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5DAC8] shadow-2xs space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFE8DC]">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-md bg-[#24211F] text-[#E6D5B8] text-xs font-extrabold tracking-wider">
                    {item.step}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#24211F] break-keep">
                    {item.title}
                  </h3>
                </div>

                <div className="px-3.5 py-1.5 rounded-lg bg-[#F7F3EB] border border-[#DFD2BE] text-xs font-bold text-[#5C493B]">
                  결과물: {item.outcome}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-[#8E6D38] block">
                    무엇을 배우는가
                  </span>
                  <p className="text-sm text-[#4A3F35] leading-relaxed break-keep">
                    {item.learn}
                  </p>
                </div>
                <div className="space-y-1.5 md:border-l md:border-[#EFE8DC] md:pl-5">
                  <span className="text-xs font-bold text-[#8E6D38] block">
                    무엇을 실습하는가
                  </span>
                  <p className="text-sm text-[#4A3F35] leading-relaxed break-keep">
                    {item.practice}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
