"use client";

import React, { useState } from "react";
import { Sparkles, ArrowRight, CheckCircle2, PlayCircle } from "lucide-react";
import type { AidramaSkillDemoData } from "@/data/aidramaClassData";

export interface SkillDemoProps {
  engLabel: string;
  title: string;
  subtitle: string;
  data: AidramaSkillDemoData;
  showPlaceholder?: boolean;
}

/**
 * 자명스쿨 전용 제작 스킬 시연 컴포넌트 (DEMO UI)
 * - INPUT -> PROCESS -> OUTPUT -> RESULT 흐름을 실제 프로그램 작동 화면과 유사하게 시각화
 * - 실제 AI API를 호출하지 않으며 DEMO 표시를 명확히 표기
 * - 추후 Remotion으로 제작한 10~15초 시연 영상(demoVideoUrl) 삽입 지원
 */
export default function SkillDemo({
  engLabel,
  title,
  subtitle,
  data,
  showPlaceholder = true,
}: SkillDemoProps) {
  const [selectedOutputId, setSelectedOutputId] = useState<string>(
    data.outputs[0]?.id ?? ""
  );
  const activeOutput =
    data.outputs.find((o) => o.id === selectedOutputId) ?? data.outputs[0];

  const hasDemoVideo = Boolean(
    data.demoVideoUrl && data.demoVideoUrl.trim().length > 0
  );

  return (
    <section className="w-full bg-[#161311] bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,169,122,0.12)_0%,rgba(36,33,31,0.85)_55%,#161311_100%)] text-[#FAF7F2] py-16 md:py-24 border-b border-[#2E2723]">
      <div className="site-container">
        {/* 상단 헤더 */}
        <div className="max-w-2xl mb-12 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
              {engLabel}
            </span>
            {data.isDemo && (
              <span className="px-2.5 py-0.5 rounded bg-[#24211F] border border-[#5C493B] text-[11px] font-bold text-[#E6D5B8]">
                DEMO · 시연 예시 화면
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7F3EB] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#BFB2A3] leading-relaxed break-keep">
            {subtitle}
          </p>
        </div>

        {/* 스튜디오 워크스페이스 UI */}
        <div className="rounded-3xl bg-[#191512] border border-[#382F28] overflow-hidden shadow-2xl">
          {/* 상단 윈도우 바 */}
          <div className="px-5 py-3.5 bg-[#201B18] border-b border-[#342B24] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5C493B]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#8E6D38]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#C7A97A]" />
              <span className="ml-2 text-xs font-semibold text-[#D4C8B8]">
                Jamyeong Short-Drama Creative Skill
              </span>
            </div>
            <span className="text-[11px] text-[#C7A97A] font-medium">
              DEMO PREVIEW (예시 데이터)
            </span>
          </div>

          <div className="p-5 sm:p-8 space-y-8">
            {/* 1. INPUT & 2. PROCESS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* INPUT */}
              <div className="lg:col-span-5 rounded-2xl bg-[#120F0D] border border-[#322922] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-wider text-[#C7A97A] uppercase">
                    01 · INPUT — 이야기 소재 입력
                  </span>
                  <Sparkles className="w-4 h-4 text-[#C7A97A]" />
                </div>

                <div className="p-4 rounded-xl bg-[#1D1815] border border-[#3E332B] space-y-2">
                  <span className="text-[11px] text-[#A8988B] block">입력 예시</span>
                  <p className="text-sm sm:text-base font-bold text-[#F7F3EB] leading-snug break-keep">
                    “{data.input.premise}”
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-lg bg-[#1D1815] border border-[#322922]">
                    <span className="text-[10px] text-[#A8988B] block">장르</span>
                    <strong className="text-xs text-[#E6D5B8]">{data.input.genre}</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#1D1815] border border-[#322922]">
                    <span className="text-[10px] text-[#A8988B] block">목표 길이</span>
                    <strong className="text-xs text-[#E6D5B8]">{data.input.duration}</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#1D1815] border border-[#322922]">
                    <span className="text-[10px] text-[#A8988B] block">영상 비율</span>
                    <strong className="text-xs text-[#E6D5B8]">{data.input.ratio}</strong>
                  </div>
                </div>
              </div>

              {/* PROCESS */}
              <div className="lg:col-span-7 rounded-2xl bg-[#120F0D] border border-[#322922] p-5 space-y-4">
                <span className="text-xs font-extrabold tracking-wider text-[#C7A97A] uppercase block">
                  02 · PROCESS — 스토리 및 연출 설계
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.processSteps.map((step, idx) => (
                    <div
                      key={step.title}
                      className="p-3.5 rounded-xl bg-[#1D1815] border border-[#322922] space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-[#C7A97A]">
                          0{idx + 1}
                        </span>
                        <strong className="text-xs sm:text-sm font-bold text-[#F7F3EB]">
                          {step.title}
                        </strong>
                      </div>
                      <p className="text-xs text-[#BFB2A3] leading-relaxed break-keep">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. OUTPUT — 제작 자료 생성 (클릭 전환 인터랙티브) */}
            <div className="rounded-2xl bg-[#120F0D] border border-[#322922] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-extrabold tracking-wider text-[#C7A97A] uppercase">
                  03 · OUTPUT — 제작 자료 생성 (항목을 눌러 예시 확인)
                </span>
                <span className="text-[11px] text-[#A8988B]">
                  * 실제 스킬 출력 형식은 수업 제공 버전에 맞춰 안내됩니다.
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {data.outputs.map((out) => {
                  const isActive = out.id === activeOutput?.id;
                  return (
                    <button
                      key={out.id}
                      type="button"
                      onClick={() => setSelectedOutputId(out.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none border ${
                        isActive
                          ? "bg-[#C7A97A] text-[#1A1410] border-[#C7A97A]"
                          : "bg-[#1D1815] text-[#D4C8B8] border-[#382F28] hover:border-[#C7A97A]/50"
                      }`}
                    >
                      {out.label}
                    </button>
                  );
                })}
              </div>

              {activeOutput && (
                <div className="p-4 sm:p-5 rounded-xl bg-[#1A1512] border border-[#3E332B] space-y-2 font-mono">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#E6D5B8]">
                    <CheckCircle2 className="w-4 h-4 text-[#C7A97A] shrink-0" />
                    <span>{activeOutput.sampleTitle}</span>
                  </div>
                  <div className="space-y-1 text-xs sm:text-sm text-[#D4C8B8] leading-relaxed">
                    {activeOutput.sampleLines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4. RESULT & 추후 Remotion 시연 영상 슬롯 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-2 border-t border-[#2E2723]">
              <div className="lg:col-span-7 space-y-2">
                <span className="text-xs font-extrabold tracking-wider text-[#C7A97A] uppercase block">
                  04 · RESULT — 작품 제작
                </span>
                <p className="text-base sm:text-lg font-bold text-[#F7F3EB] break-keep">
                  {data.resultNote}
                </p>
                <p className="text-xs text-[#A8988B] break-keep">
                  프롬프트를 매번 처음부터 고민하지 않고, 이야기와 연출에 집중해 결과물을 만들어갈 수 있습니다.
                </p>
              </div>

              {(hasDemoVideo || showPlaceholder) && (
                <div className="lg:col-span-5">
                  {hasDemoVideo ? (
                    <video
                      src={data.demoVideoUrl}
                      controls
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full rounded-xl aspect-video bg-black border border-[#3E332B]"
                    />
                  ) : (
                    <div className="rounded-xl bg-[#1D1815] border border-dashed border-[#4D3E33] p-4 flex items-center gap-3">
                      <PlayCircle className="w-8 h-8 text-[#C7A97A] shrink-0" />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-[#E6D5B8] block">
                          스킬 작동 시연 영상 슬롯 (10~15초)
                        </span>
                        <span className="text-[11px] text-[#A8988B] block">
                          추후 Remotion 시연 영상(MP4) 삽입 예정
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#8E6D38] ml-auto shrink-0 hidden sm:block" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
