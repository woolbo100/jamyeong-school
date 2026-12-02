"use client";

import React, { useState } from "react";
import { Play, X, Film } from "lucide-react";
import type { AidramaGenreWork } from "@/data/aidramaClassData";

export interface PortfolioGalleryProps {
  engLabel: string;
  title: string;
  subtitle: string;
  bottomCopy: string;
  items: AidramaGenreWork[];
}

/**
 * 장르별 작품 갤러리 컴포넌트
 * - 영화 포스터(2:3 비율) 전시 형태
 * - PC: 4열 그리드, 모바일: 가로 스크롤 또는 2열 대응
 * - 실제 영상(videoUrl)이 등록된 경우에만 재생 모달 활성화
 * - 미제작 작품은 '장르 콘셉트 예시' 배지 표시
 */
export default function PortfolioGallery({
  engLabel,
  title,
  subtitle,
  bottomCopy,
  items,
}: PortfolioGalleryProps) {
  const [activeWork, setActiveWork] = useState<AidramaGenreWork | null>(null);

  return (
    <section className="w-full bg-[#F9F6F0] text-[#2E2723] py-16 md:py-24 border-b border-[#E8DFD3]">
      <div className="site-container">
        {/* 상단 헤더 */}
        <div className="max-w-2xl mb-10 md:mb-14 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#5C493B]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#24211F] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-base sm:text-lg text-[#5C493B] break-keep">
            {subtitle}
          </p>
        </div>

        {/* 갤러리: 모바일 가로 스크롤 / 태블릿 2열 / PC 4열 */}
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-6 sm:overflow-visible sm:pb-0 no-scrollbar">
          {items.map((item) => {
            const hasVideo = Boolean(item.videoUrl && item.videoUrl.trim().length > 0);
            const hasPoster = Boolean(item.posterUrl && item.posterUrl.trim().length > 0);

            return (
              <article
                key={item.id}
                className="min-w-[230px] w-[72vw] sm:w-auto snap-start shrink-0 group flex flex-col"
              >
                {/* 2:3 영화 포스터 프레임 */}
                <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#24211F] border border-[#D9CEBE] shadow-sm transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:transform-none">
                  {hasPoster ? (
                    <img
                      src={item.posterUrl}
                      alt={`${item.title} 포스터`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
                    />
                  ) : (
                    <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-b from-[#2E2824] via-[#24211F] to-[#171412] text-[#F7F3EB]">
                      <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-[#C7A97A]">
                        <span>GENRE {item.number}</span>
                        <Film className="w-3.5 h-3.5" />
                      </div>

                      <div className="my-auto space-y-2.5 py-4 border-y border-[#3B332D]">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#C7A97A]/15 border border-[#C7A97A]/35 text-[10px] font-semibold text-[#E6D5B8]">
                          {item.isConceptExample ? "장르 콘셉트 예시" : "제작 작품"}
                        </span>
                        <h3 className="text-lg font-extrabold text-[#F7F3EB] leading-snug break-keep">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#D4C8B8] leading-relaxed break-keep">
                          {item.description}
                        </p>
                      </div>

                      <div className="text-[11px] text-[#B5A798] flex items-center justify-between">
                        <span>2:3 포스터 슬롯</span>
                        <span>교체 가능</span>
                      </div>
                    </div>
                  )}

                  {/* 상단 배지 (포스터가 있을 때도 콘셉트 예시 여부 표기) */}
                  {hasPoster && item.isConceptExample && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#24211F]/85 border border-[#C7A97A]/40 text-[10px] font-semibold text-[#E6D5B8]">
                      장르 콘셉트 예시
                    </div>
                  )}

                  {/* 영상이 등록된 경우에만 재생 버튼 활성화 */}
                  {hasVideo && (
                    <button
                      type="button"
                      onClick={() => setActiveWork(item)}
                      aria-label={`${item.title} 영상 재생`}
                      className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-[#C7A97A] hover:bg-[#E6D5B8] text-[#1A1410] flex items-center justify-center shadow-lg transition-colors"
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </button>
                  )}
                </div>

                {/* 포스터 하단 작품 메타 정보 */}
                <div className="pt-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wider text-[#8E6D38]">
                      {item.number}
                    </span>
                    {item.isConceptExample && (
                      <span className="text-[11px] text-[#5C493B] font-medium">
                        콘셉트 예시
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#24211F] break-keep">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C493B] break-keep">
                    {item.subtitle}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* 하단 전환 문구 */}
        <div className="mt-10 md:mt-12 pt-8 border-t border-[#E0D6C6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-base sm:text-lg font-bold text-[#24211F] break-keep">
            {bottomCopy}
          </p>
          <span className="text-xs text-[#5C493B]">
            * 등록된 포스터·영상은 실제 작품 확보 시 즉시 교체됩니다.
          </span>
        </div>
      </div>

      {/* 영상 재생 모달 (실제 영상이 있는 경우에만 열림) */}
      {activeWork && activeWork.videoUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeWork.title}
        >
          <div className="relative w-full max-w-md rounded-2xl bg-[#161311] border border-[#463A31] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <strong className="text-sm font-bold text-[#F7F3EB]">
                {activeWork.title}
              </strong>
              <button
                type="button"
                onClick={() => setActiveWork(null)}
                aria-label="닫기"
                className="p-1.5 rounded-lg text-[#D4C8B8] hover:text-white hover:bg-[#24211F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <video
              src={activeWork.videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full rounded-xl bg-black aspect-[9/16] object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
