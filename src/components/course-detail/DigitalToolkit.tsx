import React from "react";
import { BookOpen, Laptop, Clapperboard, MessageSquareText } from "lucide-react";
import type { AidramaToolkitItem } from "@/data/aidramaClassData";

export interface DigitalToolkitProps {
  engLabel: string;
  title: string;
  subtitle: string;
  items: AidramaToolkitItem[];
  bundleImageUrl?: string;
  showPlaceholder?: boolean;
}

function ToolkitMockupPreview({ item }: { item: AidramaToolkitItem }) {
  if (item.imageUrl && item.imageUrl.trim().length > 0) {
    return (
      <img
        src={item.imageUrl}
        alt={item.title}
        className="w-full h-36 object-cover rounded-xl border border-[#382F28]"
      />
    );
  }

  switch (item.mockupType) {
    case "skill":
      return (
        <div className="rounded-xl bg-[#120F0D] border border-[#382F28] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A]">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Laptop className="w-3.5 h-3.5" />
              TABLET · SKILL SYSTEM
            </span>
            <span>ORIGINAL FILE</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#1D1815] border border-[#322922] text-[11px] text-[#E6D5B8]">
            소재 입력 → 대본·장면 프롬프트 초안 생성
          </div>
        </div>
      );
    case "script":
      return (
        <div className="rounded-xl bg-[#120F0D] border border-[#382F28] p-4 flex items-center gap-3.5">
          <div className="w-14 h-20 rounded-md bg-gradient-to-b from-[#2E2620] to-[#1D1713] border border-[#C7A97A]/40 p-2 flex flex-col justify-between shrink-0">
            <span className="text-[8px] tracking-widest text-[#C7A97A] uppercase">
              TEMPLATE
            </span>
            <span className="text-[10px] font-bold text-[#F7F3EB] leading-tight">
              3대 대본
            </span>
          </div>
          <div className="space-y-1 text-xs text-[#D4C8B8]">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C7A97A]">
              <BookOpen className="w-3.5 h-3.5" />
              워크북 · 대본 템플릿
            </span>
            <p className="text-[11px] text-[#A8988B] leading-relaxed">
              회귀·반전·감동 3종 서사 골격 문서
            </p>
          </div>
        </div>
      );
    case "storyboard":
      return (
        <div className="rounded-xl bg-[#120F0D] border border-[#382F28] p-4 space-y-2">
          <div className="flex items-center justify-between text-[10px] text-[#C7A97A]">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Clapperboard className="w-3.5 h-3.5" />
              STORYBOARD & CAMERA
            </span>
            <span>TIMECODE</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {["CU 3s", "OTS 12s", "LOW 25s"].map((tag) => (
              <div
                key={tag}
                className="py-2 rounded bg-[#1D1815] border border-[#322922] text-center text-[10px] text-[#E6D5B8]"
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      );
    case "community":
    default:
      return (
        <div className="rounded-xl bg-[#120F0D] border border-[#382F28] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#24211F] border border-[#463A31] flex items-center justify-center text-[#C7A97A] shrink-0">
            <MessageSquareText className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-[#E6D5B8] block">
              수강생 질의응답 오픈채팅방
            </span>
            <span className="text-[11px] text-[#A8988B] block">
              수업 이후 창작 과정에서 생기는 질문 소통
            </span>
          </div>
        </div>
      );
  }
}

/**
 * 프리미엄 크리에이터 제작 키트 섹션
 * - 단순 아이콘 나열이 아닌 디지털 상품 패키지 목업 UI 구성
 * - 실제 판매 이력이 없는 자료에 임의의 정가나 과장 금액을 표기하지 않음
 */
export default function DigitalToolkit({
  engLabel,
  title,
  subtitle,
  items,
  bundleImageUrl,
  showPlaceholder = true,
}: DigitalToolkitProps) {
  const hasBundleImage = Boolean(
    bundleImageUrl && bundleImageUrl.trim().length > 0
  );

  return (
    <section className="w-full bg-[#161311] bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,169,122,0.12)_0%,rgba(36,33,31,0.85)_55%,#161311_100%)] text-[#FAF7F2] py-16 md:py-24 border-b border-[#2E2723]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-7 space-y-3">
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

          {/* 전체 패키지 대표 이미지 슬롯 */}
          {(hasBundleImage || showPlaceholder) && (
            <div className="lg:col-span-5">
              {hasBundleImage ? (
                <img
                  src={bundleImageUrl}
                  alt="크리에이터 제작 키트 전체 구성품"
                  className="w-full rounded-2xl border border-[#382F28] object-cover aspect-video"
                />
              ) : (
                <div className="rounded-2xl bg-[#191512] border border-dashed border-[#463A31] p-5 text-center space-y-1.5">
                  <span className="text-xs font-bold text-[#C7A97A] block">
                    CREATOR&apos;S TOOLKIT PACKAGE
                  </span>
                  <p className="text-xs text-[#A8988B] break-keep">
                    전체 구성품 패키지 대표 목업 이미지 슬롯 (추후 교체 가능)
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 구성품 4종 패키지 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-6 sm:p-7 rounded-2xl bg-[#191512] border border-[#322922] flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#C7A97A] tracking-wider">
                    KIT {item.number}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#24211F] border border-[#463A31] text-[11px] font-semibold text-[#E6D5B8]">
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#F7F3EB] leading-snug break-keep">
                  {item.title}
                </h3>
                <p className="text-sm text-[#BFB2A3] leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>

              <ToolkitMockupPreview item={item} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
