import React from "react";
import type {
  AidramaStudentReview,
  AidramaStudentWork,
} from "@/data/aidramaClassData";

export interface TestimonialSectionProps {
  engLabel: string;
  title: string;
  subtitle: string;
  works: AidramaStudentWork[];
  reviews: AidramaStudentReview[];
  hideWhenEmpty?: boolean;
}

/**
 * 수강생 작품 및 후기 영역
 * - 실제 작품/후기가 등록되기 전에는 hideWhenEmpty=true일 때 섹션 전체를 깔끔하게 숨김
 * - 임의의 가상 후기나 빈 카드를 게시하지 않음
 */
export default function TestimonialSection({
  engLabel,
  title,
  subtitle,
  works,
  reviews,
  hideWhenEmpty = true,
}: TestimonialSectionProps) {
  const isEmpty = works.length === 0 && reviews.length === 0;
  if (isEmpty && hideWhenEmpty) {
    return null;
  }

  return (
    <section className="w-full bg-[#0D0B0A] text-[#F7F3EB] py-16 md:py-24 border-b border-[#26201B]">
      <div className="site-container">
        <div className="max-w-2xl mb-12 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#C7A97A]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#F7F3EB] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#BFB2A3] break-keep">
            {subtitle}
          </p>
        </div>

        {works.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {works.map((work) => (
              <article
                key={work.id}
                className="rounded-2xl bg-[#191512] border border-[#322922] p-4 space-y-3"
              >
                <div className="aspect-[9/16] rounded-xl overflow-hidden bg-[#120F0D] border border-[#2E2723] flex items-center justify-center">
                  {work.mediaUrl ? (
                    <video
                      src={work.mediaUrl}
                      poster={work.thumbnailUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : work.thumbnailUrl ? (
                    <img
                      src={work.thumbnailUrl}
                      alt={work.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[#C7A97A]">{work.title}</span>
                  )}
                </div>
                <div>
                  <strong className="text-sm text-[#F7F3EB] block">
                    {work.title}
                  </strong>
                  <span className="text-xs text-[#A8988B]">
                    {work.author}
                    {work.genre ? ` · ${work.genre}` : ""}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="p-6 rounded-2xl bg-[#191512] border border-[#322922] space-y-3"
              >
                <p className="text-sm sm:text-base text-[#F7F3EB] leading-relaxed break-keep">
                  “{review.text}”
                </p>
                {review.beforeAfterNote && (
                  <p className="text-xs text-[#C7A97A]">
                    수강 전후 변화: {review.beforeAfterNote}
                  </p>
                )}
                <div className="pt-2 border-t border-[#2E2723] flex items-center justify-between text-xs text-[#A8988B]">
                  <strong className="text-[#E6D5B8]">{review.name}</strong>
                  <span>{review.role}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
