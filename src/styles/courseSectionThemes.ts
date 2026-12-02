/**
 * 자명스쿨 전체 상세페이지 공통 컬러 팔레트 및 섹션 테마 시스템 (V1.1)
 *
 * - 원데이 클래스 및 자격 과정, 향후 VOD·전자책 상세페이지에서 공통 활용
 * - 권장 비중: 블랙·차콜 ~50% / 브라운 ~30% / 베이지·아이보리 ~17% / 골드 최대 1곳 ~3%
 * - 전역 CSS나 상세페이지 외 영역(메인, 로그인, 마이페이지, 결제)에 영향을 주지 않음
 */

export const COURSE_COLOR_PALETTE = {
  premiumBlack: "#101010",
  warmCharcoal: "#24211E",
  deepBrown: "#35251C",
  signatureBrown: "#6B5040",
  champagneGold: "#C7A97A",
  sandGold: "#E6D5B8",
  warmBeige: "#E5D7C5",
  creamIvory: "#F5F0E7",
  antiqueGold: "#92734B",
} as const;

export type CourseThemeKey =
  | "premiumBlack"
  | "warmCharcoal"
  | "signatureBrown"
  | "goldAccent"
  | "warmBeige"
  | "creamIvory";

export interface CourseSectionTheme {
  key: CourseThemeKey;
  name: string;
  sectionClass: string;
  cardClass: string;
  cardHighlightClass: string;
  titleClass: string;
  bodyClass: string;
  mutedClass: string;
  labelClass: string;
  badgeClass: string;
  dividerClass: string;
}

/**
 * 6가지 공통 섹션 테마 (V1.1)
 * - premium-black: 메인 히어로, 대표 작품/영상, 실습 결과물, 마키 갤러리, 최종 CTA
 * - warm-charcoal: 결과물 전시, 포트폴리오, 제작 과정, UI/프로그램 시연
 * - signature-brown: 핵심 솔루션, 상품 차별화, 전용 스킬, 제공 자료, 교육 가치
 * - gold-accent: 페이지당 가장 중요한 핵심 강조 영역 1곳 (짧은 배너/선언문)
 * - warm-beige: 강사 소개, 브랜드 스토리, 추천 수강 대상, 신뢰 및 후기
 * - cream-ivory: 고객 고민, 비교 분석, 상세 설명, 커리큘럼, FAQ
 */
export const COURSE_SECTION_THEMES: Record<CourseThemeKey, CourseSectionTheme> = {
  premiumBlack: {
    key: "premiumBlack",
    name: "BLACK — 프리미엄 블랙",
    sectionClass: "bg-[#101010] text-[#F5F0E7] border-b border-[#262320]",
    cardClass: "bg-[#1B1917] border border-[#2F2B27]",
    cardHighlightClass: "bg-[#1B1917] border border-[#C7A97A]/50",
    titleClass: "text-[#F5F0E7]",
    bodyClass: "text-[#D9D0C5]",
    mutedClass: "text-[#A89E92]",
    labelClass: "text-[#C7A97A]",
    badgeClass: "bg-[#1B1917] border border-[#C7A97A]/35 text-[#C7A97A]",
    dividerClass: "border-[#2A2622]",
  },
  warmCharcoal: {
    key: "warmCharcoal",
    name: "CHARCOAL — 웜 차콜",
    sectionClass: "bg-[#24211E] text-[#F5F0E7] border-b border-[#36312C]",
    cardClass: "bg-[#1A1715] border border-[#3B352F]",
    cardHighlightClass: "bg-[#1A1715] border border-[#C7A97A]/50",
    titleClass: "text-[#F5F0E7]",
    bodyClass: "text-[#DFD6CB]",
    mutedClass: "text-[#B5AAA0]",
    labelClass: "text-[#C7A97A]",
    badgeClass: "bg-[#1A1715] border border-[#6B5040]/60 text-[#E6D5B8]",
    dividerClass: "border-[#36312C]",
  },
  signatureBrown: {
    key: "signatureBrown",
    name: "BROWN — 시그니처 브라운",
    sectionClass:
      "bg-gradient-to-b from-[#101010] via-[#261B14] to-[#35251C] text-[#F5F0E7] border-b border-[#4A3528]",
    cardClass: "bg-[#241912] border border-[#6B5040]/55",
    cardHighlightClass: "bg-[#241912] border border-[#E6D5B8]/50",
    titleClass: "text-[#F5F0E7]",
    bodyClass: "text-[#E5D7C5]",
    mutedClass: "text-[#C7B8A8]",
    labelClass: "text-[#E6D5B8]",
    badgeClass: "bg-[#241912] border border-[#6B5040] text-[#E6D5B8]",
    dividerClass: "border-[#4A3528]",
  },
  goldAccent: {
    key: "goldAccent",
    name: "GOLD — 골드 포인트",
    sectionClass: "bg-[#C7A97A] text-[#101010] border-b border-[#92734B]",
    cardClass: "bg-[#F5F0E7] border border-[#35251C]/20 text-[#101010]",
    cardHighlightClass: "bg-[#101010] border border-[#35251C] text-[#F5F0E7]",
    titleClass: "text-[#101010]",
    bodyClass: "text-[#24211E]",
    mutedClass: "text-[#35251C]",
    labelClass: "text-[#35251C]",
    badgeClass: "bg-[#101010] border border-[#101010] text-[#E6D5B8]",
    dividerClass: "border-[#35251C]/20",
  },
  warmBeige: {
    key: "warmBeige",
    name: "BEIGE — 웜 베이지",
    sectionClass: "bg-[#E5D7C5] text-[#24211E] border-b border-[#D2C1AB]",
    cardClass: "bg-[#F5F0E7] border border-[#CFC0AC]",
    cardHighlightClass: "bg-[#F5F0E7] border border-[#6B5040]/60",
    titleClass: "text-[#101010]",
    bodyClass: "text-[#35251C]",
    mutedClass: "text-[#6B5040]",
    labelClass: "text-[#6B5040]",
    badgeClass: "bg-[#F5F0E7] border border-[#92734B]/40 text-[#35251C]",
    dividerClass: "border-[#D2C1AB]",
  },
  creamIvory: {
    key: "creamIvory",
    name: "IVORY — 크림 아이보리",
    sectionClass: "bg-[#F5F0E7] text-[#24211E] border-b border-[#E5D7C5]",
    cardClass: "bg-white border border-[#E2D6C5]",
    cardHighlightClass: "bg-[#FAF7F2] border border-[#92734B]",
    titleClass: "text-[#101010]",
    bodyClass: "text-[#35251C]",
    mutedClass: "text-[#6B5040]",
    labelClass: "text-[#92734B]",
    badgeClass: "bg-[#EFE7DA] border border-[#92734B]/40 text-[#6B5040]",
    dividerClass: "border-[#E5D7C5]",
  },
};
