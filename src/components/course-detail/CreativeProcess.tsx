import React from "react";
import { FileText, UserCheck, LayoutGrid, Video, Film } from "lucide-react";
import Reveal from "@/components/Reveal";
import type { AidramaProcessStep } from "@/data/aidramaClassData";

export interface CreativeProcessProps {
  engLabel: string;
  title: string;
  subtitle: string;
  steps: AidramaProcessStep[];
}

function ProcessVisualMockup({ step }: { step: AidramaProcessStep }) {
  if (step.mediaUrl && step.mediaUrl.trim().length > 0) {
    if (step.mediaKind === "video") {
      return (
        <video
          src={step.mediaUrl}
          controls
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover rounded-xl"
        />
      );
    }
    return (
      <img
        src={step.mediaUrl}
        alt={step.visualLabel}
        className="w-full h-full object-cover rounded-xl"
      />
    );
  }

  switch (step.visualType) {
    case "script":
      return (
        <div className="w-full h-full p-4 rounded-xl bg-[#1A1614] border border-[#382F28] flex flex-col justify-between text-left">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A] border-b border-[#2D2520] pb-2">
            <span className="inline-flex items-center gap-1 font-bold">
              <FileText className="w-3.5 h-3.5" />
              SCRIPT_DRAFT_V1
            </span>
            <span>60s / 6 CUTS</span>
          </div>
          <div className="space-y-1.5 my-2 text-[11px] text-[#D4C8B8]">
            <p className="font-semibold text-[#E6D5B8]">[로그라인] 5년 만의 재회, 시선의 역전</p>
            <p className="text-[#A8988B] line-clamp-2">
              S#1. 빗방울이 맺힌 창가, 차분히 고개를 드는 주인공…
            </p>
          </div>
          <div className="text-[10px] text-[#8F7D6E] pt-1 border-t border-[#2D2520]">
            대표 비주얼: {step.visualLabel}
          </div>
        </div>
      );
    case "character":
      return (
        <div className="w-full h-full p-4 rounded-xl bg-[#1A1614] border border-[#382F28] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A] pb-2 border-b border-[#2D2520]">
            <span className="inline-flex items-center gap-1 font-bold">
              <UserCheck className="w-3.5 h-3.5" />
              CHARACTER SHEET
            </span>
            <span>CONSISTENCY LOCK</span>
          </div>
          <div className="grid grid-cols-3 gap-2 my-2">
            {["정면", "측면", "표정"].map((angle) => (
              <div
                key={angle}
                className="aspect-[3/4] rounded-lg bg-[#24211F] border border-[#3E332B] flex items-center justify-center text-[10px] text-[#C7A97A]"
              >
                {angle}
              </div>
            ))}
          </div>
          <div className="text-[10px] text-[#8F7D6E] pt-1 border-t border-[#2D2520]">
            대표 비주얼: {step.visualLabel}
          </div>
        </div>
      );
    case "storyboard":
      return (
        <div className="w-full h-full p-4 rounded-xl bg-[#1A1614] border border-[#382F28] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A] pb-2 border-b border-[#2D2520]">
            <span className="inline-flex items-center gap-1 font-bold">
              <LayoutGrid className="w-3.5 h-3.5" />
              STORYBOARD 6-CUT
            </span>
            <span>CU · OTS · LOW</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 my-2">
            {["01 후킹", "02 시선", "03 갈등", "04 대립", "05 반전", "06 엔딩"].map((cut) => (
              <div
                key={cut}
                className="aspect-video rounded bg-[#24211F] border border-[#3E332B] flex items-center justify-center text-[10px] text-[#D4C8B8]"
              >
                {cut}
              </div>
            ))}
          </div>
          <div className="text-[10px] text-[#8F7D6E] pt-1 border-t border-[#2D2520]">
            대표 비주얼: {step.visualLabel}
          </div>
        </div>
      );
    case "video":
      return (
        <div className="w-full h-full p-4 rounded-xl bg-[#1A1614] border border-[#382F28] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A] pb-2 border-b border-[#2D2520]">
            <span className="inline-flex items-center gap-1 font-bold">
              <Video className="w-3.5 h-3.5" />
              MOTION CLIP
            </span>
            <span>CAMERA PUSH-IN</span>
          </div>
          <div className="my-2 rounded-lg bg-[#24211F] border border-[#3E332B] py-5 px-3 text-center space-y-1">
            <span className="text-xs font-bold text-[#E6D5B8] block">
              이미지 → 모션 클립 변환
            </span>
            <span className="text-[10px] text-[#A8988B] block">
              추후 실제 영상 클립 · GIF 교체 영역
            </span>
          </div>
          <div className="text-[10px] text-[#8F7D6E] pt-1 border-t border-[#2D2520]">
            대표 비주얼: {step.visualLabel}
          </div>
        </div>
      );
    case "final":
    default:
      return (
        <div className="w-full h-full p-4 rounded-xl bg-[#1A1614] border border-[#382F28] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A] pb-2 border-b border-[#2D2520]">
            <span className="inline-flex items-center gap-1 font-bold">
              <Film className="w-3.5 h-3.5" />
              FINAL_SHORT_DRAMA.MP4
            </span>
            <span>9:16 MASTER</span>
          </div>
          <div className="my-2 space-y-1.5">
            <div className="h-2.5 rounded bg-[#C7A97A]/25 border border-[#C7A97A]/40 w-full" />
            <div className="h-2 rounded bg-[#382F28] w-5/6" />
            <div className="h-2 rounded bg-[#382F28] w-4/6" />
          </div>
          <div className="text-[10px] text-[#8F7D6E] pt-1 border-t border-[#2D2520]">
            대표 비주얼: {step.visualLabel}
          </div>
        </div>
      );
  }
}

/**
 * 제작 과정 시각화 섹션 (STEP 01 ~ STEP 05)
 * - 실제 작업 결과물 중심의 시각적 구성
 */
export default function CreativeProcess({
  engLabel,
  title,
  subtitle,
  steps,
}: CreativeProcessProps) {
  return (
    <section className="w-full bg-[#0D0B0A] text-[#F7F3EB] py-16 md:py-24 border-b border-[#26201B]">
      <div className="site-container">
        <div className="max-w-2xl mb-12 md:mb-14 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7F3EB] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#BFB2A3] leading-relaxed break-keep">
            {subtitle}
          </p>
        </div>

        <div className="space-y-5">
          {steps.map((step, index) => (
            <Reveal key={step.step} delayMs={index * 60}>
              <div className="p-5 sm:p-7 rounded-2xl bg-[#161311] border border-[#2E2723] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* 좌측: 단계 설명 및 결과 키워드 */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-md bg-[#C7A97A]/15 border border-[#C7A97A]/35 text-xs font-extrabold tracking-wider text-[#E6D5B8]">
                      {step.step}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-bold text-[#F7F3EB]">
                      {step.title}
                    </h3>
                  </div>

                  <p className="text-sm text-[#BFB2A3] leading-relaxed break-keep">
                    {step.caption}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {step.items.map((item) => (
                      <span
                        key={item}
                        className="text-xs px-3 py-1 rounded-full bg-[#24211F] border border-[#38302A] text-[#E6D5B8]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 우측: 단계별 결과물 비주얼 슬롯 */}
                <div className="lg:col-span-5 min-h-[168px]">
                  <ProcessVisualMockup step={step} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
