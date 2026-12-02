"use client";

import React from "react";
import { Film, Play, Sparkles, ArrowRight } from "lucide-react";

export interface HeroHighlight {
  label: string;
  value: string;
}

export interface CinematicHeroProps {
  brandLabel: string;
  category: string;
  badge: string;
  titleLine1: string;
  titleLine2: string;
  subTitle: string;
  lead: string;
  description: string;
  highlights: HeroHighlight[];
  price: {
    badge: string;
    regular: string;
    current: string;
    unit: string;
    note: string;
  };
  meta: {
    format: string;
    duration: string;
    difficulty: string;
    schedule: string;
  };
  tags: string[];
  ctaLabel: string;
  ctaHref?: string;
  posterUrl?: string;
  videoUrl?: string;
}

/**
 * 시네마틱 메인 히어로 컴포넌트
 * - 대표 영상(MP4/WebM)이 등록되면 무음 자동 반복 재생
 * - 영상이 없으면 대표 이미지(posterUrl) 또는 시네마틱 스틸 플레이스홀더 표시
 * - 기존 가격, 일정, 신청 CTA 링크 유지
 */
export default function CinematicHero({
  brandLabel,
  category,
  badge,
  titleLine1,
  titleLine2,
  subTitle,
  lead,
  description,
  highlights,
  price,
  meta,
  tags,
  ctaLabel,
  ctaHref = "#apply",
  posterUrl,
  videoUrl,
}: CinematicHeroProps) {
  const hasVideo = Boolean(videoUrl && videoUrl.trim().length > 0);
  const hasPoster = Boolean(posterUrl && posterUrl.trim().length > 0);

  return (
    <section className="relative w-full overflow-hidden bg-[#161311] text-[#F7F3EB] border-b border-[#2E2723]">
      {/* 배경 미디어 레이어 (성능 저하 방지를 위해 preload="metadata" 및 포스터 폴백 적용) */}
      <div className="absolute inset-0 pointer-events-none">
        {hasVideo ? (
          <video
            className="w-full h-full object-cover opacity-35"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={hasPoster ? posterUrl : undefined}
            aria-hidden="true"
          >
            <source src={videoUrl} />
          </video>
        ) : hasPoster ? (
          <img
            src={posterUrl}
            alt=""
            className="w-full h-full object-cover opacity-30"
          />
        ) : (
          <div
            className="w-full h-full opacity-90"
            style={{
              background:
                "radial-gradient(ellipse at 78% 35%, rgba(199,169,122,0.12) 0%, rgba(36,33,31,0.85) 55%, #161311 100%)",
            }}
          />
        )}
        {/* 텍스트 가독성을 위한 차콜 시네마틱 오버레이 */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#161311] via-[#161311]/90 to-[#161311]/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161311] via-transparent to-[#161311]/60" />
      </div>

      <div className="site-container relative z-10 pt-10 pb-14 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 좌측: 브랜드 라벨, 시네마틱 카피, 핵심 정보, 가격 & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#C7A97A] uppercase">
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span>{brandLabel}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7A97A]/90">
                <span className="font-medium text-[#E6D5B8]">{category}</span>
                <span className="text-[#5C493B]">·</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#24211F] border border-[#5C493B]/60 text-[#E6D5B8]">
                  {badge}
                </span>
              </div>
            </div>

            {/* 메인 카피 */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-extrabold tracking-tight text-[#F7F3EB] leading-[1.18] break-keep">
                {titleLine1}
                <br />
                <span className="text-[#E6D5B8]">{titleLine2}</span>
              </h1>
              <p className="text-base sm:text-xl font-bold text-[#C7A97A] tracking-tight">
                {subTitle}
              </p>
            </div>

            {/* 서브 카피 */}
            <div className="space-y-2 max-w-xl">
              <p className="text-base sm:text-lg font-semibold text-[#F7F3EB] break-keep">
                {lead}
              </p>
              <p className="text-sm sm:text-base text-[#D4C8B8] leading-[1.75] break-keep">
                {description}
              </p>
            </div>

            {/* 핵심 정보 4종 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-xl bg-[#24211F]/90 border border-[#3B332D] backdrop-blur-xs"
                >
                  <span className="block text-[11px] text-[#C7A97A] font-medium mb-0.5">
                    {item.label}
                  </span>
                  <strong className="text-xs sm:text-sm text-[#F7F3EB] font-bold leading-snug block break-keep">
                    {item.value}
                  </strong>
                </div>
              ))}
            </div>

            {/* 가격 및 CTA 카드 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#24211F]/95 border border-[#463A31] space-y-3.5 max-w-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C7A97A]/20 text-[#E6D5B8] border border-[#C7A97A]/40 text-[11px] font-bold">
                      {price.badge}
                    </span>
                    <span className="text-xs text-[#A8988B] line-through">
                      {price.regular}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#F7F3EB]">
                      {price.current}
                      <span className="text-lg font-bold">{price.unit}</span>
                    </span>
                    <span className="text-xs text-[#C7A97A]">
                      / {meta.format} · {meta.schedule}
                    </span>
                  </div>
                </div>

                <a
                  href={ctaHref}
                  className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#C7A97A] hover:bg-[#E6D5B8] text-[#1A1410] text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors motion-reduce:transition-none shrink-0 group"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform motion-reduce:transition-none" />
                </a>
              </div>

              <div className="text-[11px] sm:text-xs text-[#B5A798] border-t border-[#362D26] pt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span>{price.note}</span>
                <span className="text-[#C7A97A]">
                  난이도: {meta.difficulty} · {meta.duration}
                </span>
              </div>
            </div>

            {/* 키워드 태그 */}
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-lg bg-[#24211F] text-[#D4C8B8] border border-[#38302A]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* 우측: 시네마틱 9:16 숏드라마 프리뷰 프레임 */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[300px] sm:max-w-[320px] rounded-[28px] overflow-hidden border border-[#463A31] bg-[#1C1816] shadow-2xl">
              <div className="aspect-[9/16] relative flex flex-col justify-between p-6 overflow-hidden">
                {hasVideo ? (
                  <video
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    poster={hasPoster ? posterUrl : undefined}
                  >
                    <source src={videoUrl} />
                  </video>
                ) : hasPoster ? (
                  <img
                    src={posterUrl}
                    alt="AI 숏드라마 대표 포스터"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, #2A231E 0%, #1A1614 55%, #120F0D 100%)",
                    }}
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#120F0D] via-transparent to-[#120F0D]/60 pointer-events-none" />

                {/* 상단 프레임 마커 */}
                <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.2em] text-[#E6D5B8] uppercase">
                  <span>9:16 VERTICAL</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#24211F]/80 border border-[#5C493B]/60">
                    <Sparkles className="w-2.5 h-2.5 text-[#C7A97A]" />
                    60s SHORT DRAMA
                  </span>
                </div>

                {/* 중앙 플레이/교체 안내 */}
                <div className="relative z-10 my-auto text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#C7A97A]/20 border border-[#C7A97A]/60 flex items-center justify-center text-[#E6D5B8]">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded bg-[#24211F]/90 border border-[#5C493B]/60 text-[11px] font-semibold text-[#C7A97A]">
                      {hasVideo
                        ? "대표 트레일러 재생 중"
                        : "대표 영상 · 포스터 슬롯"}
                    </span>
                    <p className="text-sm font-bold text-[#F7F3EB] break-keep">
                      한 줄의 아이디어에서
                      <br />
                      60초 숏드라마 한 편까지
                    </p>
                    {!hasVideo && !hasPoster && (
                      <p className="text-[11px] text-[#B5A798] leading-relaxed">
                        추후 MP4 / WebM 또는
                        <br />
                        대표 포스터 이미지로 교체됩니다
                      </p>
                    )}
                  </div>
                </div>

                {/* 하단 타임라인 바 */}
                <div className="relative z-10 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-[#B5A798]">
                    <span>00:00</span>
                    <span>REC · 24FPS</span>
                    <span>01:00</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[#362D26] overflow-hidden">
                    <div className="w-2/5 h-full bg-[#C7A97A]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
