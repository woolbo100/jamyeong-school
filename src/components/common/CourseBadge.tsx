import React from "react";

export interface CourseBadgeProps {
  children: React.ReactNode;
  variant?: "gold" | "subtle" | "dark" | "outline";
  className?: string;
}

/**
 * 자명스쿨 교육과정 공통 배지 컴포넌트
 * - 폰트 크기: 12px (text-xs)
 * - 패딩: px-3 py-1 또는 px-3.5 py-1.5
 * - 라운드: rounded-full
 * - 테두리 및 샴페인 골드 정체성 유지
 */
export default function CourseBadge({
  children,
  variant = "gold",
  className = "",
}: CourseBadgeProps) {
  const variantStyles = {
    gold: "bg-[#C6A66B]/15 text-[#C6A66B] border-[#C6A66B]/30",
    subtle: "bg-white/[0.04] text-[#EDE6DC] border-white/10",
    dark: "bg-[#1A1410] text-[#D6C6A8] border-[#C6A66B]/20",
    outline: "bg-transparent text-[#C6A66B] border-[#C6A66B]/40",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-300 ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
