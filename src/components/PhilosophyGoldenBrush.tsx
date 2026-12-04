"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import {
  PHILOSOPHY_ESSENCES,
  PHILOSOPHY_ESSENCES_META,
} from "@/data/philosophyEssencesData";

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

/** Remotion GoldenBrushBrand의 smoothstep 보간 함수 */
function smoothProgress(sec: number, start: number, end: number): number {
  if (sec <= start) return 0;
  if (sec >= end) return 1;
  const t = (sec - start) / (end - start);
  return t * t * (3 - 2 * t);
}

/**
 * 자명스쿨 메인 브랜드 철학 — GOLDEN BRUSH FLOW 오원소 금묵(金墨) 모션아트
 * - 기존 히어로 바로 아래, 5가지 원소 에너지 카드 영역 바로 위에 배치
 * - 1280px 기준선(max-w-7xl px-4 lg:px-8) 및 4:1(최대 높이 320px) 비율 유지
 * - video.currentTime과 동기화되어 5원소 문구가 순서대로 등장하며 종료 후에도 유지
 * - 무한 반복 금지, 정지 이미지(jamyeong-elements-final.webp) 폴백 지원
 */
export default function PhilosophyGoldenBrush() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [isInView, setIsInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [highWaterSec, setHighWaterSec] = useState(0);

  // 화면 진입 감지
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 화면 진입/이탈에 따른 영상 재생·일시정지 (1회 재생, 종료 후 유지)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || useStaticFallback) return;

    if (isInView && !isEnded) {
      video.playbackRate = 1.0;
      video
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // 자동재생 제한 시 완성 이미지 + 전체 문구 표시
          setUseStaticFallback(true);
          setHighWaterSec(15);
        });
    } else {
      video.pause();
    }
  }, [isInView, isEnded, reducedMotion, useStaticFallback]);

  // video.currentTime과 텍스트 등장 동기화 (단조 증가로 이미 등장한 문구는 유지)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || useStaticFallback) return;

    let rafId = 0;

    const syncTime = () => {
      const t = video.currentTime;
      setHighWaterSec((prev) => (t > prev ? t : prev));
      if (!video.paused && !video.ended) {
        rafId = window.requestAnimationFrame(syncTime);
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      rafId = window.requestAnimationFrame(syncTime);
    };

    const onPause = () => {
      setIsPlaying(false);
      if (rafId) window.cancelAnimationFrame(rafId);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setIsEnded(true);
      setHighWaterSec(15);
      if (rafId) window.cancelAnimationFrame(rafId);
    };

    const onTimeUpdate = () => {
      const t = video.currentTime;
      setHighWaterSec((prev) => (t > prev ? t : prev));
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.addEventListener("timeupdate", onTimeUpdate);

    if (!video.paused && !video.ended) {
      rafId = window.requestAnimationFrame(syncTime);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [reducedMotion, useStaticFallback]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isEnded) {
      video.currentTime = 0;
      setIsEnded(false);
      setUseStaticFallback(false);
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setUseStaticFallback(true));
      return;
    }

    if (video.paused) {
      setUseStaticFallback(false);
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setUseStaticFallback(true));
    } else {
      video.pause();
    }
  };

  const showAllText = reducedMotion || useStaticFallback || isEnded;
  const effectiveSec = showAllText ? 15 : highWaterSec;

  const signatureProgress = showAllText
    ? 1
    : smoothProgress(
        effectiveSec,
        PHILOSOPHY_ESSENCES_META.signatureRevealStartSec,
        PHILOSOPHY_ESSENCES_META.signatureRevealEndSec
      );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="philosophy-essences-heading"
      className="relative w-full py-14 md:py-20 overflow-x-clip"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8">
        {/* 1. 상단 섹션 헤더 (공통 SectionHeader 재사용) */}
        <div className="mb-8 md:mb-10">
          <SectionHeader
            eyebrow={PHILOSOPHY_ESSENCES_META.eyebrow}
            title={PHILOSOPHY_ESSENCES_META.title}
            headingId="philosophy-essences-heading"
          />
        </div>

        {/* 2. [PC & 태블릿] 4:1 금묵 모션아트 영상 전시 (최대 높이 320px, 경계선 페더링) */}
        <div className="hidden md:block">
          <div
            className="relative w-full aspect-[4/1] max-h-[320px] bg-black overflow-hidden"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)",
              WebkitMaskComposite: "source-in",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)",
              maskComposite: "intersect",
            }}
          >
            {reducedMotion || useStaticFallback ? (
              <Image
                src={PHILOSOPHY_ESSENCES_META.posterSrc}
                alt="흙, 불, 공기, 물, 에테르 다섯 가지 자명 금묵 작품"
                fill
                sizes="1280px"
                className="object-contain pointer-events-none select-none"
              />
            ) : (
              <video
                ref={videoRef}
                src={PHILOSOPHY_ESSENCES_META.videoSrc}
                poster={PHILOSOPHY_ESSENCES_META.posterSrc}
                muted
                playsInline
                preload="metadata"
                onError={() => {
                  setUseStaticFallback(true);
                  setHighWaterSec(15);
                }}
                aria-label="금빛 붓획이 흙, 불, 공기, 물, 에테르 다섯 작품을 차례로 그려내는 모션아트"
                className="w-full h-full object-contain block pointer-events-none select-none"
              />
            )}
          </div>

          {/* 접근 가능한 재생 / 일시정지 / 다시보기 컨트롤 */}
          {!reducedMotion && !useStaticFallback && (
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={
                  isEnded
                    ? "모션아트 다시 재생"
                    : isPlaying
                    ? "모션아트 일시정지"
                    : "모션아트 재생"
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] tracking-[0.16em] uppercase text-[#B5A58B] hover:text-[#D6C6A8] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B89B6A]"
              >
                {isEnded ? (
                  <>
                    <RotateCcw className="w-3 h-3 text-[#B89B6A]" />
                    <span>REPLAY</span>
                  </>
                ) : isPlaying ? (
                  <>
                    <Pause className="w-3 h-3 text-[#B89B6A]" />
                    <span>PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 text-[#B89B6A]" />
                    <span>PLAY</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* 3. 영상 하단 5원소 문구 (데스크톱 lg+: 실측 x좌표 1:1 정렬, 태블릿 md: 균형 5열) */}
          <div className="mt-4 lg:mt-5">
            {/* 데스크톱(lg+): art-direction.json의 실제 작품 중심 좌표에 정밀 정렬 */}
            <div className="hidden lg:block relative w-full min-h-[146px]">
              {PHILOSOPHY_ESSENCES.map((item) => {
                const progress = showAllText
                  ? 1
                  : smoothProgress(
                      effectiveSec,
                      item.revealStartSec,
                      item.revealEndSec
                    );

                return (
                  <div
                    key={item.id}
                    style={{
                      left: item.centerPercent,
                      opacity: progress,
                      transform: `translate(-50%, ${(1 - progress) * 10}px)`,
                    }}
                    className="absolute top-0 w-[184px] xl:w-[220px] text-center will-change-transform"
                  >
                    <span className="block text-xs font-medium tracking-[0.14em] uppercase text-[#B89B6A] whitespace-nowrap">
                      {item.eyebrow}
                    </span>
                    <h3 className="mt-2 text-xl xl:text-2xl font-bold tracking-tight text-[#FAF7F2] break-keep">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm xl:text-[17px] text-[#D8C9AD] leading-relaxed break-keep">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* 태블릿(md ~ lg): 5열 균등 배치로 겹침 방지 */}
            <div className="lg:hidden grid grid-cols-5 gap-3 text-center">
              {PHILOSOPHY_ESSENCES.map((item) => {
                const progress = showAllText
                  ? 1
                  : smoothProgress(
                      effectiveSec,
                      item.revealStartSec,
                      item.revealEndSec
                    );

                return (
                  <div
                    key={item.id}
                    style={{
                      opacity: progress,
                      transform: `translateY(${(1 - progress) * 8}px)`,
                    }}
                    className="text-center"
                  >
                    <span className="block text-[10px] font-medium tracking-[0.1em] uppercase text-[#B89B6A]">
                      {item.eyebrow}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#FAF7F2] break-keep">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#D8C9AD] leading-relaxed break-keep">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. [모바일] 5종 개별 금묵 이미지 가로 스와이프 컴팩트 전시 (세로 길이 과다 방지) */}
        <div className="md:hidden">
          <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 no-scrollbar">
            {PHILOSOPHY_ESSENCES.map((item) => (
              <div
                key={item.id}
                className="w-[70vw] max-w-[260px] shrink-0 snap-center flex flex-col items-center text-center"
              >
                <div className="relative w-36 h-36 bg-black">
                  <Image
                    src={item.mobileImage}
                    alt={item.mobileAlt}
                    fill
                    sizes="144px"
                    loading="lazy"
                    className="object-contain"
                  />
                </div>
                <span className="mt-3 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#B89B6A]">
                  {item.eyebrow}
                </span>
                <h3 className="mt-1.5 text-xl font-bold tracking-tight text-[#FAF7F2] break-keep">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[15px] text-[#D8C9AD] leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-1 text-center text-[11px] tracking-[0.18em] uppercase text-[#B5A58B]">
            ← SWIPE TO EXPLORE →
          </p>
        </div>

        {/* 5. 하단 브랜드 시그니처 (별도 강의 CTA 없이 여운만 남김) */}
        <div
          style={{
            opacity: signatureProgress,
            transform: `translateY(${(1 - signatureProgress) * 8}px)`,
          }}
          className="mt-8 md:mt-10 text-center space-y-3.5 transition-opacity duration-500"
        >
          <div
            aria-hidden="true"
            className="w-10 h-px bg-[#B89B6A]/55 mx-auto"
          />
          <p className="text-xl md:text-2xl font-semibold tracking-tight text-[#D6C6A8]">
            {PHILOSOPHY_ESSENCES_META.signature}
          </p>
        </div>
      </div>
    </section>
  );
}
