import type { MarqueeMediaItem } from "@/components/course-detail/CinematicMarquee";
import type { ViewerToCreatorItem } from "@/components/course-detail/ViewerToCreatorSection";
import type { StorytellingElementItem } from "@/components/course-detail/StorytellingElementsSection";

export interface AidramaGenreWork {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  keywords: string[];
  posterUrl?: string;
  videoUrl?: string;
  isConceptExample: boolean;
  aspectRatio: "2/3";
  description: string;
}

export interface AidramaProblemItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface AidramaFeaturedCharacter {
  name: string;
  role: string;
  trait: string;
}

export interface AidramaFeaturedStill {
  id: string;
  sceneLabel: string;
  caption: string;
  imageUrl?: string;
}

export interface AidramaFeaturedProject {
  isConfirmed: boolean;
  title: string;
  genre: string;
  runtime: string;
  format: string;
  synopsis: string;
  posterUrl?: string;
  trailerUrl?: string;
  characters: AidramaFeaturedCharacter[];
  stills: AidramaFeaturedStill[];
}

export interface AidramaProcessStep {
  step: string;
  title: string;
  items: string[];
  visualLabel: string;
  visualType: "script" | "character" | "storyboard" | "video" | "final";
  mediaUrl?: string;
  mediaKind?: "image" | "video";
  caption: string;
}

export interface AidramaBeforeAfterItem {
  id: string;
  number: string;
  category: string;
  beforeTitle: string;
  beforeDesc: string;
  afterTitle: string;
  afterDesc: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
}

export interface AidramaSkillDemoData {
  isDemo: boolean;
  demoVideoUrl?: string;
  input: {
    premise: string;
    genre: string;
    duration: string;
    ratio: string;
  };
  processSteps: {
    title: string;
    detail: string;
  }[];
  outputs: {
    id: string;
    label: string;
    sampleTitle: string;
    sampleLines: string[];
  }[];
  resultNote: string;
}

export interface AidramaCurriculumStep {
  step: string;
  title: string;
  learn: string;
  practice: string;
  outcome: string;
}

export interface AidramaToolkitItem {
  id: string;
  number: string;
  badge: string;
  title: string;
  description: string;
  mockupType: "skill" | "script" | "storyboard" | "prompt" | "community";
  imageUrl?: string;
}

export interface AidramaUseCaseItem {
  id: string;
  target: string;
  title: string;
  description: string;
  exampleTag: string;
}

export interface AidramaStudentWork {
  id: string;
  title: string;
  author: string;
  genre?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
}

export interface AidramaStudentReview {
  id: string;
  name: string;
  role: string;
  text: string;
  beforeAfterNote?: string;
}

export interface AidramaFaqItem {
  id: string;
  question: string;
  answer: string;
  needsConfirmation?: boolean;
}

// 실제 판매 페이지 공개 시 미등록 플레이스홀더 영역을 숨기려면 false로 변경하세요.
export const SHOW_DRAFT_PLACEHOLDERS = true;

// 프리미엄 크리에이터 제작 키트 전체 패키지 대표 이미지 경로 (예: "/images/aidrama/toolkit-bundle.webp")
export const AIDRAMA_TOOLKIT_BUNDLE_IMAGE = "";

export const AIDRAMA_CLASS_CONFIG = {
  brandLabel: "JAMYEONG SCHOOL · AI CREATIVE CLASS",
  category: "AI CREATIVE 〉 영상 스토리텔링",
  badge: "자명스쿨 원데이 실전 마스터",
  heroTitleLine1: "당신의 상상이",
  heroTitleLine2: "한 편의 드라마가 되는 순간",
  heroSubTitle: "AI 숏드라마 제작 실전 원데이",
  heroLead: "배우도, 촬영 장비도, 얼굴 출연도 필요 없습니다.",
  heroDescription:
    "이야기 기획부터 캐릭터, 장면 연출, 영상 제작까지. 당신의 머릿속에만 있던 이야기를 한 편의 작품으로 만들어보세요.",
  ctaLabel: "나의 첫 드라마 시작하기",
  heroPosterUrl: "", // 추후 /images/aidrama/hero-poster.webp 등록
  heroVideoUrl: "", // 추후 /images/aidrama/hero-trailer.mp4 등록
  coreHighlights: [
    { label: "제작 목표", value: "60초 숏드라마 1편" },
    { label: "수업 시간", value: "3~4시간 실시간 실습" },
    { label: "수강 난이도", value: "초보자 도전 가능" },
    { label: "제공 자료", value: "전용 제작 스킬 · 템플릿" },
  ],
  meta: {
    format: "Zoom 실시간 라이브",
    duration: "3~4시간",
    difficulty: "누구나 (입문)",
    schedule: "[일정 확정 필요]",
    replayPolicy: "[다시보기 제공 여부 확정 필요]",
  },
  price: {
    badge: "원데이 런칭 특가",
    regular: "정규 VOD 200,000원 상당",
    current: "29,000",
    unit: "원",
    note: "* 전용 제작 스킬 원본·템플릿 제공 및 1편 완성 목표 실습",
  },
  status: "scheduled" as "open" | "scheduled",
  applicationUrl: null as string | null,
  tags: ["AI영상", "숏드라마", "스토리텔링", "캐릭터고정", "1Day실습"],
};

// ─────────────────────────────────────────────────────────────
// [V1.2 추가 영역 A] 시청자에서 창작자로 (FROM VIEWER TO CREATOR)
// ─────────────────────────────────────────────────────────────
export const AIDRAMA_VIEWER_TO_CREATOR: ViewerToCreatorItem[] = [
  {
    id: "vtc-1",
    label: "내가 원하는 주인공",
    imageUrl: "", // 예: "/images/aidrama/vtc-protagonist.webp"
  },
  {
    id: "vtc-2",
    label: "내가 원하는 이야기",
    imageUrl: "", // 예: "/images/aidrama/vtc-story.webp"
  },
  {
    id: "vtc-3",
    label: "내가 원하는 세계관",
    imageUrl: "", // 예: "/images/aidrama/vtc-world.webp"
  },
  {
    id: "vtc-4",
    label: "내가 원하는 결말",
    imageUrl: "", // 예: "/images/aidrama/vtc-ending.webp"
  },
];

// ─────────────────────────────────────────────────────────────
// [V1.2 추가 영역 B] 드라마를 완성하는 네 가지 요소 (THE ART OF STORYTELLING)
// ─────────────────────────────────────────────────────────────
export const AIDRAMA_STORYTELLING_ELEMENTS: StorytellingElementItem[] = [
  {
    number: "01",
    engTitle: "STORY",
    korTitle: "몰입하게 만드는 서사",
    keywords: ["후킹", "갈등", "반전", "결말"],
    imageUrl: "", // 예: "/images/aidrama/element-story.webp"
  },
  {
    number: "02",
    engTitle: "CHARACTER",
    korTitle: "살아 있는 등장인물",
    keywords: ["인물 성격", "관계성", "캐릭터 일관성", "의상과 표정"],
    imageUrl: "", // 예: "/images/aidrama/element-character.webp"
  },
  {
    number: "03",
    engTitle: "DIRECTING",
    korTitle: "감정을 전달하는 연출",
    keywords: ["카메라 구도", "인물의 시선", "감정 표현", "카메라 무빙"],
    imageUrl: "", // 예: "/images/aidrama/element-directing.webp"
  },
  {
    number: "04",
    engTitle: "SOUND & EDITING",
    korTitle: "몰입을 완성하는 편집",
    keywords: ["대사", "배경음악", "효과음", "장면 연결"],
    imageUrl: "", // 예: "/images/aidrama/element-sound.webp"
  },
];

// ─────────────────────────────────────────────────────────────
// [시네마틱 무빙 갤러리 데이터 슬롯]
// 실제 작품 이미지/영상이 등록(src 또는 videoSrc 입력)되기 전에는
// 운영 환경(production)에서 자동으로 숨겨지며, 개발 환경(development)에서만 임시 프리뷰가 표시됩니다.
// ─────────────────────────────────────────────────────────────

// 영역 A. 상단 시네마틱 쇼케이스 (세로형 3:4 또는 9:16, 7장 기본 구성)
export const AIDRAMA_TOP_SHOWCASE_ITEMS: MarqueeMediaItem[] = [
  {
    id: "showcase-01",
    src: "", // 예: "/images/aidrama/showcase-01.webp"
    alt: "AI 숏드라마 로맨스 빗속 재회 장면",
    objectPosition: "center top",
    previewLabel: "01 · 빗속의 재회 (로맨스)",
    previewTone: "amber",
  },
  {
    id: "showcase-02",
    src: "",
    alt: "AI 숏드라마 사이다 반전극 로비 장면",
    objectPosition: "center top",
    previewLabel: "02 · 시선의 역전 (반전극)",
    previewTone: "charcoal",
  },
  {
    id: "showcase-03",
    src: "",
    alt: "AI 숏드라마 감성 가족 식탁 장면",
    objectPosition: "center center",
    previewLabel: "03 · 따뜻한 저녁 (감성 드라마)",
    previewTone: "sepia",
  },
  {
    id: "showcase-04",
    src: "",
    alt: "AI 숏드라마 브랜드 필름 공방 장면",
    objectPosition: "center center",
    previewLabel: "04 · 장인의 시간 (브랜드 필름)",
    previewTone: "bronze",
  },
  {
    id: "showcase-05",
    src: "",
    alt: "AI 숏드라마 클로즈업 감정 연기 장면",
    objectPosition: "center top",
    previewLabel: "05 · 고백의 순간 (클로즈업)",
    previewTone: "plum",
  },
  {
    id: "showcase-06",
    src: "",
    alt: "AI 숏드라마 네온 없는 도시 야경 인물 장면",
    objectPosition: "center top",
    previewLabel: "06 · 밤의 고백 (도시 서사)",
    previewTone: "slate",
  },
  {
    id: "showcase-07",
    src: "",
    alt: "AI 숏드라마 엔딩 여운 뒷모습 장면",
    objectPosition: "center center",
    previewLabel: "07 · 새로운 시작 (엔딩)",
    previewTone: "amber",
  },
];

// 영역 B. 중앙 더블 시네마틱 갤러리 — 상단 줄 (가로형 16:9, 6장)
export const AIDRAMA_STORYTELLING_ROW1_ITEMS: MarqueeMediaItem[] = [
  {
    id: "story-r1-01",
    src: "", // 예: "/images/aidrama/story-r1-01.webp"
    alt: "인물의 감정이 담긴 클로즈업 장면",
    objectPosition: "center top",
    previewLabel: "SCENE 01 · 첫 3초의 시선",
    previewTone: "plum",
  },
  {
    id: "story-r1-02",
    src: "",
    alt: "오버숄더 구도의 대화 장면",
    objectPosition: "center top",
    previewLabel: "SCENE 02 · 대립의 오버숄더",
    previewTone: "charcoal",
  },
  {
    id: "story-r1-03",
    src: "",
    alt: "노을빛이 들어오는 창가 공간 장면",
    objectPosition: "center center",
    previewLabel: "SCENE 03 · 오후 다섯 시의 빛",
    previewTone: "amber",
  },
  {
    id: "story-r1-04",
    src: "",
    alt: "인물의 결심이 드러나는 로우앵글 장면",
    objectPosition: "center top",
    previewLabel: "SCENE 04 · 흔들리지 않는 태도",
    previewTone: "slate",
  },
  {
    id: "story-r1-05",
    src: "",
    alt: "손끝의 디테일을 담은 인서트 장면",
    objectPosition: "center center",
    previewLabel: "SCENE 05 · 놓여진 편지 (인서트)",
    previewTone: "sepia",
  },
  {
    id: "story-r1-06",
    src: "",
    alt: "반전이 시작되는 조명 전환 장면",
    objectPosition: "center top",
    previewLabel: "SCENE 06 · 분위기의 반전",
    previewTone: "bronze",
  },
];

// 영역 B. 중앙 더블 시네마틱 갤러리 — 하단 줄 (가로형 16:9, 6장)
export const AIDRAMA_STORYTELLING_ROW2_ITEMS: MarqueeMediaItem[] = [
  {
    id: "story-r2-01",
    src: "", // 예: "/images/aidrama/story-r2-01.webp"
    alt: "비가 내리는 거리 풀샷 장면",
    objectPosition: "center center",
    previewLabel: "FRAME 01 · 빗속의 거리",
    previewTone: "slate",
  },
  {
    id: "story-r2-02",
    src: "",
    alt: "마주 앉은 두 인물의 투샷 장면",
    objectPosition: "center top",
    previewLabel: "FRAME 02 · 마주 앉은 침묵",
    previewTone: "plum",
  },
  {
    id: "story-r2-03",
    src: "",
    alt: "따뜻한 실내 공방 브랜드 장면",
    objectPosition: "center center",
    previewLabel: "FRAME 03 · 공간의 온도",
    previewTone: "bronze",
  },
  {
    id: "story-r2-04",
    src: "",
    alt: "미소가 번지는 화해의 순간 장면",
    objectPosition: "center top",
    previewLabel: "FRAME 04 · 풀리는 오해",
    previewTone: "amber",
  },
  {
    id: "story-r2-05",
    src: "",
    alt: "걸어 나가는 실루엣 장면",
    objectPosition: "center center",
    previewLabel: "FRAME 05 · 당당한 발걸음",
    previewTone: "charcoal",
  },
  {
    id: "story-r2-06",
    src: "",
    alt: "여운이 남는 엔딩 와이드 샷",
    objectPosition: "center center",
    previewLabel: "FRAME 06 · 마지막 여운",
    previewTone: "sepia",
  },
];

export const AIDRAMA_GENRE_GALLERY: AidramaGenreWork[] = [
  {
    id: "genre-romance",
    number: "01",
    title: "설렘을 만드는 로맨스",
    subtitle: "연애, 재회, 로맨스 판타지, 첫사랑",
    keywords: ["연애", "재회", "로맨스 판타지", "첫사랑"],
    posterUrl: "", // /images/aidrama/genre-romance.webp
    videoUrl: "",
    isConceptExample: true,
    aspectRatio: "2/3",
    description: "눈빛과 대사 한 줄로 시청자의 심장을 뛰게 만드는 감성 로맨스 서사",
  },
  {
    id: "genre-revenge",
    number: "02",
    title: "통쾌한 사이다 반전극",
    subtitle: "복수, 회귀, 신분 역전, 반전 스토리",
    keywords: ["복수", "회귀", "신분 역전", "반전 스토리"],
    posterUrl: "", // /images/aidrama/genre-revenge.webp
    videoUrl: "",
    isConceptExample: true,
    aspectRatio: "2/3",
    description: "첫 3초 갈등 유발부터 통쾌한 역전 엔딩까지 몰입도 높은 숏폼 드라마",
  },
  {
    id: "genre-emotional",
    number: "03",
    title: "마음을 울리는 감성 드라마",
    subtitle: "가족, 인생, 치유, 성장, 자기 발견",
    keywords: ["가족", "인생", "치유", "성장", "자기 발견"],
    posterUrl: "", // /images/aidrama/genre-emotional.webp
    videoUrl: "",
    isConceptExample: true,
    aspectRatio: "2/3",
    description: "일상 속 따뜻한 위로와 깊은 여운을 남기는 인간 중심 스토리",
  },
  {
    id: "genre-brand",
    number: "04",
    title: "상품이 이야기가 되는 브랜드 필름",
    subtitle: "상품 홍보, 브랜드 철학, 서비스 스토리텔링",
    keywords: ["상품 홍보", "브랜드 철학", "서비스 스토리텔링"],
    posterUrl: "", // /images/aidrama/genre-brand.webp
    videoUrl: "",
    isConceptExample: true,
    aspectRatio: "2/3",
    description: "광고가 아닌 이야기로 고객의 마음을 여는 브랜드 숏필름",
  },
];

export const AIDRAMA_PROBLEMS: AidramaProblemItem[] = [
  {
    id: "prob-1",
    number: "01",
    title: "이야기를 대본으로 옮기는 막막함",
    description:
      "좋은 스토리 아이디어는 머릿속에 있는데, 60초 분량의 대본과 장면으로 어떻게 쪼개야 할지 막막합니다.",
  },
  {
    id: "prob-2",
    number: "02",
    title: "장면마다 달라지는 캐릭터",
    description:
      "컷이 바뀔 때마다 주인공의 얼굴과 의상, 분위기가 달라져 한 편의 드라마처럼 이어지지 않습니다.",
  },
  {
    id: "prob-3",
    number: "03",
    title: "이미지는 되지만 어려운 영상 연출",
    description:
      "예쁜 이미지 한 장은 만들 수 있지만, 인물이 자연스럽게 움직이고 감정이 흐르는 영상 연출은 어렵습니다.",
  },
  {
    id: "prob-4",
    number: "04",
    title: "카메라 구도와 움직임 지시의 벽",
    description:
      "클로즈업, 오버숄더, 카메라 무빙을 프롬프트로 어떻게 지시해야 원하는 컷이 나오는지 감이 잡히지 않습니다.",
  },
  {
    id: "prob-5",
    number: "05",
    title: "끝없이 소모되는 프롬프트 시간",
    description:
      "프롬프트를 매번 처음부터 영어로 고민하고 수정하느라 정작 이야기 자체에 집중할 시간이 부족합니다.",
  },
  {
    id: "prob-6",
    number: "06",
    title: "파편화된 AI 도구들의 연결",
    description:
      "글, 이미지, 영상, 음성 도구를 각각 사용하지만 하나의 완성된 작품 흐름으로 매끄럽게 연결하기 어렵습니다.",
  },
];

export const AIDRAMA_FEATURED_PROJECT: AidramaFeaturedProject = {
  isConfirmed: false,
  title: "[대표 실습 작품 제목 확정 예정]",
  genre: "로맨스 · 사이다 반전극 (예시 포맷)",
  runtime: "60초 (9:16 세로형)",
  format: "AI 숏드라마 6장면 구성",
  synopsis:
    "실제 수업에서 강사와 함께 기획부터 대본, 캐릭터 고정, 장면 연출, 음성·편집까지 전 과정을 따라 만들 대표 실습 작품 시놉시스가 등록될 영역입니다. (작품 확정 후 실제 줄거리로 교체)",
  posterUrl: "", // /images/aidrama/featured-film-poster.webp
  trailerUrl: "",
  characters: [
    {
      name: "주인공 A (확정 예정)",
      role: "주연",
      trait: "감정 변화와 반전의 중심이 되는 핵심 인물",
    },
    {
      name: "대립 인물 B (확정 예정)",
      role: "갈등 유발",
      trait: "초반 3초 긴장감을 만들고 서사를 이끄는 인물",
    },
  ],
  stills: [
    {
      id: "still-1",
      sceneLabel: "SCENE 01 · 오프닝 후킹",
      caption: "시청자의 시선을 3초 안에 붙잡는 클로즈업 도입 장면",
      imageUrl: "",
    },
    {
      id: "still-2",
      sceneLabel: "SCENE 02 · 갈등 고조",
      caption: "인물 간 감정선이 부딪히는 오버숄더 대립 장면",
      imageUrl: "",
    },
    {
      id: "still-3",
      sceneLabel: "SCENE 03 · 반전 클라이맥스",
      caption: "분위기가 전환되며 카타르시스를 주는 핵심 반전 컷",
      imageUrl: "",
    },
    {
      id: "still-4",
      sceneLabel: "SCENE 04 · 엔딩 여운",
      caption: "여운과 다음 이야기를 기대하게 만드는 마무리 프레임",
      imageUrl: "",
    },
  ],
};

export const AIDRAMA_PROCESS_STEPS: AidramaProcessStep[] = [
  {
    step: "STEP 01",
    title: "이야기의 탄생",
    items: ["소재 발굴", "로그라인", "시놉시스", "1분 숏드라마 대본"],
    visualLabel: "실제 대본 및 스토리 기획서",
    visualType: "script",
    caption: "막연한 한 줄 아이디어를 60초 기승전결 대본으로 구조화합니다.",
  },
  {
    step: "STEP 02",
    title: "캐릭터와 세계관 설계",
    items: ["등장인물 설정", "캐릭터 일관성", "의상과 표정", "배경과 공간 설정"],
    visualLabel: "캐릭터 시트 및 배경 이미지",
    visualType: "character",
    mediaUrl: "", // /images/aidrama/character-sheet.webp
    mediaKind: "image",
    caption: "장면이 바뀌어도 흔들리지 않는 인물 기준 시트와 공간 톤을 잡습니다.",
  },
  {
    step: "STEP 03",
    title: "감독처럼 장면 연출",
    items: ["스토리보드", "카메라 구도", "표정과 감정", "후킹·갈등·반전 장면"],
    visualLabel: "장면별 스토리보드 및 시네마틱 스틸컷",
    visualType: "storyboard",
    mediaUrl: "", // /images/aidrama/storyboard.webp
    mediaKind: "image",
    caption: "감정의 높낮이에 맞춰 앵글과 컷의 리듬을 감독처럼 설계합니다.",
  },
  {
    step: "STEP 04",
    title: "살아 움직이는 이야기",
    items: ["이미지 기반 영상 생성", "캐릭터 움직임", "카메라 무빙", "장면별 영상 프롬프트"],
    visualLabel: "실제 영상 클립 또는 모션 프리뷰",
    visualType: "video",
    caption: "정적인 스틸컷에 시선, 호흡, 카메라 무빙을 불어넣어 생동감을 만듭니다.",
  },
  {
    step: "STEP 05",
    title: "나의 첫 번째 작품",
    items: ["대사 및 음성", "배경음악", "효과음", "영상 편집 및 완성"],
    visualLabel: "최종 숏드라마 영상 (MP4)",
    visualType: "final",
    caption: "대사, 사운드, 자막을 하나로 엮어 완성된 첫 숏드라마를 손에 쥡니다.",
  },
];

export const AIDRAMA_BEFORE_AFTER: AidramaBeforeAfterItem[] = [
  {
    id: "ba-consistency",
    number: "01",
    category: "캐릭터 일관성",
    beforeTitle: "장면마다 달라지는 얼굴과 의상",
    beforeDesc:
      "매 컷 새로 생성한 듯 인물의 이목구비, 헤어, 옷차림이 달라져 시청자의 몰입이 깨집니다.",
    afterTitle: "일관된 캐릭터 설정을 적용한 장면",
    afterDesc:
      "캐릭터 기준 시트와 고정 프롬프트 규칙으로 첫 컷부터 마지막 컷까지 동일 인물로 이어집니다.",
    beforeImageUrl: "",
    afterImageUrl: "",
  },
  {
    id: "ba-camera",
    number: "02",
    category: "카메라 구도",
    beforeTitle: "단조로운 정면 구도",
    beforeDesc:
      "모든 장면이 증명사진처럼 정면 풀샷으로만 나열되어 감정의 깊이나 긴장감이 전달되지 않습니다.",
    afterTitle: "클로즈업, 오버숄더, 로우앵글 등 감정 연출",
    afterDesc:
      "대립 장면의 오버숄더, 감정을 파고드는 클로즈업 등 영화적 앵글 변화로 몰입감을 높입니다.",
    beforeImageUrl: "", // /images/aidrama/directing-before.webp
    afterImageUrl: "", // /images/aidrama/directing-after.webp
  },
  {
    id: "ba-story",
    number: "03",
    category: "스토리텔링",
    beforeTitle: "단순한 이미지와 영상의 나열",
    beforeDesc:
      "예쁜 장면은 있지만 앞뒤 맥락이 헐거워 시청자가 몇 초 만에 이탈합니다.",
    afterTitle: "후킹·갈등·반전이 연결되는 드라마 구조",
    afterDesc:
      "3초 후킹부터 갈등 고조, 반전 엔딩까지 한 편의 짧은 드라마 리듬으로 완성됩니다.",
    beforeImageUrl: "",
    afterImageUrl: "",
  },
];

export const AIDRAMA_SKILL_DEMO: AidramaSkillDemoData = {
  isDemo: true,
  demoVideoUrl: "", // 추후 Remotion 제작 /images/aidrama/skill-demo.mp4 연결
  input: {
    premise: "나를 무시하던 전 남자친구와 5년 후 다시 만났다.",
    genre: "로맨스 · 사이다 반전극",
    duration: "60초",
    ratio: "9:16 세로형",
  },
  processSteps: [
    {
      title: "이야기 구조 분석",
      detail: "3초 후킹 · 25초 갈등 · 45초 반전 · 60초 여운 타임라인 설계",
    },
    {
      title: "캐릭터 설정",
      detail: "주인공 & 대립 인물의 외형·의상·표정 고정 기준 생성",
    },
    {
      title: "장면 분할",
      detail: "60초 기준 6개 핵심 컷으로 스토리보드 분할",
    },
    {
      title: "감정과 카메라 연출 설계",
      detail: "컷별 앵글(클로즈업/오버숄더) 및 무빙 지시어 매핑",
    },
  ],
  outputs: [
    {
      id: "out-script",
      label: "숏드라마 대본",
      sampleTitle: "[DEMO] 60초 대본 초안 (일부 예시)",
      sampleLines: [
        "S#1 (00~05s) 고급 레스토랑 입구. 주인공이 차분히 시선을 돌린다.",
        "대사: \"오랜만이네. 아직도 그때처럼 사람 겉모습만 보고 판단해?\"",
      ],
    },
    {
      id: "out-character",
      label: "캐릭터 이미지 프롬프트",
      sampleTitle: "[DEMO] 인물 고정 프롬프트 예시",
      sampleLines: [
        "Korean woman in her late 20s, calm confident gaze, tailored ivory trench coat, warm cinematic evening lighting, 9:16 portrait",
      ],
    },
    {
      id: "out-storyboard",
      label: "장면별 스토리보드",
      sampleTitle: "[DEMO] 6장면 타임코드 구성",
      sampleLines: [
        "Cut 01 (0-8s): 정면 클로즈업 · 시선 마주침",
        "Cut 02 (8-20s): 오버숄더 · 과거와 대비되는 현재의 여유",
      ],
    },
    {
      id: "out-camera",
      label: "카메라 구도 및 움직임",
      sampleTitle: "[DEMO] 컷별 카메라 디렉팅",
      sampleLines: [
        "Angle: Over-the-shoulder -> Slow Push-in Close-up",
        "Mood: Subtle tension turning into composed confidence",
      ],
    },
    {
      id: "out-video",
      label: "영상 생성용 프롬프트",
      sampleTitle: "[DEMO] 모션 프롬프트 가이드",
      sampleLines: [
        "Subtle natural blink, slow head turn toward camera, gentle ambient bokeh light shift, cinematic 24fps feel",
      ],
    },
    {
      id: "out-audio",
      label: "음성 및 음향 연출 가이드",
      sampleTitle: "[DEMO] 사운드 · BGM 큐시트",
      sampleLines: [
        "BGM: 긴장감 있는 첼로 피치카토 → 반전 구간 피아노 선율 전환",
        "SFX: 구두 발소리, 잔 부딪히는 소리",
      ],
    },
  ],
  resultNote:
    "생성된 제작 자료를 활용해 이미지와 영상을 제작하고 한 편의 숏드라마로 완성합니다.",
};

export const AIDRAMA_CURRICULUM: AidramaCurriculumStep[] = [
  {
    step: "STEP 01",
    title: "욕망과 갈등 설계 (이야기 기획)",
    learn: "인물의 결핍, 대립 구도, 1분 안에 기승전결이 살아있는 서사 구조를 배웁니다.",
    practice: "내 아이디어 또는 제공된 소재를 바탕으로 한 줄 로그라인과 1분 기획안을 작성합니다.",
    outcome: "1분 기승전결 기획안",
  },
  {
    step: "STEP 02",
    title: "웹소설 후킹의 영상화 (대본 완성)",
    learn: "시청자의 스크롤을 멈추게 만드는 첫 3초 후킹 대사와 짧은 호흡의 대사 리듬을 익힙니다.",
    practice: "클리셰 대본 템플릿과 전용 제작 스킬을 활용해 60초 숏드라마 대본을 완성합니다.",
    outcome: "3초 후킹 대본 1편",
  },
  {
    step: "STEP 03",
    title: "타임코드 레퍼런스 분해 (컷 문법)",
    learn: "초 단위 장면 분할과 감정에 따른 카메라 앵글(클로즈업, 오버숄더 등) 배치 원리를 배웁니다.",
    practice: "완성한 대본을 6개 핵심 장면으로 나누고 각 컷의 구도와 움직임을 설계합니다.",
    outcome: "6장면 스토리보드 시트",
  },
  {
    step: "STEP 04",
    title: "캐릭터 & 비주얼 고정 (아이덴티티)",
    learn: "장면이 바뀌어도 주인공의 얼굴·헤어·의상과 드라마 톤앤매너를 유지하는 규칙을 익힙니다.",
    practice: "기준 캐릭터 이미지를 생성하고 스토리보드의 각 장면 이미지를 제작합니다.",
    outcome: "고정 캐릭터 & 장면 이미지 세트",
  },
  {
    step: "STEP 05",
    title: "영상 제작·편집 & 첫 업로드",
    learn: "이미지를 영상 클립으로 변환하고 대사·음성·배경음악·자막을 하나로 엮는 흐름을 배웁니다.",
    practice: "클립을 연결해 60초 숏드라마 파일을 내보내고 유튜브 업로드 절차를 실습합니다.",
    outcome: "완성 숏드라마 파일(MP4) 및 업로드 실습",
  },
];

export const AIDRAMA_TOOLKIT_ITEMS: AidramaToolkitItem[] = [
  {
    id: "kit-skill",
    number: "01",
    badge: "핵심 제작 스킬",
    title: "자명스쿨 '1분 숏드라마 올인원 AI 프롬프트 스킬' 원본",
    description:
      "소재와 인물 정보를 입력하면 대본과 장면별 프롬프트 초안을 체계적으로 도출해, 빈칸 앞에서 막히지 않도록 돕는 전용 스킬 원본 파일입니다.",
    mockupType: "skill",
  },
  {
    id: "kit-script",
    number: "02",
    badge: "스토리 & 대본 템플릿",
    title: "도파민 클리셰 대본 3대 템플릿",
    description:
      "회귀/복수, 신분 역전 사이다, 감동 반전 등 검증된 숏폼 서사 골격 문서로, 단어와 상황만 바꿔 새로운 작품을 빠르게 기획할 수 있습니다.",
    mockupType: "script",
  },
  {
    id: "kit-directing",
    number: "03",
    badge: "캐릭터·장면 연출 가이드",
    title: "타임코드 컷 연출 & 카메라 무빙 분석표",
    description:
      "초 단위 앵글 설계 기준과 영상 생성 프롬프트에 바로 활용할 수 있는 카메라 무빙 지시어 가이드를 정리했습니다.",
    mockupType: "storyboard",
  },
  {
    id: "kit-community",
    number: "04",
    badge: "수강 후 소통",
    title: "수강생 전용 질의응답 오픈채팅방",
    description:
      "수업이 끝난 뒤 혼자 다음 작품을 만들며 막히는 부분을 질문하고 피드백을 나눌 수 있는 수강생 소통 공간입니다. [운영 기간 확정 필요]",
    mockupType: "community",
  },
];

export const AIDRAMA_USE_CASES: AidramaUseCaseItem[] = [
  {
    id: "uc-creator",
    target: "01 · 개인 크리에이터",
    title: "유튜브 쇼츠 · 릴스 · 숏드라마 연재",
    description: "얼굴 노출 없이도 나만의 세계관과 캐릭터로 짧은 드라마 시리즈를 꾸준히 연재할 수 있습니다.",
    exampleTag: "숏폼 시리즈 연재",
  },
  {
    id: "uc-brand",
    target: "02 · 1인 기업 및 소상공인",
    title: "상품과 서비스를 이야기로 전달하는 브랜드 콘텐츠",
    description: "딱딱한 제품 설명 대신 공감 가는 짧은 에피소드 속에 브랜드 철학과 상품을 자연스럽게 녹여냅니다.",
    exampleTag: "브랜드 스토리 필름",
  },
  {
    id: "uc-author",
    target: "03 · 작가 및 출판 창작자",
    title: "전자책 · 그림책 · 소설의 영상화",
    description: "내가 쓴 글과 캐릭터를 짧은 예고편이나 하이라이트 영상으로 구현해 독자와 새롭게 만납니다.",
    exampleTag: "북트레일러 · 숏필름",
  },
  {
    id: "uc-educator",
    target: "04 · 강사 및 교육자",
    title: "스토리텔링 기반 교육 콘텐츠",
    description: "추상적인 개념이나 사례를 짧은 극 형태 영상으로 풀어내 수강생의 이해와 집중을 돕습니다.",
    exampleTag: "교육용 도입 영상",
  },
  {
    id: "uc-ai-artist",
    target: "05 · AI 영상 창작자",
    title: "영상 포트폴리오 제작 및 창작 활동",
    description: "단편적인 AI 이미지 생성을 넘어 서사와 연출력이 담긴 완성작 포트폴리오를 축적할 수 있습니다.",
    exampleTag: "창작 포트폴리오",
  },
  {
    id: "uc-emotional",
    target: "06 · 감성 콘텐츠 창작자",
    title: "사랑·성장·치유·자기 발견을 담은 감성 영상",
    description: "마음속에 담아둔 따뜻한 메시지와 위로를 한 편의 작은 영화 같은 영상으로 세상에 전합니다.",
    exampleTag: "감성 시네마틱 에세이",
  },
];

export const AIDRAMA_CREATOR_STORY = {
  engLabel: "INSTRUCTOR & BRAND STORY",
  headline: "마음에서 시작하는 AI, 이야기를 세상에 건네는 언어",
  storyParagraphs: [
    "처음 AI를 배울 때는 새로운 기술을 익히는 것만으로도 벅찼습니다.",
    "하지만 기술 너머에 있는 창작의 가능성을 발견하면서 AI는 단순한 도구가 아니라, 마음속 이야기를 세상에 표현할 수 있는 새로운 언어가 되었습니다.",
    "자명스쿨은 기술만을 가르치는 곳이 아닙니다. 당신의 생각과 감정, 상상력을 글과 그림, 음악과 영상으로 표현할 수 있도록 돕는 창작 교육 공간입니다.",
  ],
  signature: "마음에서 시작하는 AI, 자명스쿨.",
  credentials: [
    "공인 웹소설 전문 자격 보유 (스토리 구조, 인물 갈등, 클리셰 연출 전문) [공식 명칭·발급기관 표기 확정 필요]",
    "자명스쿨 대표 & 지식 콘텐츠/전자책 다수 출간 기획자",
    "복잡한 기술을 초보자도 바로 활용하는 제작 시스템으로 구조화하는 AI 실전 교육가",
  ],
  quote:
    "AI 툴의 버튼은 며칠이면 익힐 수 있습니다. 하지만 사람의 마음을 움직이고 끝까지 보게 만드는 힘은 결국 이야기와 연출에서 나옵니다. 여러분 머릿속에만 있던 상상이 한 편의 드라마로 태어나는 순간을 함께 만들겠습니다.",
  artworkUrl: "/images/about/jamyeong-origin.webp",
};

// 실제 수강생 작품 및 후기 (확보 전에는 빈 배열로 두어 섹션을 숨김 처리)
export const AIDRAMA_STUDENT_WORKS: AidramaStudentWork[] = [];
export const AIDRAMA_STUDENT_REVIEWS: AidramaStudentReview[] = [];

export const AIDRAMA_PREPARATION = [
  {
    title: "기기 환경",
    description:
      "크롬 브라우저 구동이 가능한 노트북 또는 데스크톱 PC (복잡한 유료 영상 편집 프로그램 설치가 필요 없습니다).",
  },
  {
    title: "사전 계정",
    description:
      "구글 계정 및 수업에서 안내드리는 AI 제작 도구의 기본 무료 회원가입 [세부 도구 목록 확정 필요].",
  },
  {
    title: "추가 비용 (툴 구독료)",
    description:
      "수업 실습은 무료 제공 크레딧 범위 내에서 1편 완성을 목표로 진행합니다. [사용 도구별 무료 크레딧 기준 확정 필요]",
  },
  {
    title: "수강 난이도",
    description:
      "코딩, 영상 편집, AI 사용 경험이 없는 초보자도 화면을 보며 단계별로 따라올 수 있는 입문 과정입니다.",
  },
];

export const AIDRAMA_FAQS: AidramaFaqItem[] = [
  {
    id: "faq-beginner",
    question: "AI나 영상 편집을 전혀 모르는 초보자도 수강할 수 있나요?",
    answer:
      "네, 가능합니다. 전문 영상 편집 프로그램 없이 제공되는 대본 템플릿과 전용 제작 스킬에 아이디어를 넣어 단계별로 완성하는 직관적인 흐름으로 진행됩니다.",
  },
  {
    id: "faq-tools",
    question: "어떤 AI 도구를 사용하나요?",
    answer:
      "대본 설계, 이미지 생성, 영상 변환, 음성·편집에 필요한 웹 기반 AI 도구를 활용합니다. 수업 전 안내 메시지로 가입 방법을 미리 전달드립니다. [세부 도구명 확정 필요]",
    needsConfirmation: true,
  },
  {
    id: "faq-credit",
    question: "유료 구독이나 별도 크레딧 결제가 꼭 필요한가요?",
    answer:
      "수업 시작 전부터 고가의 유료 구독을 필수로 요구하지 않습니다. 무료 크레딧 범위 내에서 효율적으로 실습하는 방법과 시행착오를 줄이는 프롬프트 팁을 함께 다룹니다. [도구별 무료 크레딧 기준 확정 필요]",
    needsConfirmation: true,
  },
  {
    id: "faq-face",
    question: "얼굴 공개나 직접 촬영, 목소리 녹음이 필요한가요?",
    answer:
      "아니요. 배우 섭외, 직접 촬영, 얼굴 출연 없이 AI 캐릭터와 이미지·영상·음성 도구를 조합해 숏드라마를 제작합니다.",
  },
  {
    id: "faq-prep",
    question: "수업 준비물은 무엇인가요?",
    answer:
      "크롬 브라우저가 설치된 노트북 또는 데스크톱 PC, 구글 계정, 그리고 1편으로 만들어보고 싶은 간단한 이야기 아이디어(없으셔도 제공 템플릿으로 시작 가능)만 준비해 주세요.",
  },
  {
    id: "faq-skill-env",
    question: "제공되는 자명스쿨 제작 스킬은 어떤 환경에서 사용할 수 있나요?",
    answer:
      "수업 중 안내드리는 AI 대화 환경(웹 브라우저)에서 바로 불러와 사용할 수 있는 원본 파일 형태로 제공됩니다. [지원 플랫폼/파일 형식 상세 확정 필요]",
    needsConfirmation: true,
  },
  {
    id: "faq-after-use",
    question: "수업 이후에도 제공된 자료와 스킬을 계속 사용할 수 있나요?",
    answer:
      "네. 수업에서 제공되는 전용 제작 스킬 원본과 대본 템플릿, 연출 가이드 자료는 수업 종료 후에도 개인 창작 활동에 계속 활용하실 수 있습니다.",
  },
  {
    id: "faq-commercial",
    question: "제작한 영상의 상업적 활용 시 주의할 점이 있나요?",
    answer:
      "각 AI 생성 도구의 이용약관(무료/유료 플랜별 상업적 이용 범위) 및 유튜브 등 플랫폼의 AI 생성 콘텐츠 표시 정책을 준수하셔야 합니다. 수업 중 기본적인 유의사항을 함께 안내해 드립니다.",
  },
  {
    id: "faq-replay-refund",
    question: "다시보기 제공 및 취소·환불 규정은 어떻게 되나요?",
    answer:
      "취소 및 환불은 하단 '수강 취소 및 환불 안내'에 명시된 자명스쿨 원데이 클래스 기준을 따릅니다. [다시보기 제공 여부 및 열람 기간 정책 확정 필요]",
    needsConfirmation: true,
  },
];
