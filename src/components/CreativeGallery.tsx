"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Pause, Play, Maximize2 } from "lucide-react";
import {
  CREATIVE_GALLERY_ITEMS,
  CREATIVE_GALLERY_META,
  type CreativeGalleryItem,
} from "@/data/creativeGalleryData";

const AUTO_ADVANCE_MS = 7000;

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
}

interface AccordionMediaProps {
  item: CreativeGalleryItem;
  isActive: boolean;
  isSectionInView: boolean;
  reducedMotion: boolean;
  sizes: string;
}

function AccordionMedia({
  item,
  isActive,
  isSectionInView,
  reducedMotion,
  sizes,
}: AccordionMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // 영상 에셋: 활성 패널이고 화면 내에 있을 때만 무음 재생, 비활성/화면 이탈 시 정지
  useEffect(() => {
    if (item.mediaType !== "video") return;
    const video = videoRef.current;
    if (!video) return;

    if (isActive && isSectionInView && !reducedMotion) {
      video.play().catch(() => {
        // 자동 재생 제한 시 포스터 유지
      });
    } else {
      video.pause();
    }
  }, [item.mediaType, isActive, isSectionInView, reducedMotion]);

  if (item.mediaType === "video") {
    return (
      <video
        ref={videoRef}
        src={item.src}
        poster={item.poster}
        muted
        playsInline
        loop
        preload="metadata"
        aria-label={item.alt}
        style={{ objectPosition: item.objectPosition || "center" }}
        className={`w-full h-full object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isActive
            ? "scale-100 brightness-105 contrast-[1.02]"
            : "scale-[1.04] brightness-[0.76] contrast-[0.98]"
        }`}
      />
    );
  }

  return (
    <Image
      src={item.src}
      alt={item.alt}
      fill
      sizes={sizes}
      loading="lazy"
      style={{ objectPosition: item.objectPosition || "center" }}
      className={`object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isActive
          ? "scale-100 brightness-105 contrast-[1.02]"
          : "scale-[1.04] brightness-[0.76] contrast-[0.98]"
      }`}
    />
  );
}

interface GalleryLightboxProps {
  items: CreativeGalleryItem[];
  activeItem: CreativeGalleryItem | null;
  onClose: () => void;
  onSelect: (item: CreativeGalleryItem) => void;
}

function GalleryLightbox({
  items,
  activeItem,
  onClose,
  onSelect,
}: GalleryLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const currentIndex = useMemo(() => {
    if (!activeItem) return -1;
    return items.findIndex((i) => i.id === activeItem.id);
  }, [items, activeItem]);

  const handlePrev = useCallback(() => {
    if (items.length === 0 || currentIndex < 0) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelect(items[prevIdx]);
  }, [items, currentIndex, onSelect]);

  const handleNext = useCallback(() => {
    if (items.length === 0 || currentIndex < 0) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelect(items[nextIdx]);
  }, [items, currentIndex, onSelect]);

  useEffect(() => {
    if (!activeItem) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [activeItem, onClose, handlePrev, handleNext]);

  if (!activeItem) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeItem.title} 작품 감상`}
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const diff = endX - touchStartXRef.current;
        if (diff > 50) handlePrev();
        else if (diff < -50) handleNext();
        touchStartXRef.current = null;
      }}
    >
      <div
        className="relative w-full max-w-6xl flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 상단 바 */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
          <div className="min-w-0">
            <span className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#B89B6A] block">
              {activeItem.category}
            </span>
            <h4 className="text-base sm:text-xl font-semibold text-white truncate">
              {activeItem.title}
            </h4>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-xs text-zinc-400 mr-2 font-mono">
              {String(currentIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="라이트박스 닫기"
              className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 hover:border-[#B89B6A]/60 text-white flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89B6A]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 작품 미디어 영역 (원본 비율 유지) */}
        <div className="relative flex items-center justify-center min-h-[40vh] max-h-[74vh] bg-[#070709] rounded-[4px] border border-white/10 overflow-hidden">
          {activeItem.mediaType === "video" ? (
            <video
              src={activeItem.src}
              poster={activeItem.poster}
              controls
              autoPlay
              playsInline
              className="max-h-[72vh] w-auto max-w-full object-contain"
            />
          ) : (
            <Image
              src={activeItem.src}
              alt={activeItem.alt}
              width={1600}
              height={1200}
              sizes="90vw"
              className="max-h-[72vh] w-auto h-auto max-w-full object-contain select-none"
            />
          )}

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="이전 작품"
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/90 border border-white/15 hover:border-[#B89B6A]/60 text-white flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89B6A]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="다음 작품"
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/90 border border-white/15 hover:border-[#B89B6A]/60 text-white flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89B6A]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* 하단 설명 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-zinc-400">
          <p className="break-keep leading-relaxed">{activeItem.description}</p>
          <span className="text-[11px] text-zinc-500 shrink-0">
            ESC 또는 바깥 영역 클릭으로 닫기
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CreativeGallery() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const mobileTouchStartXRef = useRef<number | null>(null);

  const items = useMemo(
    () =>
      CREATIVE_GALLERY_ITEMS.filter((item) => item.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .slice(0, 6),
    []
  );

  // 초기 상태: 중앙에 가까운 대표 작품(4번째, index 3) 확장
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    items.length > 3 ? 3 : 0
  );
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(true);
  const [isSectionInView, setIsSectionInView] = useState<boolean>(false);
  const [isPointerInside, setIsPointerInside] = useState<boolean>(false);
  const [isFocusInside, setIsFocusInside] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(false);
  const [activeLightboxItem, setActiveLightboxItem] =
    useState<CreativeGalleryItem | null>(null);

  // 뷰포트 진입 감지 (화면 밖이면 자동 순환 및 영상 재생 정지)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionInView(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 브라우저 탭 비활성 감지
  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState !== "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const isAutoRunning =
    isAutoPlay &&
    isSectionInView &&
    !isPointerInside &&
    !isFocusInside &&
    !isTabHidden &&
    !activeLightboxItem &&
    !reducedMotion &&
    items.length > 1;

  // 자동 순환 타이머 (7초 간격)
  useEffect(() => {
    if (!isAutoRunning) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [isAutoRunning, items.length]);

  const handlePanelClick = (idx: number, item: CreativeGalleryItem) => {
    if (activeIndex === idx) {
      setActiveLightboxItem(item);
    } else {
      setActiveIndex(idx);
    }
  };

  const handleMobilePrev = () => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleMobileNext = () => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  if (items.length === 0) return null;

  const activeMobileItem = items[activeIndex] ?? items[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="creative-gallery-heading"
      className="relative w-full py-16 md:py-24 overflow-x-clip"
    >
      {/* 기존 블랙 배경과 자연스럽게 이어지는 미세 명암 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px circle at 50% 25%, rgba(184, 155, 106, 0.04), transparent 62%)",
        }}
      />

      {/* ───────────────────────────────────────────────
          상단 타이틀 영역 (기존 1280px 콘텐츠 기준선 유지)
         ─────────────────────────────────────────────── */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mb-10 md:mb-14">
        <header className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-block text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-[#B89B6A]">
            {CREATIVE_GALLERY_META.engTitle}
          </span>

          <div
            aria-hidden="true"
            className="w-10 h-px bg-[#B89B6A]/55 mx-auto"
          />

          <h2
            id="creative-gallery-heading"
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.2] break-keep"
          >
            {CREATIVE_GALLERY_META.mainTitle}
          </h2>

          <p className="text-base sm:text-lg text-zinc-300/90 leading-relaxed whitespace-pre-line break-keep">
            {CREATIVE_GALLERY_META.subCopy}
          </p>
        </header>

        {/* 절제된 자동 순환 제어 컨트롤 (데스크톱/태블릿) */}
        {!reducedMotion && (
          <div className="mt-6 hidden md:flex items-center justify-end gap-3 text-[11px] tracking-[0.18em] uppercase text-zinc-400">
            <span className="font-mono text-[#B89B6A]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setIsAutoPlay((prev) => !prev)}
              aria-pressed={!isAutoPlay}
              aria-label={isAutoPlay ? "자동 순환 일시정지" : "자동 순환 재생"}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-white/10 bg-white/[0.03] hover:border-[#B89B6A]/50 hover:text-[#D6C6A8] transition-colors cursor-pointer"
            >
              {isAutoPlay ? (
                <>
                  <Pause className="w-3 h-3 text-[#B89B6A]" />
                  <span>AUTO</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#B89B6A]" />
                  <span>PAUSED</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────
          [PC & 태블릿] Full Width 시네마틱 아코디언 전시 영역
          - 좌우 여백 24~32px (px-6 lg:px-8)
          - 패널 간격 8px (gap-2)
          - 고정 높이 460~520px (h-[440px] lg:h-[490px] xl:h-[520px])
         ─────────────────────────────────────────────── */}
      <div
        className="relative z-10 hidden md:block w-full px-6 lg:px-8"
        onMouseEnter={() => setIsPointerInside(true)}
        onMouseLeave={() => setIsPointerInside(false)}
        onFocusCapture={() => setIsFocusInside(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocusInside(false);
          }
        }}
      >
        <div className="w-full flex gap-2 h-[440px] lg:h-[490px] xl:h-[520px]">
          {items.map((item, idx) => {
            const isActive = activeIndex === idx;

            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => handlePanelClick(idx, item)}
                aria-expanded={isActive}
                aria-label={`${item.categoryLabel} — ${item.title}${
                  isActive ? " (클릭하여 크게 보기)" : " (선택하기)"
                }`}
                className={`group relative h-full overflow-hidden rounded-[4px] border text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89B6A] cursor-pointer transition-[flex-grow,border-color] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isActive
                    ? "flex-[3.8] border-[#B89B6A]/45"
                    : "flex-[1] border-white/[0.08] hover:border-white/25"
                }`}
              >
                {/* 작품 이미지 / 영상 레이어 */}
                <div className="relative w-full h-full overflow-hidden bg-[#09090B]">
                  <AccordionMedia
                    item={item}
                    isActive={isActive}
                    isSectionInView={isSectionInView}
                    reducedMotion={reducedMotion}
                    sizes={isActive ? "55vw" : "18vw"}
                  />

                  {/* 비활성 패널 은은한 어두운 오버레이 (색상/형태 식별 유지) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-black/35 transition-opacity duration-[800ms] ease-out ${
                      isActive ? "opacity-0" : "opacity-100"
                    }`}
                  />

                  {/* 활성 패널 하단 텍스트 가독성용 얇은 블랙 그라데이션 */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-700 ${
                      isActive ? "opacity-100" : "opacity-30"
                    }`}
                  />
                </div>

                {/* 비활성 패널: 상단 절제된 작품 번호 표시 */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-4 left-4 text-[11px] font-mono tracking-[0.2em] text-[#B89B6A]/85 transition-opacity duration-500 ${
                    isActive ? "opacity-0" : "opacity-100"
                  }`}
                >
                  {item.number}
                </span>

                {/* 활성 패널: 하단 영문 카테고리 & 한글 작품명 Reveal */}
                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-0 p-5 lg:p-7 flex items-end justify-between gap-4 transition-all duration-700 ease-out motion-reduce:transition-none ${
                    isActive
                      ? "opacity-100 translate-y-0 delay-150"
                      : "opacity-0 translate-y-3 delay-0"
                  }`}
                >
                  <div className="min-w-0 max-w-xl">
                    <span className="block text-[11px] lg:text-xs font-medium tracking-[0.24em] uppercase text-[#B89B6A]">
                      {item.category}
                    </span>
                    <h3 className="mt-1.5 text-xl lg:text-2xl font-bold tracking-tight text-white break-keep">
                      {item.title}
                    </h3>
                  </div>

                  <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] tracking-[0.22em] uppercase text-[#D6C6A8] shrink-0 pb-1">
                    VIEW WORK ↗
                  </span>
                </div>

                {/* 활성 패널 하단 얇은 골드 프로그레스 인디케이터 */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10 transition-opacity duration-500 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {isActive && (
                    <div
                      key={`${item.id}-${isAutoRunning ? "run" : "idle"}`}
                      className="h-full bg-[#B89B6A] origin-left"
                      style={
                        isAutoRunning
                          ? {
                              animation: `galleryProgress ${AUTO_ADVANCE_MS}ms linear forwards`,
                            }
                          : { transform: "scaleX(1)" }
                      }
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ───────────────────────────────────────────────
          [모바일] 단일 대표 작품 전시형 레이아웃 + 좌우 스와이프
         ─────────────────────────────────────────────── */}
      <div className="relative z-10 md:hidden w-full px-5">
        <div
          className="relative w-full aspect-[4/5] max-h-[480px] overflow-hidden rounded-[4px] border border-[#B89B6A]/35 bg-[#09090B]"
          onTouchStart={(e) => {
            mobileTouchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (mobileTouchStartXRef.current === null) return;
            const endX =
              e.changedTouches[0]?.clientX ?? mobileTouchStartXRef.current;
            const diff = endX - mobileTouchStartXRef.current;
            if (diff > 45) handleMobilePrev();
            else if (diff < -45) handleMobileNext();
            mobileTouchStartXRef.current = null;
          }}
        >
          <button
            type="button"
            onClick={() => setActiveLightboxItem(activeMobileItem)}
            aria-label={`${activeMobileItem.title} 원본 크게 보기`}
            className="relative w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89B6A]"
          >
            <AccordionMedia
              item={activeMobileItem}
              isActive
              isSectionInView={isSectionInView}
              reducedMotion={reducedMotion}
              sizes="100vw"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/90 via-black/40 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="block text-[11px] font-medium tracking-[0.22em] uppercase text-[#B89B6A]">
                {activeMobileItem.category}
              </span>
              <h3 className="mt-1 text-xl font-bold tracking-tight text-white break-keep">
                {activeMobileItem.title}
              </h3>
            </div>
          </button>

          {/* 모바일 좌측 상단 확대 감상 버튼 */}
          <button
            type="button"
            onClick={() => setActiveLightboxItem(activeMobileItem)}
            aria-label="작품 확대 보기"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 border border-white/15 text-[#D6C6A8] flex items-center justify-center"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* 모바일 하단 작품 번호, 좌우 전환 버튼 및 골드 인디케이터 */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleMobilePrev}
            aria-label="이전 작품"
            className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.03] text-white/80 flex items-center justify-center"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            {items.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${item.number}번 작품 ${item.title} 보기`}
                  className={`h-[3px] rounded-full transition-all duration-300 ${
                    active ? "w-7 bg-[#B89B6A]" : "w-2.5 bg-white/20"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleMobileNext}
            aria-label="다음 작품"
            className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.03] text-white/80 flex items-center justify-center"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────
          하단 마무리 카피 (1280px 기준선 유지)
         ─────────────────────────────────────────────── */}
      <footer className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mt-14 md:mt-20 text-center space-y-3.5">
        <div
          aria-hidden="true"
          className="w-12 h-px bg-[#B89B6A]/50 mx-auto"
        />
        <span className="block text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-[#B89B6A]">
          {CREATIVE_GALLERY_META.closingEngCopy}
        </span>
        <p className="text-xl sm:text-2xl font-semibold tracking-tight text-white/90">
          {CREATIVE_GALLERY_META.closingMainCopy}
        </p>
      </footer>

      {/* 라이트박스 모달 */}
      <GalleryLightbox
        items={items}
        activeItem={activeLightboxItem}
        onClose={() => setActiveLightboxItem(null)}
        onSelect={setActiveLightboxItem}
      />

      {/* 골드 프로그레스 바 키프레임 */}
      <style jsx>{`
        @keyframes galleryProgress {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
      `}</style>
    </section>
  );
}
