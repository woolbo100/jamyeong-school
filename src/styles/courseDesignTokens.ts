/**
 * 자명스쿨 교육과정 카테고리별 공통 디자인 시스템 테마 토큰
 * 
 * 정규과정, 자격과정, 원데이 클래스 각각의 고유 특성을 분리 관리하면서
 * 타이포그래피, 너비(1280px), 라벨, 배지 규격의 일관성을 유지합니다.
 */

export const JAMYEONG_DESIGN_TOKENS = {
  layout: {
    maxWidth: "1280px",
    containerClass: "w-full max-w-[1280px] mx-auto px-5 md:px-8",
    sectionSpacing: "py-12 md:py-24",
    sectionSpacingSm: "py-10 md:py-16",
  },
  typography: {
    heroTitle: "text-3xl md:text-5xl font-extrabold tracking-tight leading-tight",
    sectionTitle: "text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight leading-tight",
    highlightTitle: "text-xl sm:text-2xl md:text-3xl font-semibold leading-relaxed",
    midTitle: "text-xl md:text-2xl font-semibold leading-snug",
    cardTitle: "text-lg md:text-xl font-semibold leading-snug",
    body: "text-base md:text-lg leading-relaxed",
    cardBody: "text-base leading-relaxed",
    engLabel: "text-xs font-bold tracking-[0.25em] uppercase text-[#C6A66B]",
    badge: "text-xs px-3 py-1 rounded-full font-semibold border",
    caption: "text-xs sm:text-sm leading-relaxed",
  },
  colors: {
    gold: "#C6A66B",
    goldChampagne: "#D6C6A8",
    goldLight: "#E6C99B",
    goldDark: "#8E6D38",
    bgDark: "#090909",
    bgSurface: "#14161A",
    textIvory: "#FAF7F2",
    textMuted: "#BFBFBF",
  },
  card: {
    padding: "p-6 sm:p-7 md:p-8",
    gap: "gap-4 md:gap-6",
    rounded: "rounded-3xl",
  },
} as const;

/**
 * 카테고리별 테마 스타일 설정
 */
export const CATEGORY_THEMES = {
  // 1. 5원소 정규과정 (Earth, Fire, Water, Air, Abundance)
  regular: {
    name: "정규 교육과정",
    bgMode: "dark",
    cardBg: "bg-white/[0.03] border-white/10 hover:border-[#C6A66B]/30",
    badgeStyle: "bg-[#C6A66B]/15 text-[#C6A66B] border-[#C6A66B]/30",
    accentColor: "#C6A66B",
  },
  // 2. KDMCA 등록 민간자격과정 (감성출판, AI 감성아트, 캔바 콘텐츠, AI 브랜딩 마스터)
  certificate: {
    name: "자격증 교육과정",
    bgMode: "dark",
    cardBg: "bg-[#141210] border-white/5 hover:border-[#B89B6A]/30",
    badgeStyle: "bg-[#B89B6A]/15 text-[#E6C99B] border-[#B89B6A]/30",
    accentColor: "#B89B6A",
  },
  // 3. 원데이 클래스 (15종 전체)
  oneday: {
    name: "원데이 클래스",
    bgMode: "hybrid", // 히어로 상단 라이트베이지 + 본문 딥다크
    cardBg: "bg-[#14100E] border-[#2A211B] hover:border-[#C6A66B]/40",
    badgeStyle: "bg-[#C6A66B]/15 text-[#8E6D38] border-[#C6A66B]/30",
    accentColor: "#C6A66B",
  },
} as const;
