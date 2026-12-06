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

/** Smoothstep 보간 함수 (영상 재생 시간에 맞춰 문구를 부드럽게 등장시킴) */
function smoothProgress(sec: number, start: number, end: number): number {
  if (sec <= start) return 0;
  if (sec >= end) return 1;
  const t = (sec - start) / (end - start);
  return t * t * (3 - 2 * t);
}

/**
 * 자명스쿨 메인 — THE FIVE ESSENCES (오원소 금빛 순환 모션그래픽)
 * - 1280px 기준선(max-w-7xl px-4 lg:px-8) 및 원본 비율(1280:426) 유지
 * - WebM 기본 재생 + MP4 대체 재생, 16px(rounded-2xl) 모서리 라운드
 * - 화면 진입 시 자동 무한 반복 재생, 화면 이탈 시 일시정지
 * - video.currentTime과 동기화되어 5원소 문구와 시그니처가 순서대로 등장하며 이후 유지
 */
export default function PhilosophyGoldenBrush() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [isInView, setIsInView] = useState<boolean | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [highWaterSec, setHighWaterSec] = useState(0);

  // 화면 진입/이탈 감지
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 화면 내 진입 시 자동 재생, 화면 밖 이탈 시 일시정지 (실패해도 <video>를 제거하지 않음)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || useStaticFallback || isInView === null) return;

    if (isInView) {
      video.playbackRate = 1.0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setAutoplayBlocked(false);
            setIsPlaying(true);
          })
          .catch((err: unknown) => {
            // AbortError는 빠른 스크롤 등으로 인한 일시 중단이므로 무시하고,
            // 자동재생 정책 차단 시에도 <video>는 유지한 채 문구만 모두 표시
            if (err instanceof DOMException && err.name === "NotAllowedError") {
              setAutoplayBlocked(true);
            }
          });
      }
    } else {
      video.pause();
    }
  }, [isInView, reducedMotion, useStaticFallback]);

  // video.currentTime과 텍스트 등장 동기화 (단조 증가로 한 번 등장한 문구는 반복 재생 중에도 유지)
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
      setAutoplayBlocked(false);
      rafId = window.requestAnimationFrame(syncTime);
    };

    const onPause = () => {
      setIsPlaying(false);
      if (rafId) window.cancelAnimationFrame(rafId);
    };

    const onTimeUpdate = () => {
      const t = video.currentTime;
      setHighWaterSec((prev) => (t > prev ? t : prev));
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);

    if (!video.paused && !video.ended) {
      rafId = window.requestAnimationFrame(syncTime);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [reducedMotion, useStaticFallback]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video
        .play()
        .then(() => {
          setAutoplayBlocked(false);
          setIsPlaying(true);
        })
        .catch(() => {
          setAutoplayBlocked(true);
        });
    } else {
      video.pause();
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setHighWaterSec(0);
    video
      .play()
      .then(() => {
        setAutoplayBlocked(false);
        setIsPlaying(true);
      })
      .catch(() => {
        setAutoplayBlocked(true);
      });
  };

  const showAllText = reducedMotion || useStaticFallback || autoplayBlocked;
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
        {/* 1. 상단 섹션 헤더 */}
        <div className="mb-8 md:mb-10">
          <SectionHeader
            eyebrow={PHILOSOPHY_ESSENCES_META.eyebrow}
            title={PHILOSOPHY_ESSENCES_META.title}
            headingId="philosophy-essences-heading"
          />
        </div>

        {/* 2. 신규 오원소 금빛 순환 모션그래픽 (1280x426 원본 비율, rounded-2xl, 테두리·그림자·오버레이 없음) */}
        <div className="relative w-full aspect-[1280/426] rounded-2xl overflow-hidden">
          {reducedMotion || useStaticFallback ? (
            <Image
              src={PHILOSOPHY_ESSENCES_META.posterSrc}
              alt="흙, 불, 공기, 물, 에테르 자명스쿨 오원소 금빛 순환 모션그래픽"
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-contain pointer-events-none select-none"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={PHILOSOPHY_ESSENCES_META.posterSrc}
              onError={() => setUseStaticFallback(true)}
              aria-label="흙, 불, 공기, 물, 에테르 다섯 가지 여정이 금빛으로 순환하는 오원소 모션그래픽"
              className="w-full h-full object-contain block pointer-events-none select-none"
            >
              <source
                src={PHILOSOPHY_ESSENCES_META.webmSrc}
                type="video/webm"
              />
              <source
                src={PHILOSOPHY_ESSENCES_META.videoSrc}
                type="video/mp4"
              />
            </video>
          )}
        </div>

        {/* 접근 가능한 재생 / 일시정지 / 처음부터 다시보기 컨트롤 */}
        {!reducedMotion && !useStaticFallback && (
          <div className="mt-2.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? "모션그래픽 일시정지" : "모션그래픽 재생"}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] tracking-[0.16em] uppercase text-[#B5A58B] hover:text-[#D6C6A8] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B89B6A]"
            >
              {isPlaying ? (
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
            <button
              type="button"
              onClick={handleReplay}
              aria-label="모션그래픽 처음부터 다시 재생"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] tracking-[0.16em] uppercase text-[#B5A58B] hover:text-[#D6C6A8] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B89B6A]"
            >
              <RotateCcw className="w-3 h-3 text-[#B89B6A]" />
              <span>REPLAY</span>
            </button>
          </div>
        )}

        {/* 3. [PC & 태블릿] 오원소 5단계 철학 문구 (5열 균등 정렬 + 영상 시간 동기화) */}
        <div className="hidden md:grid grid-cols-5 gap-4 lg:gap-6 mt-5 lg:mt-6 text-center">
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
                  transform: `translateY(${(1 - progress) * 10}px)`,
                }}
                className="text-center will-change-transform"
              >
                <span className="block text-[11px] lg:text-xs font-medium tracking-[0.14em] uppercase text-[#B89B6A]">
                  {item.eyebrow}
                </span>
                <h3 className="mt-2 text-lg lg:text-xl font-bold tracking-tight text-[#FAF7F2] break-keep">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs lg:text-sm text-[#D8C9AD] leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* 4. [모바일] 오원소 5단계 가로 스와이프 컴팩트 안내 */}
        <div className="md:hidden mt-6">
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 no-scrollbar">
            {PHILOSOPHY_ESSENCES.map((item) => (
              <div
                key={item.id}
                className="w-[68vw] max-w-[240px] shrink-0 snap-center text-center"
              >
                <span className="block text-[11px] font-medium tracking-[0.16em] uppercase text-[#B89B6A]">
                  {item.eyebrow}
                </span>
                <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#FAF7F2] break-keep">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-[#D8C9AD] leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. 하단 브랜드 시그니처 (영상 종료 시점에 맞춰 등장 후 유지) */}
        <div
          style={{
            opacity: signatureProgress,
            transform: `translateY(${(1 - signatureProgress) * 8}px)`,
          }}
          className="mt-8 md:mt-10 text-center space-y-3.5 will-change-transform"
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
