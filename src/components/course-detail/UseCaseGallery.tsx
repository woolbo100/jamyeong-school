import React from "react";
import type { AidramaUseCaseItem } from "@/data/aidramaClassData";

export interface UseCaseGalleryProps {
  engLabel: string;
  title: string;
  subtitle: string;
  items: AidramaUseCaseItem[];
}

/**
 * 수강 이후 활용 가치 섹션
 * - 수익 발생이나 채널 성공을 보장하지 않고 창작·콘텐츠 활용 가능성을 제시
 */
export default function UseCaseGallery({
  engLabel,
  title,
  subtitle,
  items,
}: UseCaseGalleryProps) {
  return (
    <section className="w-full bg-[#F7F3EB] text-[#24211F] py-16 md:py-24 border-b border-[#E8DFD2]">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-2xl bg-white border border-[#E5DAC8] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <span className="text-xs font-bold tracking-wider text-[#8E6D38] block">
                  {item.target}
                </span>
                <h3 className="text-lg font-extrabold text-[#24211F] leading-snug break-keep">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5C493B] leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F0E8DC] flex items-center justify-between text-xs text-[#7C6656]">
                <span>활용 예시</span>
                <strong className="text-[#5C493B] font-semibold">
                  {item.exampleTag}
                </strong>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
