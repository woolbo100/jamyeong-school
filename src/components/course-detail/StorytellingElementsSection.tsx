import React from "react";

export interface StorytellingElementItem {
  number: string;
  engTitle: string;
  korTitle: string;
  keywords: string[];
  imageUrl?: string;
}

export interface StorytellingElementsSectionProps {
  engLabel: string;
  title: string;
  elements: StorytellingElementItem[];
  bottomCopy: string;
}

/**
 * 추가 영역 B — 드라마를 완성하는 네 가지 요소 (THE ART OF STORYTELLING)
 * - 크림 아이보리(#F7F3EB) 배경의 편집형 레이아웃
 * - 실제 이미지/결과물을 추가할 수 있는 16:9 슬롯 포함
 */
export default function StorytellingElementsSection({
  engLabel,
  title,
  elements,
  bottomCopy,
}: StorytellingElementsSectionProps) {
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
        </div>

        {/* 4가지 핵심 요소 편집형 2x2 그리드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {elements.map((el) => {
            const hasImage = Boolean(el.imageUrl && el.imageUrl.trim().length > 0);
            return (
              <article
                key={el.number}
                className="rounded-2xl bg-white border border-[#E5DAC8] overflow-hidden flex flex-col justify-between"
              >
                {/* 이미지 또는 결과물 슬롯 (16:9) */}
                <div className="aspect-video bg-[#24211F] relative flex items-center justify-center p-4 text-center overflow-hidden">
                  {hasImage ? (
                    <img
                      src={el.imageUrl}
                      alt={`${el.engTitle} — ${el.korTitle}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold tracking-[0.2em] text-[#C7A97A] uppercase block">
                        {el.number}. {el.engTitle}
                      </span>
                      <span className="text-xs text-[#D4C8B8] block">
                        연출 결과물 이미지 슬롯 (16:9 · 교체 가능)
                      </span>
                    </div>
                  )}
                </div>

                {/* 요소 제목 및 4대 키워드 */}
                <div className="p-6 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-extrabold tracking-wider text-[#8E6D38] block">
                      {el.number}. {el.engTitle}
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#24211F] break-keep">
                      {el.korTitle}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F0E8DC]">
                    {el.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-3 py-1 rounded-full bg-[#F7F3EB] border border-[#E2D6C3] text-xs font-semibold text-[#5C493B]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pt-6 border-t border-[#E0D6C6] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-base sm:text-xl font-bold text-[#24211F] break-keep">
            {bottomCopy}
          </p>
        </div>
      </div>
    </section>
  );
}
