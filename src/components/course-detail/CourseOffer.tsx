import React from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";

export interface CourseOfferProps {
  engLabel: string;
  title: string;
  subtitle: string;
  benefits: string[];
  meta: {
    format: string;
    duration: string;
    schedule: string;
    replayPolicy: string;
  };
  price: {
    regular: string;
    current: string;
    unit: string;
    note: string;
  };
  status: "open" | "scheduled";
  applicationUrl: string | null;
  ctaLabel: string;
}

/**
 * 최종 신청 및 구매 유도 영역
 * - 기존 가격, 수업 일정, 진행 방식, 신청 상태(open/scheduled) 유지
 */
export default function CourseOffer({
  engLabel,
  title,
  subtitle,
  benefits,
  meta,
  price,
  status,
  applicationUrl,
  ctaLabel,
}: CourseOfferProps) {
  const isOpen = status === "open" && Boolean(applicationUrl);

  return (
    <section
      id="apply"
      className="w-full bg-[#0D0B0A] text-[#F7F3EB] py-16 md:py-24 border-b border-[#26201B]"
    >
      <div className="site-container">
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-10">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
            {engLabel}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F7F3EB] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-lg text-[#BFB2A3] leading-relaxed break-keep">
            {subtitle}
          </p>
        </div>

        <div className="max-w-2xl mx-auto rounded-3xl bg-[#191512] border border-[#3E332B] p-6 sm:p-10 space-y-7 shadow-2xl">
          {/* 혜택 요약 */}
          <div className="space-y-3">
            <span className="text-xs font-bold tracking-wider uppercase text-[#C7A97A] block">
              INCLUDED IN THIS CLASS
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2 text-xs sm:text-sm text-[#E6D5B8]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C7A97A] shrink-0 mt-0.5" />
                  <span className="break-keep">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 핵심 확정 정보 */}
          <div className="space-y-3 pt-5 border-t border-[#2E2723] text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#A8988B]">수업 방식 · 시간</span>
              <strong className="text-[#F7F3EB] text-right">
                {meta.format} · {meta.duration}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#A8988B]">수업 일정</span>
              <strong className="text-[#C7A97A] text-right">{meta.schedule}</strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#A8988B]">다시보기 안내</span>
              <span className="text-[#D4C8B8] text-right">{meta.replayPolicy}</span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#2E2723]">
              <span className="text-[#A8988B]">참가비</span>
              <div className="text-right">
                <span className="text-xs text-[#8F7D6E] line-through block">
                  {price.regular}
                </span>
                <strong className="text-2xl font-extrabold text-[#F7F3EB]">
                  {price.current}
                  <span className="text-base font-bold">{price.unit}</span>
                </strong>
              </div>
            </div>
          </div>

          {/* 신청 CTA (기존 미오픈/오픈 상태 유지) */}
          <div className="space-y-3">
            {isOpen && applicationUrl ? (
              <a
                href={applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 rounded-2xl bg-[#C7A97A] hover:bg-[#E6D5B8] text-[#1A1410] font-extrabold text-base md:text-lg flex items-center justify-center gap-2 transition-colors"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-5 h-5" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="클래스 일정 확정 후 신청이 오픈됩니다."
                className="w-full py-4 px-6 rounded-2xl bg-[#C7A97A]/45 text-[#1A1410] font-extrabold text-base md:text-lg cursor-not-allowed flex items-center justify-center gap-2"
              >
                <span>{ctaLabel} (일정 확정 후 오픈)</span>
              </button>
            )}
            <p className="text-[11px] text-center text-[#A8988B] break-keep">
              {price.note} · 정식 접수 오픈 시 안내 채널을 통해 가장 먼저 공지됩니다.
            </p>
          </div>
        </div>

        <div className="text-center mt-8">
          <Link
            href="/oneday"
            className="text-xs sm:text-sm text-[#A8988B] hover:text-[#C7A97A] underline underline-offset-4 transition-colors"
          >
            ← 다른 원데이 클래스도 함께 둘러보기
          </Link>
        </div>
      </div>
    </section>
  );
}
