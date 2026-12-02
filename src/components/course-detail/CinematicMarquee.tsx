"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export interface MarqueeMediaItem {
  id: string;
  src?: string;
  alt: string;
  videoSrc?: string;
  objectPosition?: string;
  previewLabel?: string;
  previewTone?: "charcoal" | "amber" | "plum" | "sepia" | "slate" | "bronze";
}

export interface CinematicMarqueeProps {
  engLabel: string;
  title: string;
  subtitle: string;
  items: MarqueeMediaItem[];
  secondRowItems?: MarqueeMediaItem[];
  mode?: "single" | "double";
  aspectRatio?: "9/16" | "3/4" | "16/9" | "4/3";
  direction?: "left" | "right";
  secondDirection?: "left" | "right";
  speedSeconds?: number;
  secondSpeedSeconds?: number;
  gapPx?: number;
  itemWidthClass?: string;
  backgroundColor?: string;
  maxWidth?: string;
  fadeMask?: boolean;
  priority?: boolean;
  showDevPreview?: boolean;
  className?: string;
}

const PREVIEW_TONE_STYLES: Record<
  NonNullable<MarqueeMediaItem["previewTone"]>,
  string
> = {
  charcoal: "linear-gradient(160deg, #2B2623 0%, #171412 65%, #0E0C0B 100%)",
  amber: "linear-gradient(160deg, #3D2E20 0%, #1F1813 65%, #120E0C 100%)",
  plum: "linear-gradient(160deg, #2C1E2B 0%, #171117 65%, #0D0A0E 100%)",
  sepia: "linear-gradient(160deg, #382F26 0%, #201A15 65%, #13100D 100%)",
  slate: "linear-gradient(160deg, #25292E 0%, #16181B 65%, #0D0E10 100%)",
  bronze: "linear-gradient(160deg, #3A2C1E 0%, #1E1711 65%, #110D0A 100%)",
};

const ASPECT_CLASS_MAP: Record<
  NonNullable<CinematicMarqueeProps["aspectRatio"]>,
  string
> = {
  "9/16": "aspect-[9/16]",
  "3/4": "aspect-[3/4]",
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
};

interface StripProps {
  items: MarqueeMediaItem[];
  aspectClass: string;
  itemWidthClass: string;
  gapPx: number;
  direction: "left" | "right";
  speedSeconds: number;
  isPaused: boolean;
  priority: boolean;
  isDevPreviewMode: boolean;
}

function MarqueeStrip({
  items,
  aspectClass,
  itemWidthClass,
  gapPx,
  direction,
  speedSeconds,
  isPaused,
  priority,
  isDevPreviewMode,
}: StripProps) {
  const trackClass =
    direction === "right" ? "jm-marquee-track-right" : "jm-marquee-track-left";

  const renderGroup = (groupKey: string, isDuplicate: boolean) => (
    <div
      key={groupKey}
      className="flex shrink-0 items-stretch"
      style={{ gap: `${gapPx}px`, paddingRight: `${gapPx}px` }}
      aria-hidden={isDuplicate ? true : undefined}
    >
      {items.map((item) => {
        const hasVideo = Boolean(item.videoSrc && item.videoSrc.trim().length > 0);
        const hasImage = Boolean(item.src && item.src.trim().length > 0);

        return (
          <div
            key={`${groupKey}-${item.id}`}
            className={`relative shrink-0 overflow-hidden rounded-[4px] bg-[#141110] ${itemWidthClass} ${aspectClass}`}
          >
            {hasVideo ? (
              <video
                src={item.videoSrc}
                poster={hasImage ? item.src : undefined}
                autoPlay={!isPaused}
                muted
                loop
                playsInline
                preload={priority ? "auto" : "metadata"}
                className="w-full h-full object-cover block"
                style={{ objectPosition: item.objectPosition || "center" }}
              />
            ) : hasImage ? (
              <img
                src={item.src}
                alt={isDuplicate ? "" : item.alt}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                className="w-full h-full object-cover block"
                style={{ objectPosition: item.objectPosition || "center" }}
              />
            ) : isDevPreviewMode ? (
              <div
                className="w-full h-full flex flex-col justify-between p-3.5 sm:p-4 select-none"
                style={{
                  background:
                    PREVIEW_TONE_STYLES[item.previewTone || "charcoal"],
                }}
              >
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#C7A97A]/80 font-semibold">
                  DEV PREVIEW
                </span>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-[#F7F3EB]/90 leading-snug break-keep">
                    {item.previewLabel || item.alt}
                  </p>
                  <span className="text-[10px] text-[#A8988B] block">
                    실제 작품 이미지 교체 슬롯
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="w-full overflow-hidden">
      <div
        className={`flex w-max will-change-transform ${trackClass} ${
          isPaused ? "jm-marquee-paused" : ""
        }`}
        style={
          {
            "--marquee-duration": `${speedSeconds}s`,
          } as React.CSSProperties
        }
      >
        {renderGroup("primary", false)}
        {renderGroup("duplicate", true)}
      </div>
    </div>
  );
}

/**
 * 재사용 가능한 시네마틱 무빙 갤러리 컴포넌트
 * - CSS transform 기반 끊김 없는 무한 루프
 * - 싱글 / 더블 스트립, 방향, 속도, 비율, object-position, 페이드 마스크, 영상 소스 지원
 * - 실제 자산 미등록 시 운영(production)에서는 숨김, 개발(development)에서는 임시 프리뷰 표시
 * - 화면 밖 정지(IntersectionObserver), 호버/포커스 일시정지, 수동 정지 버튼, prefers-reduced-motion 존중
 */
export default function CinematicMarquee({
  engLabel,
  title,
  subtitle,
  items,
  secondRowItems,
  mode = "single",
  aspectRatio = "3/4",
  direction = "left",
  secondDirection = "right",
  speedSeconds = 42,
  secondSpeedSeconds = 52,
  gapPx = 10,
  itemWidthClass = "w-[54vw] sm:w-[220px] md:w-[240px] lg:w-[260px]",
  backgroundColor = "#0D0B0A",
  maxWidth = "1280px",
  fadeMask = true,
  priority = false,
  showDevPreview = process.env.NODE_ENV === "development",
  className = "",
}: CinematicMarqueeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 실제 자산이 등록된 항목만 추출
  const validRow1 = items.filter(
    (item) =>
      Boolean(item.src && item.src.trim().length > 0) ||
      Boolean(item.videoSrc && item.videoSrc.trim().length > 0)
  );
  const validRow2 = (secondRowItems ?? []).filter(
    (item) =>
      Boolean(item.src && item.src.trim().length > 0) ||
      Boolean(item.videoSrc && item.videoSrc.trim().length > 0)
  );

  const hasAnyRealAsset =
    validRow1.length > 0 || (mode === "double" && validRow2.length > 0);

  // 운영 환경에서 실제 자산이 전혀 없으면 섹션 전체를 숨김 (빈 프레임/임시 이미지 노출 방지)
  if (!hasAnyRealAsset && !showDevPreview) {
    return null;
  }

  const row1RenderItems = validRow1.length > 0 ? validRow1 : items;
  const row2RenderItems =
    validRow2.length > 0 ? validRow2 : secondRowItems ?? items;
  const isDevPreviewMode = !hasAnyRealAsset && showDevPreview;

  const isPaused = !isInView || isHoverPaused || isUserPaused;
  const aspectClass = ASPECT_CLASS_MAP[aspectRatio];

  return (
    <section
      ref={sectionRef}
      aria-label={title}
      style={{ backgroundColor }}
      className={`w-full text-[#F7F3EB] py-14 md:py-20 overflow-hidden ${className}`}
    >
      {/* 상단 텍스트 헤더 (site-container 정렬) */}
      <div className="site-container mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
              {engLabel}
            </span>
            {isDevPreviewMode && (
              <span className="px-2 py-0.5 rounded bg-[#24211F] border border-[#463A31] text-[10px] font-semibold text-[#E6D5B8]">
                DEV PREVIEW (운영 시 실제 이미지 등록 전 숨김)
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7F3EB] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#C4B7A8] leading-relaxed break-keep">
            {subtitle}
          </p>
        </div>

        {/* 접근성: 사용자 일시정지 / 재생 컨트롤 */}
        <button
          type="button"
          onClick={() => setIsUserPaused((prev) => !prev)}
          aria-pressed={isUserPaused}
          aria-label={isUserPaused ? "갤러리 이동 재생" : "갤러리 이동 일시정지"}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1816] border border-[#382F28] text-xs font-medium text-[#D4C8B8] hover:text-[#F7F3EB] hover:border-[#C7A97A]/50 transition-colors shrink-0"
        >
          {isUserPaused ? (
            <>
              <Play className="w-3.5 h-3.5 text-[#C7A97A]" />
              <span>재생</span>
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-[#C7A97A]" />
              <span>일시정지</span>
            </>
          )}
        </button>
      </div>

      {/* 1280px 풀폭 무빙 갤러리 영역 (기존 좌우 패딩 제거) */}
      <div
        className="relative w-full mx-auto overflow-hidden"
        style={{ maxWidth }}
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        onFocusCapture={() => setIsHoverPaused(true)}
        onBlurCapture={() => setIsHoverPaused(false)}
      >
        <div
          className="space-y-2.5"
          style={
            fadeMask
              ? {
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
                }
              : undefined
          }
        >
          <MarqueeStrip
            items={row1RenderItems}
            aspectClass={aspectClass}
            itemWidthClass={itemWidthClass}
            gapPx={gapPx}
            direction={direction}
            speedSeconds={speedSeconds}
            isPaused={isPaused}
            priority={priority}
            isDevPreviewMode={isDevPreviewMode}
          />

          {mode === "double" && (
            <MarqueeStrip
              items={row2RenderItems}
              aspectClass={aspectClass}
              itemWidthClass={itemWidthClass}
              gapPx={gapPx}
              direction={secondDirection}
              speedSeconds={secondSpeedSeconds}
              isPaused={isPaused}
              priority={false}
              isDevPreviewMode={isDevPreviewMode}
            />
          )}
        </div>
      </div>
    </section>
  );
}
