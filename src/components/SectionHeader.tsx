import React from "react";

export interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left" | "responsive-left";
  variant?: "dark" | "gold";
  headingId?: string;
  className?: string;
}

/**
 * 자명스쿨 메인 페이지 공통 섹션 헤더 컴포넌트
 * - 영문 라벨(11~12px, 자간 0.2em) + 한글 메인 제목(26~36px) + 선택적 설명(15~18px)
 * - dark: 블랙 배경용 (골드 라벨 / 따뜻한 아이보리 제목 / 크림베이지 설명)
 * - gold: 골드 배너용 (어두운 브라운·블랙 텍스트로 가독성 유지)
 */
export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  variant = "dark",
  headingId,
  className = "",
}: SectionHeaderProps) {
  const alignClass =
    align === "left"
      ? "text-left items-start"
      : align === "responsive-left"
      ? "text-center md:text-left items-center md:items-start"
      : "text-center items-center mx-auto";

  const eyebrowColor =
    variant === "gold" ? "text-[#2A1F10]/85" : "text-[#B89B6A]";

  const titleColor = variant === "gold" ? "text-[#0B0B10]" : "text-[#FAF7F2]";

  const descriptionColor =
    variant === "gold" ? "text-[#0B0B10]/90" : "text-[#D8C9AD]";

  return (
    <header
      className={`flex flex-col max-w-2xl ${alignClass} ${className}`}
    >
      <span
        className={`block text-[11px] md:text-xs font-medium tracking-[0.2em] uppercase ${eyebrowColor}`}
      >
        {eyebrow}
      </span>

      <h2
        id={headingId}
        className={`mt-3 md:mt-4 text-[26px] sm:text-[28px] md:text-4xl font-bold tracking-tight leading-[1.28] break-keep ${titleColor}`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-4 text-[15px] sm:text-base md:text-lg leading-relaxed whitespace-pre-line break-keep ${descriptionColor}`}
        >
          {description}
        </p>
      )}
    </header>
  );
}
