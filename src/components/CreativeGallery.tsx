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
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  CREATIVE_GALLERY_ITEMS,
  CREATIVE_GALLERY_META,
  type CreativeGalleryItem,
} from "@/data/creativeGalleryData";

// 동시에 재생 가능한 영상 수 제한 (성능 최적화)
const MAX_CONCURRENT_VIDEOS = 2;
const activePlayingVideos = new Set<string>();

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

interface GalleryMediaProps {
  item: CreativeGalleryItem;
  sizes: string;
  reducedMotion: boolean;
  isVisible: boolean;
}

function GalleryMedia({
  item,
  sizes,
  reducedMotion,
  isVisible,
}: GalleryMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // 영상 에셋인 경우: 화면 진입 시에만 재생, 이탈 시 정지, 동시 재생 개수 제한
  useEffect(() => {
    if (item.mediaType !== "video") return;
    const video = videoRef.current;
    if (!video) return;

    if (reducedMotion) {
      video.pause();
      activePlayingVideos.delete(item.id);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (
            activePlayingVideos.size < MAX_CONCURRENT_VIDEOS ||
            activePlayingVideos.has(item.id)
          ) {
            activePlayingVideos.add(item.id);
            video.play().catch(() => {
              // 자동 재생 정책 제한 시 포스터 유지
            });
          }
        } else {
          video.pause();
          activePlayingVideos.delete(item.id);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
      activePlayingVideos.delete(item.id);
    };
  }, [item.id, item.mediaType, reducedMotion]);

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
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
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
      className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
        isVisible ? "opacity-100" : "opacity-95"
      }`}
    />
  );
}

interface GalleryArtworkProps {
  item: CreativeGalleryItem;
  index: number;
  sizes: string;
  reducedMotion: boolean;
  onOpen: (item: CreativeGalleryItem) => void;
  stretchHeight?: boolean;
  customAspectClass?: string;
}

function GalleryArtwork({
  item,
  index,
  sizes,
  reducedMotion,
  onOpen,
  stretchHeight = false,
  customAspectClass,
}: GalleryArtworkProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(false);

  // Scroll Reveal (IntersectionObserver)
  useEffect(() => {
    if (reducedMotion) return;

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const isRevealed = reducedMotion || isInView;

  // Subtle Parallax (대형 작품 한정, 데스크톱 1024px 이상 & reducedMotion 아님)
  useEffect(() => {
    if (!item.useParallax || reducedMotion) return;
    if (typeof window === "undefined") return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      if (window.innerWidth < 1024) {
        if (parallaxRef.current) {
          parallaxRef.current.style.transform = "translate3d(0, 0, 0)";
        }
        return;
      }

      const el = containerRef.current;
      const target = parallaxRef.current;
      if (!el || !target) return;

      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;

      if (rect.bottom < 0 || rect.top > viewportH) return;

      // -1 ~ 1 범위의 진행도 계산 후 미세한 ±14px 이동
      const centerProgress =
        (rect.top + rect.height / 2 - viewportH / 2) / (viewportH / 2);
      const clamped = Math.max(-1, Math.min(1, centerProgress));
      const offsetY = clamped * -14;

      target.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(1.05)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [item.useParallax, reducedMotion]);

  const staggerMs = reducedMotion ? 0 : Math.min(index * 90, 360);
  const aspectClass = customAspectClass || item.aspectRatio;

  // 선택적 Image Mask Reveal
  const maskStyle: React.CSSProperties =
    item.useMaskReveal && !reducedMotion
      ? {
          clipPath: isRevealed
            ? "inset(0% 0% 0% 0%)"
            : "inset(6% 0% 6% 0%)",
          transition:
            "clip-path 1100ms cubic-bezier(0.22, 1, 0.36, 1), opacity 900ms ease-out",
          transitionDelay: `${staggerMs}ms`,
        }
      : {};

  return (
    <article
      ref={containerRef}
      style={{ transitionDelay: `${staggerMs}ms` }}
      className={`group flex flex-col transition-all duration-[900ms] ease-out transform-gpu motion-reduce:transition-none ${
        stretchHeight ? "h-full" : ""
      } ${
        isRevealed
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-6"
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        aria-label={`${item.title} (${item.categoryLabel}) 크게 보기`}
        className={`relative w-full overflow-hidden rounded-[4px] bg-[#09090B] border border-white/[0.08] group-hover:border-[#B89B6A]/45 transition-colors duration-500 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89B6A] cursor-pointer ${
          stretchHeight
            ? `flex-1 min-h-[260px] sm:min-h-[340px] ${customAspectClass ? "" : "lg:aspect-auto"} ${aspectClass}`
            : aspectClass
        }`}
      >
        <div
          style={maskStyle}
          className="relative w-full h-full overflow-hidden"
        >
          <div
            ref={parallaxRef}
            className="relative w-full h-full will-change-transform"
          >
            <GalleryMedia
              item={item}
              sizes={sizes}
              reducedMotion={reducedMotion}
              isVisible={isRevealed}
            />
          </div>
        </div>

        {/* 절제된 호버 비네트 & 미니멀 감상 인디케이터 (모바일 미의존) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 right-4 text-[11px] tracking-[0.22em] uppercase text-[#D6C6A8] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500"
        >
          VIEW WORK ↗
        </span>
      </button>

      {/* 에디토리얼 캡션 (이미지 아래 배치로 터치/모바일 환경에서도 정보 명확) */}
      <div className="pt-3.5 sm:pt-4 flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <span className="block text-[11px] sm:text-xs font-medium tracking-[0.22em] uppercase text-[#B89B6A]">
            {item.category}
          </span>
          <h3 className="mt-1 text-lg sm:text-xl font-semibold tracking-tight text-white/95 group-hover:text-[#D6C6A8] transition-colors duration-300 break-keep">
            {item.title}
          </h3>
        </div>
      </div>
    </article>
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

  // 포커스 저장/복원, 스크롤 잠금(위치 유지), 키보드 제어(ESC, 좌우 화살표, Tab 트랩)
  useEffect(() => {
    if (!activeItem) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // 모달 열릴 때 닫기 버튼에 포커스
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

          {/* 이전/다음 네비게이션 버튼 */}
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
  const [activeLightboxItem, setActiveLightboxItem] =
    useState<CreativeGalleryItem | null>(null);

  const items = useMemo(
    () =>
      CREATIVE_GALLERY_ITEMS.filter((item) => item.isActive).sort(
        (a, b) => a.sortOrder - b.sortOrder
      ),
    []
  );

  // 비대칭 에디토리얼 슬롯 매핑 (우선 6개 기준, 향후 추가 시에도 안전)
  const signatureItem = items[0];
  const rightTopItem = items[1];
  const rightBottomItem = items[2];
  const panoramaItem = items[3];
  const portraitItem = items[4];
  const wideDigitalItem = items[5];
  const extraItems = items.slice(6);

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="creative-gallery-heading"
      className="relative w-full py-20 md:py-28 lg:py-36 overflow-x-clip"
    >
      {/* 기존 블랙 배경과 자연스럽게 어우러지는 미세 명암 레이어 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px circle at 50% 18%, rgba(184, 155, 106, 0.045), transparent 62%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1420px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* ───────────────────────────────────────────────
            상단 에디토리얼 타이틀 영역
           ─────────────────────────────────────────────── */}
        <header className="text-center max-w-2xl mx-auto mb-14 md:mb-20 space-y-5">
          <span className="inline-block text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-[#B89B6A]">
            {CREATIVE_GALLERY_META.engTitle}
          </span>

          <div
            aria-hidden="true"
            className="w-10 h-px bg-[#B89B6A]/55 mx-auto"
          />

          <h2
            id="creative-gallery-heading"
            className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.2] break-keep"
          >
            {CREATIVE_GALLERY_META.mainTitle}
          </h2>

          <p className="text-base sm:text-lg text-zinc-300/90 leading-relaxed whitespace-pre-line break-keep">
            {CREATIVE_GALLERY_META.subCopy}
          </p>
        </header>

        {/* ───────────────────────────────────────────────
            전시 구간 컨테이너 (간격 16~24px 유지)
           ─────────────────────────────────────────────── */}
        <div className="space-y-8 md:space-y-12 lg:space-y-16">
          {/* [첫 번째 전시 구간] 왼쪽 약 65%(8col) 대형 시그니처 + 오른쪽 약 35%(4col) 2작품 세로 */}
          {(signatureItem || rightTopItem || rightBottomItem) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
              {signatureItem && (
                <div className="lg:col-span-8">
                  <GalleryArtwork
                    item={signatureItem}
                    index={0}
                    sizes="(max-width: 1024px) 100vw, 65vw"
                    reducedMotion={reducedMotion}
                    onOpen={setActiveLightboxItem}
                    stretchHeight
                  />
                </div>
              )}

              {(rightTopItem || rightBottomItem) && (
                <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 lg:gap-6">
                  {rightTopItem && (
                    <GalleryArtwork
                      item={rightTopItem}
                      index={1}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 35vw"
                      reducedMotion={reducedMotion}
                      onOpen={setActiveLightboxItem}
                    />
                  )}
                  {rightBottomItem && (
                    <GalleryArtwork
                      item={rightBottomItem}
                      index={2}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 35vw"
                      reducedMotion={reducedMotion}
                      onOpen={setActiveLightboxItem}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* [두 번째 전시 구간] 가로로 넓은 시네마틱 파노라마 (21:9 와이드) */}
          {panoramaItem && (
            <div>
              <GalleryArtwork
                item={panoramaItem}
                index={3}
                sizes="(max-width: 1420px) 100vw, 1420px"
                reducedMotion={reducedMotion}
                onOpen={setActiveLightboxItem}
                customAspectClass="aspect-[16/9] md:aspect-[21/9]"
              />
            </div>
          )}

          {/* [세 번째 전시 구간] 왼쪽 세로형 캐릭터/세계관 + 오른쪽 넓은 디지털 브랜드 작품 */}
          {(portraitItem || wideDigitalItem) && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-stretch">
              {portraitItem && (
                <div className="md:col-span-5 lg:col-span-4">
                  <GalleryArtwork
                    item={portraitItem}
                    index={4}
                    sizes="(max-width: 768px) 100vw, 35vw"
                    reducedMotion={reducedMotion}
                    onOpen={setActiveLightboxItem}
                    customAspectClass="aspect-[3/4]"
                  />
                </div>
              )}
              {wideDigitalItem && (
                <div className="md:col-span-7 lg:col-span-8">
                  <GalleryArtwork
                    item={wideDigitalItem}
                    index={5}
                    sizes="(max-width: 768px) 100vw, 65vw"
                    reducedMotion={reducedMotion}
                    onOpen={setActiveLightboxItem}
                    stretchHeight
                    customAspectClass="aspect-[16/10] md:aspect-auto"
                  />
                </div>
              )}
            </div>
          )}

          {/* 추후 7개 이상의 작품이 추가될 경우 자동 확장 그리드 */}
          {extraItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {extraItems.map((extra, idx) => (
                <GalleryArtwork
                  key={extra.id}
                  item={extra}
                  index={6 + idx}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  reducedMotion={reducedMotion}
                  onOpen={setActiveLightboxItem}
                />
              ))}
            </div>
          )}
        </div>

        {/* ───────────────────────────────────────────────
            하단 여운 마무리 카피
           ─────────────────────────────────────────────── */}
        <footer className="mt-20 md:mt-28 pt-8 text-center space-y-4">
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
      </div>

      {/* 작품 감상 라이트박스 모달 */}
      <GalleryLightbox
        items={items}
        activeItem={activeLightboxItem}
        onClose={() => setActiveLightboxItem(null)}
        onSelect={setActiveLightboxItem}
      />
    </section>
  );
}
