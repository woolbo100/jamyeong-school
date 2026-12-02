"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Maximize2, X } from "lucide-react";

export type PortfolioPresetKey =
  | "CINEMATIC"
  | "MOTION"
  | "PUBLISHING"
  | "ART"
  | "MUSIC"
  | "HEALING"
  | "COLLECTION"
  | "DESIGN";

export type PortfolioAspectRatio =
  | "16/9"
  | "3/4"
  | "2/3"
  | "1/1"
  | "4/5"
  | "auto";

export interface PortfolioWorkItem {
  id: string;
  src: string;
  mediaType: "image" | "video";
  title: string;
  author: string;
  authorRole: "instructor" | "student";
  alt: string;
  originalRatio?: string;
  isVisible: boolean;
  objectPosition?: string;
  previewTone?: "black" | "brown" | "gold";
}

export interface PortfolioPresetConfig {
  key: PortfolioPresetKey;
  label: string;
  aspectRatio: PortfolioAspectRatio;
  rows: 1 | 2 | 3;
  trackSpeeds: number[];
  trackDirections: ("left" | "right")[];
  gapPx: number;
  itemWidthClass: string;
  preserveOriginalAspect: boolean;
  showCaption: boolean;
  enableZoom: boolean;
}

export const PORTFOLIO_MARQUEE_PRESETS: Record<
  PortfolioPresetKey,
  PortfolioPresetConfig
> = {
  CINEMATIC: {
    key: "CINEMATIC",
    label: "시네마틱 필름",
    aspectRatio: "16/9",
    rows: 2,
    trackSpeeds: [42, 52],
    trackDirections: ["left", "right"],
    gapPx: 12,
    itemWidthClass: "w-[200px] sm:w-[270px] lg:w-[320px]",
    preserveOriginalAspect: false,
    showCaption: false,
    enableZoom: true,
  },
  MOTION: {
    key: "MOTION",
    label: "모션그래픽",
    aspectRatio: "16/9",
    rows: 2,
    trackSpeeds: [36, 46],
    trackDirections: ["left", "right"],
    gapPx: 12,
    itemWidthClass: "w-[210px] sm:w-[280px] lg:w-[320px]",
    preserveOriginalAspect: false,
    showCaption: true,
    enableZoom: true,
  },
  PUBLISHING: {
    key: "PUBLISHING",
    label: "출판 작품 전시",
    aspectRatio: "3/4",
    rows: 1,
    trackSpeeds: [46],
    trackDirections: ["left"],
    gapPx: 14,
    itemWidthClass: "w-[170px] sm:w-[210px] lg:w-[240px]",
    preserveOriginalAspect: true,
    showCaption: true,
    enableZoom: true,
  },
  ART: {
    key: "ART",
    label: "미술관 갤러리",
    aspectRatio: "2/3",
    rows: 2,
    trackSpeeds: [48, 56],
    trackDirections: ["left", "right"],
    gapPx: 14,
    itemWidthClass: "w-[170px] sm:w-[210px] lg:w-[240px]",
    preserveOriginalAspect: true,
    showCaption: true,
    enableZoom: true,
  },
  MUSIC: {
    key: "MUSIC",
    label: "음악 플레이리스트",
    aspectRatio: "16/9",
    rows: 2,
    trackSpeeds: [44, 54],
    trackDirections: ["left", "right"],
    gapPx: 12,
    itemWidthClass: "w-[200px] sm:w-[270px] lg:w-[310px]",
    preserveOriginalAspect: false,
    showCaption: true,
    enableZoom: true,
  },
  HEALING: {
    key: "HEALING",
    label: "감성·힐링 갤러리",
    aspectRatio: "16/9",
    rows: 1,
    trackSpeeds: [58],
    trackDirections: ["left"],
    gapPx: 14,
    itemWidthClass: "w-[210px] sm:w-[280px] lg:w-[330px]",
    preserveOriginalAspect: false,
    showCaption: true,
    enableZoom: true,
  },
  COLLECTION: {
    key: "COLLECTION",
    label: "오라클·굿즈 컬렉션",
    aspectRatio: "2/3",
    rows: 2,
    trackSpeeds: [46, 54],
    trackDirections: ["left", "right"],
    gapPx: 12,
    itemWidthClass: "w-[165px] sm:w-[200px] lg:w-[225px]",
    preserveOriginalAspect: false,
    showCaption: true,
    enableZoom: true,
  },
  DESIGN: {
    key: "DESIGN",
    label: "디자인 포트폴리오",
    aspectRatio: "1/1",
    rows: 2,
    trackSpeeds: [44, 52],
    trackDirections: ["left", "right"],
    gapPx: 12,
    itemWidthClass: "w-[180px] sm:w-[220px] lg:w-[250px]",
    preserveOriginalAspect: true,
    showCaption: true,
    enableZoom: true,
  },
};

export type OfficialSectionBackground =
  | "officialBlack"
  | "officialBrown"
  | "officialHanjiBeige";

export interface JamyeongPortfolioMarqueeProps {
  engLabel: string;
  title: string;
  subtitle: string;
  preset: PortfolioPresetKey;
  items: PortfolioWorkItem[];
  backgroundTheme?: OfficialSectionBackground;
  rows?: 1 | 2 | 3;
  trackSpeeds?: number[];
  trackDirections?: ("left" | "right")[];
  aspectRatio?: PortfolioAspectRatio;
  preserveOriginalAspect?: boolean;
  gapPx?: number;
  itemWidthClass?: string;
  showCaption?: boolean;
  enableZoom?: boolean;
  isPublished?: boolean;
  fadeMask?: boolean;
  showDevPreview?: boolean;
  className?: string;
}

const ASPECT_CLASS_MAP: Record<PortfolioAspectRatio, string> = {
  "16/9": "aspect-video",
  "3/4": "aspect-[3/4]",
  "2/3": "aspect-[2/3]",
  "1/1": "aspect-square",
  "4/5": "aspect-[4/5]",
  auto: "h-[210px] sm:h-[250px] lg:h-[280px]",
};

const BG_STYLE_MAP: Record<OfficialSectionBackground, string> = {
  officialBlack: "bg-[#000000] text-[#FAF7F2] border-b border-white/10",
  officialBrown:
    "bg-[#161311] bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,169,122,0.06)_0%,#16120E_55%,#0C0A09_100%)] text-[#FAF7F2] border-b border-[#2E2723]",
  officialHanjiBeige:
    "bg-[#F9F6F0] text-[#2E2723] border-b border-[#E8DFD3]",
};

interface TrackProps {
  items: PortfolioWorkItem[];
  aspectClass: string;
  itemWidthClass: string;
  preserveOriginalAspect: boolean;
  gapPx: number;
  direction: "left" | "right";
  speedSeconds: number;
  isPaused: boolean;
  showCaption: boolean;
  enableZoom: boolean;
  isLightBg: boolean;
  isDevPreviewMode: boolean;
  onSelectZoom: (item: PortfolioWorkItem) => void;
}

function MarqueeTrack({
  items,
  aspectClass,
  itemWidthClass,
  preserveOriginalAspect,
  gapPx,
  direction,
  speedSeconds,
  isPaused,
  showCaption,
  enableZoom,
  isLightBg,
  isDevPreviewMode,
  onSelectZoom,
}: TrackProps) {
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
        const hasSrc = Boolean(item.src && item.src.trim().length > 0);
        const isVideo = item.mediaType === "video" && hasSrc;
        const sizeClass =
          preserveOriginalAspect && item.originalRatio === "auto"
            ? "h-[200px] sm:h-[240px] lg:h-[270px] w-auto"
            : `${itemWidthClass} ${aspectClass}`;

        return (
          <figure
            key={`${groupKey}-${item.id}`}
            className="shrink-0 flex flex-col group"
          >
            <div
              className={`relative overflow-hidden rounded-[4px] ${
                isLightBg ? "bg-[#EFE7D8]" : "bg-[#161311]"
              } ${sizeClass}`}
            >
              {isVideo ? (
                <video
                  src={item.src}
                  autoPlay={!isPaused}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className={`w-full h-full block ${
                    preserveOriginalAspect ? "object-contain" : "object-cover"
                  }`}
                  style={{ objectPosition: item.objectPosition || "center" }}
                />
              ) : hasSrc ? (
                <img
                  src={item.src}
                  alt={isDuplicate ? "" : item.alt}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full block transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none ${
                    preserveOriginalAspect ? "object-contain" : "object-cover"
                  }`}
                  style={{ objectPosition: item.objectPosition || "center" }}
                />
              ) : isDevPreviewMode ? (
                <div
                  className="w-full h-full flex flex-col justify-between p-3.5 sm:p-4 select-none"
                  style={{
                    background:
                      item.previewTone === "brown"
                        ? "radial-gradient(ellipse at 78% 35%, rgba(199,169,122,0.08) 0%, #16120E 65%, #0C0A09 100%)"
                        : "linear-gradient(160deg, #161311 0%, #0A0908 100%)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.18em] text-[#C6A66B] uppercase font-semibold">
                    <span>DEV PREVIEW</span>
                    <span>
                      {item.authorRole === "instructor" ? "강사 작품" : "수강생 작품"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs sm:text-sm font-bold text-[#FAF7F2] leading-snug break-keep">
                      {item.title}
                    </p>
                    <span className="text-[10px] text-[#A8988B] block">
                      {item.author} · {item.mediaType === "video" ? "무음 영상 슬롯" : "작품 이미지 슬롯"}
                    </span>
                  </div>
                </div>
              ) : null}

              {/* 확대 보기 버튼 (실제 자산이 있고 enableZoom이 켜진 경우) */}
              {enableZoom && hasSrc && !isDuplicate && (
                <button
                  type="button"
                  onClick={() => onSelectZoom(item)}
                  aria-label={`${item.title} 확대 보기`}
                  className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#000000]/75 hover:bg-[#000000] text-[#FAF7F2] border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 작품명 및 작가 정보 표시 옵션 */}
            {showCaption && (
              <figcaption className="pt-2 flex items-center justify-between gap-2 px-0.5 max-w-full">
                <span
                  className={`text-xs font-semibold truncate ${
                    isLightBg ? "text-[#2E2723]" : "text-[#EDE6DC]"
                  }`}
                >
                  {item.title}
                </span>
                <span
                  className={`text-[10px] shrink-0 ${
                    isLightBg ? "text-[#7C6656]" : "text-[#A8988B]"
                  }`}
                >
                  {item.author}
                </span>
              </figcaption>
            )}
          </figure>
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
 * 자명스쿨 공통 풀폭 모션 포트폴리오 갤러리 (JamyeongPortfolioMarquee)
 * - 브라우저 전체 너비(Full-Bleed) 무한 반복 모션
 * - 8가지 과정별 프리셋 및 1~3행, 방향, 속도, 비율, 확대 보기, 영상/이미지 지원
 * - 공식 배경 3종(#000000 블랙, #161311 고동색 브라운 그라데이션, #F9F6F0 한지 베이지)만 사용
 */
export default function JamyeongPortfolioMarquee({
  engLabel,
  title,
  subtitle,
  preset,
  items,
  backgroundTheme = "officialBlack",
  rows,
  trackSpeeds,
  trackDirections,
  aspectRatio,
  preserveOriginalAspect,
  gapPx,
  itemWidthClass,
  showCaption,
  enableZoom,
  isPublished = true,
  fadeMask = true,
  showDevPreview = process.env.NODE_ENV === "development",
  className = "",
}: JamyeongPortfolioMarqueeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [zoomItem, setZoomItem] = useState<PortfolioWorkItem | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!zoomItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomItem]);

  const presetCfg = PORTFOLIO_MARQUEE_PRESETS[preset];
  const activeRows = rows ?? presetCfg.rows;
  const activeSpeeds = trackSpeeds ?? presetCfg.trackSpeeds;
  const activeDirections = trackDirections ?? presetCfg.trackDirections;
  const activeRatio = aspectRatio ?? presetCfg.aspectRatio;
  const activePreserveAspect =
    preserveOriginalAspect ?? presetCfg.preserveOriginalAspect;
  const activeGap = gapPx ?? presetCfg.gapPx;
  const activeWidthClass = itemWidthClass ?? presetCfg.itemWidthClass;
  const activeShowCaption = showCaption ?? presetCfg.showCaption;
  const activeEnableZoom = enableZoom ?? presetCfg.enableZoom;

  if (!isPublished) {
    return null;
  }

  // 공개 허용(isVisible=true)이면서 실제 파일 경로가 있는 항목만 필터링
  const realVisibleItems = items.filter(
    (it) => it.isVisible && Boolean(it.src && it.src.trim().length > 0)
  );
  const hasRealAssets = realVisibleItems.length > 0;

  // 실제 작품이 준비되지 않은 경우 운영 페이지에서는 숨기고, 개발 환경에서만 플레이스홀더 표시
  if (!hasRealAssets && !showDevPreview) {
    return null;
  }

  const renderItems = hasRealAssets ? realVisibleItems : items.filter((it) => it.isVisible);
  if (renderItems.length === 0) {
    return null;
  }

  const isDevPreviewMode = !hasRealAssets && showDevPreview;
  const isPaused = !isInView || isHoverPaused || isUserPaused;
  const isLightBg = backgroundTheme === "officialHanjiBeige";
  const aspectClass = ASPECT_CLASS_MAP[activeRatio];

  // 1~3행 트랙 구성 (아이템을 자연스럽게 분배/순환)
  const buildTrackItems = (rowIndex: number) => {
    if (renderItems.length <= 1 || rowIndex === 0) return renderItems;
    const shift = (rowIndex * 2) % renderItems.length;
    return [...renderItems.slice(shift), ...renderItems.slice(0, shift)];
  };

  return (
    <section
      ref={sectionRef}
      aria-label={title}
      className={`w-full py-14 md:py-20 overflow-hidden ${BG_STYLE_MAP[backgroundTheme]} ${className}`}
    >
      {/* 상단 텍스트 헤더는 기존 1280px 컨테이너 정렬 유지 */}
      <div className="site-container mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase ${
                isLightBg ? "text-[#8E6D38]" : "text-[#C6A66B]"
              }`}
            >
              {engLabel}
            </span>
            {isDevPreviewMode && (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                  isLightBg
                    ? "bg-[#FAF2E6] border-[#E8DFD3] text-[#8E6D38]"
                    : "bg-[#161311] border-[#2E2723] text-[#D6C6A8]"
                }`}
              >
                DEV PREVIEW (실제 작품 등록 시 자동 노출 · 운영 시 비노출)
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight break-keep">
            {title}
          </h2>
          <p
            className={`text-sm sm:text-base leading-relaxed break-keep ${
              isLightBg ? "text-[#5C4C40]" : "text-[#BFB2A3]"
            }`}
          >
            {subtitle}
          </p>
        </div>

        {/* 일시정지 / 재생 컨트롤 */}
        <button
          type="button"
          onClick={() => setIsUserPaused((prev) => !prev)}
          aria-pressed={isUserPaused}
          aria-label={isUserPaused ? "작품 갤러리 재생" : "작품 갤러리 일시정지"}
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors shrink-0 ${
            isLightBg
              ? "bg-white border-[#E8DFD3] text-[#5C4C40] hover:border-[#8E6D38]"
              : "bg-[#161311] border-[#2E2723] text-[#D6C6A8] hover:border-[#C6A66B]/60"
          }`}
        >
          {isUserPaused ? (
            <>
              <Play className="w-3.5 h-3.5 text-[#C6A66B]" />
              <span>재생</span>
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-[#C6A66B]" />
              <span>일시정지</span>
            </>
          )}
        </button>
      </div>

      {/* 브라우저 전체 너비 Full-Bleed 트랙 영역 (1280px 제한 없음) */}
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        onFocusCapture={() => setIsHoverPaused(true)}
        onBlurCapture={() => setIsHoverPaused(false)}
      >
        <div
          className="space-y-3"
          style={
            fadeMask
              ? {
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                }
              : undefined
          }
        >
          {Array.from({ length: activeRows }).map((_, rowIdx) => (
            <MarqueeTrack
              key={`row-${rowIdx}`}
              items={buildTrackItems(rowIdx)}
              aspectClass={aspectClass}
              itemWidthClass={activeWidthClass}
              preserveOriginalAspect={activePreserveAspect}
              gapPx={activeGap}
              direction={activeDirections[rowIdx] ?? (rowIdx % 2 === 1 ? "right" : "left")}
              speedSeconds={activeSpeeds[rowIdx] ?? 44 + rowIdx * 8}
              isPaused={isPaused}
              showCaption={activeShowCaption}
              enableZoom={activeEnableZoom}
              isLightBg={isLightBg}
              isDevPreviewMode={isDevPreviewMode}
              onSelectZoom={setZoomItem}
            />
          ))}
        </div>
      </div>

      {/* 작품 확대 보기 모달 */}
      {zoomItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomItem.title}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl bg-[#161311] border border-[#2E2723] p-4 sm:p-5 space-y-3 text-[#FAF7F2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#2E2723] pb-3">
              <div>
                <strong className="text-sm sm:text-base font-bold block">
                  {zoomItem.title}
                </strong>
                <span className="text-xs text-[#A8988B]">
                  {zoomItem.author} ·{" "}
                  {zoomItem.authorRole === "instructor" ? "강사 작품" : "수강생 작품"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setZoomItem(null)}
                aria-label="닫기"
                className="p-2 rounded-lg bg-[#000000] border border-white/10 text-[#D6C6A8] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {zoomItem.mediaType === "video" ? (
              <video
                src={zoomItem.src}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[75vh] rounded-xl bg-black object-contain"
              />
            ) : (
              <img
                src={zoomItem.src}
                alt={zoomItem.alt}
                className="w-full max-h-[75vh] rounded-xl bg-black object-contain"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
