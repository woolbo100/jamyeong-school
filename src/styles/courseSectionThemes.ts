/**
 * 자명스쿨 상세페이지 공식 배경 스타일 시스템 (V2.1)
 *
 * 신규 컬러 창작을 금지하고, 기존 자명스쿨 브랜드의 공식 배경 3종(+ 예외적 골드 배너)만 재사용합니다.
 * 1. BLACK — 기존 메인페이지 순수 블랙 (#000000) [참조: src/components/Hero.tsx, CosmicBackground.tsx]
 * 2. SIGNATURE BROWN — 기존 숏드라마 히어로 브라운 그라데이션 (#161311 + radial-gradient) [참조: CinematicHero.tsx]
 * 3. HANJI BEIGE — 기존 한지 베이지 (#F9F6F0 + #E8DFD3) [참조: 기존 원데이 상세페이지, hanji-background.webp]
 * 4. SIGNATURE GOLD — 예외적 핵심 강조 배너용 (페이지당 최대 1곳 이하, 생략 가능)
 */

export const OFFICIAL_BRAND_BACKGROUNDS = {
  // 1. 메인페이지 공식 블랙
  blackHex: "#000000",
  // 2. 숏드라마 히어로 공식 깊은 고동색 다크 브라운 그라데이션 (오버레이 적용된 실제 렌더링 기준)
  brownBaseHex: "#161311",
  brownGradientCss:
    "radial-gradient(ellipse at 78% 35%, rgba(199,169,122,0.06) 0%, #16120E 55%, #0C0A09 100%)",
  // 3. 한지 베이지 공식 색상 및 질감 경로
  hanjiBeigeHex: "#F9F6F0",
  hanjiTextureUrl: "/jamyeong-philosophy/hanji-background.webp",
  // 4. 시그니처 골드
  signatureGoldHex: "#C6A66B",
} as const;

export type CourseThemeKey =
  | "officialBlack"
  | "officialBrown"
  | "officialHanjiBeige"
  | "officialGoldBanner";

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

export const COURSE_SECTION_THEMES: Record<CourseThemeKey, CourseSectionTheme> = {
  officialBlack: {
    key: "officialBlack",
    name: "BLACK — 메인페이지 공식 블랙",
    sectionClass: "bg-[#000000] text-[#FAF7F2] border-b border-white/10",
    cardClass: "bg-[#111111] border border-white/10",
    cardHighlightClass: "bg-[#111111] border border-[#C6A66B]/50",
    titleClass: "text-[#FAF7F2]",
    bodyClass: "text-[#EDE6DC]",
    mutedClass: "text-[#A8988B]",
    labelClass: "text-[#C6A66B]",
    badgeClass: "bg-[#161311] border border-[#C6A66B]/35 text-[#C6A66B]",
    dividerClass: "border-white/10",
  },
  officialBrown: {
    key: "officialBrown",
    name: "SIGNATURE DARK BROWN GRADIENT — 숏드라마 히어로 다크 브라운 그라데이션",
    sectionClass:
      "bg-[#161311] bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,169,122,0.06)_0%,#16120E_55%,#0C0A09_100%)] text-[#FAF7F2] border-b border-[#2E2723]",
    cardClass: "bg-[#1B1613] border border-[#362B24]",
    cardHighlightClass: "bg-[#1B1613] border border-[#C6A66B]/50",
    titleClass: "text-[#FAF7F2]",
    bodyClass: "text-[#EDE6DC]",
    mutedClass: "text-[#A8988B]",
    labelClass: "text-[#C6A66B]",
    badgeClass: "bg-[#221A14] border border-[#C6A66B]/40 text-[#D6C6A8]",
    dividerClass: "border-[#2E2723]",
  },
  officialHanjiBeige: {
    key: "officialHanjiBeige",
    name: "HANJI BEIGE — 기존 한지 베이지",
    sectionClass: "bg-[#F9F6F0] text-[#2E2723] border-b border-[#E8DFD3]",
    cardClass: "bg-white border border-[#E8DFD3]",
    cardHighlightClass: "bg-[#FAF2E6] border border-[#C6A66B]",
    titleClass: "text-[#2E2723]",
    bodyClass: "text-[#4A3F35]",
    mutedClass: "text-[#7C6656]",
    labelClass: "text-[#8E6D38]",
    badgeClass: "bg-[#FAF2E6] border border-[#E8DFD3] text-[#8E6D38]",
    dividerClass: "border-[#E8DFD3]",
  },
  officialGoldBanner: {
    key: "officialGoldBanner",
    name: "SIGNATURE GOLD — 예외적 짧은 강조 배너",
    sectionClass:
      "bg-gradient-to-br from-[#D6C6A8] via-[#C6A66B] to-[#9E7C47] text-[#1A1410] border-b border-[#8E6D38]/40",
    cardClass: "bg-[#F9F6F0] border border-[#8E6D38]/30 text-[#2E2723]",
    cardHighlightClass: "bg-[#000000] border border-[#2E2723] text-[#FAF7F2]",
    titleClass: "text-[#1A1410]",
    bodyClass: "text-[#2E2723]",
    mutedClass: "text-[#4A3F35]",
    labelClass: "text-[#2E2723]",
    badgeClass: "bg-[#000000] border border-[#000000] text-[#D6C6A8]",
    dividerClass: "border-[#2E2723]/20",
  },
};
