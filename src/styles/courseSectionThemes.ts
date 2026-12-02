/**
 * 자명스쿨 상세페이지 전용 공통 컬러 팔레트 및 섹션 테마 시스템 (V1.0)
 *
 * - 원데이 클래스, 자격 과정, 향후 VOD 및 전자책 상세페이지에서 재사용 가능
 * - 전역 CSS(globals.css)나 메인/로그인/마이페이지 등 다른 영역에 영향을 주지 않고
 *   상세페이지 섹션 단위로만 선택 적용할 수 있도록 분리 설계되었습니다.
 */

export const COURSE_COLOR_PALETTE = {
  premiumBlack: "#111110",
  warmCharcoal: "#201E1C",
  deepBrown: "#38291F",
  warmBrown: "#5C493B",
  matteGold: "#C7A97A",
  softGold: "#E6D5B8",
  warmBeige: "#E5D7C0",
  creamIvory: "#F7F3EB",
  // 밝은 배경(아이보리/베이지)에서 대비율을 확보하는 다크 골드
  readableDarkGold: "#7A5B2B",
} as const;

export type CourseThemeKey =
  | "premiumBlack"
  | "signatureBrown"
  | "editorialIvory"
  | "warmBeige"
  | "goldAccent";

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
 * 5가지 재사용 가능한 공통 섹션 테마
 * - Theme A: Premium Black (히어로, 대표 결과물, 작품 갤러리, 핵심 기술, 최종 CTA)
 * - Theme B: Signature Brown (브랜드 솔루션, 핵심 차별화, 특별 혜택, 제공 자료)
 * - Theme C: Editorial Ivory (고객 고민, 비교 분석, 커리큘럼, 상세 설명, FAQ)
 * - Theme D: Warm Beige (강사 소개, 브랜드 스토리, 추천 수강 대상, 후기, 신뢰 영역)
 * - Theme E: Gold Accent (핵심 메시지, 특별 혜택 강조, 섹션 간 전환 배너)
 */
export const COURSE_SECTION_THEMES: Record<CourseThemeKey, CourseSectionTheme> = {
  premiumBlack: {
    key: "premiumBlack",
    name: "Theme A — Premium Black",
    sectionClass: "bg-[#111110] text-[#F7F3EB] border-b border-[#2A2622]",
    cardClass: "bg-[#201E1C] border border-[#342F2A]",
    cardHighlightClass: "bg-[#201E1C] border border-[#C7A97A]/50",
    titleClass: "text-[#F7F3EB]",
    bodyClass: "text-[#D4CBBF]",
    mutedClass: "text-[#A89E92]",
    labelClass: "text-[#C7A97A]",
    badgeClass: "bg-[#201E1C] border border-[#C7A97A]/35 text-[#C7A97A]",
    dividerClass: "border-[#2D2925]",
  },
  signatureBrown: {
    key: "signatureBrown",
    name: "Theme B — Signature Brown",
    sectionClass: "bg-[#38291F] text-[#F7F3EB] border-b border-[#4D392C]",
    cardClass: "bg-[#2B1F17] border border-[#5C493B]/65",
    cardHighlightClass: "bg-[#2B1F17] border border-[#E6D5B8]/55",
    titleClass: "text-[#F7F3EB]",
    bodyClass: "text-[#E8DFD2]",
    mutedClass: "text-[#CBBBA9]",
    labelClass: "text-[#E6D5B8]",
    badgeClass: "bg-[#2B1F17] border border-[#E6D5B8]/40 text-[#E6D5B8]",
    dividerClass: "border-[#4E3A2D]",
  },
  editorialIvory: {
    key: "editorialIvory",
    name: "Theme C — Editorial Ivory",
    sectionClass: "bg-[#F7F3EB] text-[#201E1C] border-b border-[#E5D7C0]",
    cardClass: "bg-white border border-[#E2D6C3]",
    cardHighlightClass: "bg-[#FDFBF7] border border-[#C7A97A]",
    titleClass: "text-[#111110]",
    bodyClass: "text-[#38291F]",
    mutedClass: "text-[#5C493B]",
    labelClass: "text-[#7A5B2B]",
    badgeClass: "bg-[#EFE7D8] border border-[#C7A97A]/50 text-[#6D5024]",
    dividerClass: "border-[#E5D7C0]",
  },
  warmBeige: {
    key: "warmBeige",
    name: "Theme D — Warm Beige",
    sectionClass: "bg-[#E5D7C0] text-[#38291F] border-b border-[#D2C1A5]",
    cardClass: "bg-[#F7F3EB] border border-[#CFC0A7]",
    cardHighlightClass: "bg-[#F7F3EB] border border-[#5C493B]/60",
    titleClass: "text-[#201E1C]",
    bodyClass: "text-[#38291F]",
    mutedClass: "text-[#5C493B]",
    labelClass: "text-[#5C493B]",
    badgeClass: "bg-[#F7F3EB] border border-[#5C493B]/35 text-[#38291F]",
    dividerClass: "border-[#CFC0A7]",
  },
  goldAccent: {
    key: "goldAccent",
    name: "Theme E — Gold Accent",
    sectionClass: "bg-[#C7A97A] text-[#111110] border-b border-[#B39464]",
    cardClass: "bg-[#F7F3EB] border border-[#38291F]/20 text-[#111110]",
    cardHighlightClass: "bg-[#111110] border border-[#38291F] text-[#F7F3EB]",
    titleClass: "text-[#111110]",
    bodyClass: "text-[#201E1C]",
    mutedClass: "text-[#38291F]",
    labelClass: "text-[#38291F]",
    badgeClass: "bg-[#111110] border border-[#111110] text-[#E6D5B8]",
    dividerClass: "border-[#38291F]/20",
  },
};

/**
 * 상품 유형별 테마 배분 가이드 (원데이 / 자격과정 / VOD·전자책)
 */
export const COURSE_PRODUCT_THEME_GUIDES = {
  oneday: {
    label: "원데이 클래스",
    primary: "premiumBlack",
    secondary: ["signatureBrown", "editorialIvory", "warmBeige", "goldAccent"],
    note: "블랙을 기본으로 브라운, 골드, 아이보리를 교차해 결과물과 실습 가치를 강조",
  },
  certificate: {
    label: "자격 과정",
    primary: "editorialIvory",
    secondary: ["signatureBrown", "warmBeige", "premiumBlack"],
    note: "아이보리와 딥 브라운 비중을 높여 전문성, 교육 체계, 신뢰감 강조",
  },
  vodEbook: {
    label: "VOD 및 전자책",
    primary: "premiumBlack",
    secondary: ["editorialIvory", "warmBeige", "signatureBrown"],
    note: "상품 특성에 맞춰 다크·라이트 테마 비중 유연하게 조절",
  },
} as const;
