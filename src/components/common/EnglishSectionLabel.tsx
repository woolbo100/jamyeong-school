import React from "react";

export interface EnglishSectionLabelProps {
  label: string;
  className?: string;
  centered?: boolean;
}

/**
 * 자명스쿨 교육과정 공통 영문 상단 라벨
 * - 폰트 크기: 12px (text-xs)
 * - 컬러: 샴페인 골드 (#C6A66B / #D6C6A8 / #B89B6A)
 * - 트래킹: tracking-[0.25em] 또는 tracking-widest 대문자
 * - 아래 한글 제목과의 간격 통일 (mb-3 또는 mb-4)
 */
export default function EnglishSectionLabel({
  label,
  className = "",
  centered = false,
}: EnglishSectionLabelProps) {
  return (
    <span
      className={`inline-block text-xs font-bold tracking-[0.25em] uppercase text-[#C6A66B] mb-3 ${
        centered ? "text-center mx-auto" : ""
      } ${className}`}
    >
      {label}
    </span>
  );
}
