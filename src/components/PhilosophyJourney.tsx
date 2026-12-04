"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import SectionHeader from "@/components/SectionHeader";

interface JourneyStage {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  /**
   * 1920x720 원본 영상 내 각 꽃의 실제 수평 중심 좌표(%)
   * - 01(봉오리): 15.8%
   * - 02(반개화): 47.5%
   * - 03(만개): 81.9%
   */
  centerPercent: string;
}

const JOURNEY_STAGES: JourneyStage[] = [
  {
    id: "discover",
    eyebrow: "01 · DISCOVER",
    title: "나를 발견하다",
    description: "내 안의 가능성을 깨우다.",
    centerPercent: "15.8%",
  },
  {
    id: "design",
    eyebrow: "02 · DESIGN",
    title: "가능성을 설계하다",
    description: "상상에 형태와 방향을 더하다.",
    centerPercent: "47.5%",
  },
  {
    id: "create",
    eyebrow: "03 · CREATE",
    title: "나의 가치를 펼치다",
    description: "마음속 상상을 현실로 완성하다.",
    centerPercent: "81.9%",
  },
];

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

/**
 * 자명스쿨 메인 브랜드 철학 모션아트 전시 섹션 — PhilosophyJourney
 * - 기존 히어로 아래, 5가지 원소 에너지 이전에 배치
 * - Remotion 시그니처 모션아트 영상(1920x720, 8:3) 풀폭 전시
 * - 영상 속 세 송이 꽃의 실제 수평 중심 좌표(15.8% / 47.5% / 81.9%)에 맞춰 하단 문구 정렬
 */
export default function PhilosophyJourney() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [isInView, setIsInView] = useState(false);

  // 화면 진입 감지 (영상 재생 제어 및 텍스트 페이드인)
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

  // 화면 내 진입 시 무음 자동 재생, 이탈 시 정지 (prefers-reduced-motion 시 정지 유지)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isInView && !reducedMotion) {
      video.play().catch(() => {
        // 브라우저 자동 재생 정책 제한 시 포스터 표시
      });
    } else {
      video.pause();
    }
  }, [isInView, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="philosophy-journey-heading"
      className="relative w-full py-16 md:py-24 overflow-x-clip"
    >
      {/* 1 & 2. 상단 섹션 헤더 (1280px 기준선 유지) */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mb-10 md:mb-12">
        <SectionHeader
          eyebrow="THE JOURNEY OF CREATION"
          title="모든 가능성은 내 안에서 시작됩니다."
          headingId="philosophy-journey-heading"
        />
      </div>

      {/* 3. 풀폭 모션아트 영상 전시 영역 (8:3 원본 비율 유지, PC 최대 높이 600px) */}
      <div className="relative z-10 w-full">
        <div
          className="relative w-full max-w-[1600px] mx-auto aspect-[8/3] max-h-[600px] bg-black overflow-hidden"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)",
            WebkitMaskComposite: "source-in",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)",
            maskComposite: "intersect",
          }}
        >
          <video
            ref={videoRef}
            src="/videos/philosophy/jamyeong-home-web.mp4"
            poster="/videos/philosophy/jamyeong-home-web-poster.jpg"
            muted
            playsInline
            loop
            preload="metadata"
            aria-label="봉오리에서 반개화, 만개로 이어지는 자명스쿨 금빛 모션아트 작품"
            className="w-full h-full object-contain block pointer-events-none select-none"
          />
        </div>
      </div>

      {/* 4. 세 단계별 제목 및 설명 문구 (PC/태블릿: 영상 속 꽃의 실제 중심 좌표 기준 정렬) */}
      <div className="relative z-10 w-full max-w-[1600px] mx-auto mt-6 md:mt-8 px-5 md:px-0">
        {/* 데스크톱/태블릿(md+): 영상의 15.8% / 47.5% / 81.9% 중심 좌표에 1:1 정렬 */}
        <div className="hidden md:block relative w-full min-h-[124px]">
          {JOURNEY_STAGES.map((stage) => (
            <div
              key={stage.id}
              style={{ left: stage.centerPercent }}
              className="absolute top-0 -translate-x-1/2 w-[210px] lg:w-[250px] xl:w-[280px] text-center"
            >
              <span className="block text-xs font-medium tracking-[0.2em] uppercase text-[#B89B6A]">
                {stage.eyebrow}
              </span>
              <h3 className="mt-2.5 text-xl lg:text-2xl font-bold tracking-tight text-[#FAF7F2] break-keep">
                {stage.title}
              </h3>
              <p className="mt-2 text-sm lg:text-base text-[#D8C9AD] leading-relaxed break-keep">
                {stage.description}
              </p>
            </div>
          ))}
        </div>

        {/* 모바일(< md): 3단계 세로 에디토리얼 정렬 */}
        <div className="md:hidden grid grid-cols-1 gap-7 text-center pt-2">
          {JOURNEY_STAGES.map((stage) => (
            <div key={stage.id} className="space-y-1.5">
              <span className="block text-[11px] font-medium tracking-[0.2em] uppercase text-[#B89B6A]">
                {stage.eyebrow}
              </span>
              <h3 className="text-xl font-bold tracking-tight text-[#FAF7F2] break-keep">
                {stage.title}
              </h3>
              <p className="text-[15px] text-[#D8C9AD] leading-relaxed break-keep">
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. 브랜드 슬로건 */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 mt-12 md:mt-16 text-center space-y-4">
        <div
          aria-hidden="true"
          className="w-10 h-px bg-[#B89B6A]/55 mx-auto"
        />
        <p className="text-xl md:text-2xl font-semibold tracking-tight text-[#D6C6A8]">
          마음에서 시작하는 AI
        </p>
      </div>
    </section>
  );
}
