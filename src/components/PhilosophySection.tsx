"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import SectionHeader from "@/components/SectionHeader";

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
 * 자명스쿨 메인 브랜드 철학 섹션 — THE DOOR OF POSSIBILITY (가능성을 여는 문)
 * - Hero 바로 아래, 5가지 원소 에너지 이전에 배치
 * - 절제된 높이(PC 기준 약 460~500px)와 180~220px 골드 라인 아트 문 오브제
 * - Scene 01(라인 드로잉) -> Scene 02(문 열림) -> Scene 03(내면의 빛) -> Scene 04(메시지) -> Scene 05(시그니처)
 * - 1회 재생 후 정적 상태 유지, prefers-reduced-motion 완벽 지원
 */
export default function PhilosophySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.22, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const active = reducedMotion || hasEntered;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="philosophy-heading"
      className="relative w-full py-16 md:py-24 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col items-center text-center">
        {/* 공통 섹션 헤더 */}
        <SectionHeader
          eyebrow="OUR PHILOSOPHY"
          title="모든 가능성은 내 안에서 시작됩니다."
          headingId="philosophy-heading"
        />

        {/* ───────────────────────────────────────────────
            핵심 오브제: THE DOOR OF POSSIBILITY (골드 라인 아트)
            높이 180~220px 절제된 엠블럼 스케일
           ─────────────────────────────────────────────── */}
        <div
          aria-hidden="true"
          className="relative mt-10 md:mt-12 w-[144px] h-[184px] sm:w-[160px] sm:h-[204px] md:w-[172px] md:h-[220px] flex items-center justify-center"
        >
          {/* Scene 03: 문 안쪽에서 피어나는 은은한 샴페인 골드빛 */}
          <div
            className="pointer-events-none absolute inset-x-4 top-5 bottom-2 rounded-t-full transition-opacity duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{
              opacity: active ? 1 : 0,
              transitionDelay: reducedMotion ? "0ms" : "1200ms",
              background:
                "radial-gradient(ellipse at 50% 52%, rgba(214, 198, 168, 0.22) 0%, rgba(184, 155, 106, 0.08) 48%, transparent 76%)",
            }}
          />

          {/* 고정된 외부 아치 프레임 (Scene 01: SVG Line Drawing) */}
          <svg
            viewBox="0 0 172 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full overflow-visible"
          >
            {/* 외곽 아치 프레임 */}
            <path
              d="M 22 208 L 22 88 A 64 64 0 0 1 150 88 L 150 208"
              stroke="#B89B6A"
              strokeWidth="1.2"
              strokeLinecap="round"
              style={{
                strokeDasharray: 460,
                strokeDashoffset: active ? 0 : 460,
                transition: reducedMotion
                  ? "none"
                  : "stroke-dashoffset 1300ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />

            {/* 내부 동심 아치선 (절제된 이중 라인) */}
            <path
              d="M 32 208 L 32 90 A 54 54 0 0 1 140 90 L 140 208"
              stroke="#D6C6A8"
              strokeOpacity="0.55"
              strokeWidth="0.9"
              strokeLinecap="round"
              style={{
                strokeDasharray: 420,
                strokeDashoffset: active ? 0 : 420,
                transition: reducedMotion
                  ? "none"
                  : "stroke-dashoffset 1300ms cubic-bezier(0.22, 1, 0.36, 1) 180ms",
              }}
            />

            {/* 하단 기준선 (Threshold) */}
            <line
              x1="10"
              y1="208"
              x2="162"
              y2="208"
              stroke="#B89B6A"
              strokeOpacity="0.7"
              strokeWidth="1"
              strokeLinecap="round"
              style={{
                strokeDasharray: 160,
                strokeDashoffset: active ? 0 : 160,
                transition: reducedMotion
                  ? "none"
                  : "stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1) 300ms",
              }}
            />

            {/* 아치 상단 미세한 중심 포인트 */}
            <circle
              cx="86"
              cy="14"
              r="2"
              fill="#B89B6A"
              style={{
                opacity: active ? 0.85 : 0,
                transition: reducedMotion
                  ? "none"
                  : "opacity 800ms ease-out 700ms",
              }}
            />
          </svg>

          {/* Scene 02: 좌우 대칭으로 열리는 내부 문 패널 (가벼운 원근감, 실제 3D 없음) */}
          <div
            className="pointer-events-none absolute flex"
            style={{
              left: "18.6%",
              right: "18.6%",
              top: "18.5%",
              bottom: "5.5%",
              perspective: "780px",
            }}
          >
            {/* 왼쪽 문 패널 */}
            <div
              className="w-1/2 h-full border border-[#B89B6A]/75 border-r-[#B89B6A]/45 bg-[#09090B]/70 relative"
              style={{
                transformOrigin: "left center",
                transform: active
                  ? "rotateY(-54deg)"
                  : "rotateY(0deg)",
                opacity: active ? 0.92 : 0,
                transition: reducedMotion
                  ? "none"
                  : "transform 1500ms cubic-bezier(0.22, 1, 0.36, 1) 1050ms, opacity 600ms ease-out 700ms",
              }}
            >
              <div className="absolute inset-2 border border-[#D6C6A8]/25" />
            </div>

            {/* 오른쪽 문 패널 */}
            <div
              className="w-1/2 h-full border border-[#B89B6A]/75 border-l-[#B89B6A]/45 bg-[#09090B]/70 relative"
              style={{
                transformOrigin: "right center",
                transform: active
                  ? "rotateY(54deg)"
                  : "rotateY(0deg)",
                opacity: active ? 0.92 : 0,
                transition: reducedMotion
                  ? "none"
                  : "transform 1500ms cubic-bezier(0.22, 1, 0.36, 1) 1050ms, opacity 600ms ease-out 700ms",
              }}
            >
              <div className="absolute inset-2 border border-[#D6C6A8]/25" />
            </div>
          </div>
        </div>

        {/* ───────────────────────────────────────────────
            Scene 04 — Message Reveal & Scene 05 — Signature
            애니메이션 비활성화 상태에서도 정상 가독성 보장
           ─────────────────────────────────────────────── */}
        <div className="mt-9 md:mt-10 max-w-xl mx-auto space-y-2 text-[15px] sm:text-base md:text-lg leading-relaxed text-[#D8C9AD] break-keep">
          <p
            style={{
              opacity: active ? 1 : 0,
              transform: active ? "translateY(0)" : "translateY(10px)",
              transition: reducedMotion
                ? "none"
                : "opacity 900ms ease-out 1850ms, transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 1850ms",
            }}
          >
            기술은 문을 열어주지만,
          </p>
          <p
            style={{
              opacity: active ? 1 : 0,
              transform: active ? "translateY(0)" : "translateY(10px)",
              transition: reducedMotion
                ? "none"
                : "opacity 900ms ease-out 2250ms, transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 2250ms",
            }}
          >
            새로운 세계를 창조하는 것은 당신의 마음입니다.
          </p>
        </div>

        {/* Scene 05: 마무리 시그니처 카피 */}
        <div
          className="mt-7 md:mt-8 flex flex-col items-center gap-3.5"
          style={{
            opacity: active ? 1 : 0,
            transform: active ? "translateY(0)" : "translateY(8px)",
            transition: reducedMotion
              ? "none"
              : "opacity 900ms ease-out 2800ms, transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 2800ms",
          }}
        >
          <div aria-hidden="true" className="w-8 h-px bg-[#B89B6A]/55" />
          <p className="text-xl md:text-2xl font-semibold tracking-tight text-[#D6C6A8]">
            마음에서 시작하는 AI
          </p>
        </div>
      </div>
    </section>
  );
}
