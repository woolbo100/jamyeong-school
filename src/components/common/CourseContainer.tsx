import React from "react";

export interface CourseContainerProps {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}

/**
 * 자명스쿨 교육과정 공통 1280px 메인 컨테이너
 * - PC: max-w-[1280px] 중앙 정렬
 * - 패딩: 모바일 20px (px-5), 태블릿/PC 32px (md:px-8)
 * - 불필요한 중첩 없이 주요 섹션의 좌우 시작/끝점을 1280px로 통일합니다.
 */
export default function CourseContainer({
  children,
  className = "",
  as: Component = "div",
}: CourseContainerProps) {
  return (
    <Component className={`w-full max-w-[1280px] mx-auto px-5 md:px-8 ${className}`}>
      {children}
    </Component>
  );
}
