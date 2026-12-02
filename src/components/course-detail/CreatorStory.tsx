import React from "react";
import { Check } from "lucide-react";

export interface CreatorStoryProps {
  engLabel: string;
  headline: string;
  storyParagraphs: string[];
  signature: string;
  credentials: string[];
  quote: string;
  artworkUrl?: string;
}

/**
 * 강사 소개 및 자명스쿨 브랜드 스토리 섹션
 * - 얼굴 공개를 전제로 하지 않고 브랜드 아트워크와 창작 철학 중심으로 구성
 * - 기존 경력 및 자격 정보 유지
 */
export default function CreatorStory({
  engLabel,
  headline,
  storyParagraphs,
  signature,
  credentials,
  quote,
  artworkUrl,
}: CreatorStoryProps) {
  const hasArtwork = Boolean(artworkUrl && artworkUrl.trim().length > 0);

  return (
    <section className="w-full bg-[#161311] bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,169,122,0.12)_0%,rgba(36,33,31,0.85)_55%,#161311_100%)] text-[#FAF7F2] py-16 md:py-24 border-b border-[#2E2723]">
      <div className="site-container">
        <div className="rounded-3xl bg-[#1F1A17] border border-[#382F28] p-6 sm:p-10 md:p-12 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* 브랜드 아트워크 / 창작 환경 이미지 (얼굴 비노출 가능) */}
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#14110F] border border-[#3E332B]">
                {hasArtwork ? (
                  <img
                    src={artworkUrl}
                    alt="자명스쿨 창작 브랜드 아트워크"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center text-xs text-[#C7A97A]">
                    자명스쿨 브랜드 아트워크 슬롯
                  </div>
                )}
              </div>
            </div>

            {/* 브랜드 스토리 & 강사 경력 */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
                  {engLabel}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F7F3EB] leading-snug break-keep">
                  {headline}
                </h2>
              </div>

              <div className="space-y-3 text-sm sm:text-base text-[#D4C8B8] leading-relaxed break-keep">
                {storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
                <p className="font-bold text-[#E6D5B8] pt-1">{signature}</p>
              </div>

              <ul className="space-y-2.5 pt-4 border-t border-[#322922]">
                {credentials.map((cred, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#BFB2A3]"
                  >
                    <Check className="w-4 h-4 text-[#C7A97A] shrink-0 mt-0.5" />
                    <span className="break-keep">{cred}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 강사 메시지 */}
          <div className="p-6 sm:p-7 rounded-2xl bg-[#14110F] border border-[#322922]">
            <p className="text-sm sm:text-base text-[#E6D5B8] leading-relaxed break-keep">
              “{quote}”
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
