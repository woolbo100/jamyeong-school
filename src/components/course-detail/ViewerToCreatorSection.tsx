import React from "react";

export interface ViewerToCreatorItem {
  id: string;
  label: string;
  imageUrl?: string;
  caption?: string;
}

export interface ViewerToCreatorSectionProps {
  engLabel: string;
  titleLine1: string;
  titleLine2: string;
  items: ViewerToCreatorItem[];
  bottomCopy: string;
}

/**
 * 추가 영역 A — 시청자에서 창작자로 (FROM VIEWER TO CREATOR)
 * - 웜 블랙/차콜 배경(#120F0D)의 이미지 중심 시네마틱 편집형 섹션
 */
export default function ViewerToCreatorSection({
  engLabel,
  titleLine1,
  titleLine2,
  items,
  bottomCopy,
}: ViewerToCreatorSectionProps) {
  return (
    <section className="w-full bg-[#120F0D] text-[#F7F3EB] py-16 md:py-24 border-b border-[#2E2723]">
      <div className="site-container">
        <div className="max-w-2xl mb-10 md:mb-12 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7F3EB] leading-tight break-keep">
            {titleLine1}
            <br />
            <span className="text-[#E6D5B8]">{titleLine2}</span>
          </h2>
        </div>

        {/* 이미지 중심 4컷 편집형 그리드 (모바일 2열, PC 4열) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-10">
          {items.map((item, idx) => {
            const hasImage = Boolean(item.imageUrl && item.imageUrl.trim().length > 0);
            return (
              <figure
                key={item.id}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#1B1714] border border-[#342B24]"
              >
                {hasImage ? (
                  <img
                    src={item.imageUrl}
                    alt={item.label}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{
                      background:
                        "linear-gradient(170deg, #29231E 0%, #191512 60%, #110E0C 100%)",
                    }}
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B0A] via-[#0D0B0A]/25 to-transparent pointer-events-none" />

                <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-1">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-[#C7A97A] block">
                    0{idx + 1}
                  </span>
                  <strong className="text-sm sm:text-base font-bold text-[#F7F3EB] block break-keep">
                    {item.label}
                  </strong>
                  {!hasImage && (
                    <span className="text-[10px] text-[#A8988B] block">
                      이미지 슬롯 (교체 가능)
                    </span>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div className="pt-6 border-t border-[#2A221C] flex items-center justify-between gap-4">
          <p className="text-base sm:text-xl font-bold text-[#E6D5B8] break-keep">
            {bottomCopy}
          </p>
        </div>
      </div>
    </section>
  );
}
