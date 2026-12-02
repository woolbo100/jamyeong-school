import type {
  PortfolioWorkItem,
  PortfolioPresetKey,
  OfficialSectionBackground,
} from "@/components/common/JamyeongPortfolioMarquee";

export interface CoursePortfolioMarqueeConfig {
  courseKey: string;
  routePath: string | null; // 상세페이지 미구현 과정은 null
  preset: PortfolioPresetKey;
  backgroundTheme: OfficialSectionBackground;
  engLabel: string;
  title: string;
  subtitle: string;
  isPublished: boolean;
  items: PortfolioWorkItem[];
}

// 모션 작동 확인용 기존 프로젝트 이미지 풀 (추후 각 과정별 실제 작품 이미지로 1:1 교체 가능)
const EXISTING_GALLERY_IMAGES = [
  "/images/about/mind-to-creation.webp",
  "/images/about/creative-publishing.webp",
  "/images/about/creative-emotional-art.webp",
  "/images/about/creative-healing-music.webp",
  "/images/about/creative-vision-board.webp",
  "/images/about/creative-branding.webp",
  "/images/about/jamyeong-digital-ink-art.webp",
  "/images/about/jamyeong-origin.webp",
  "/images/about/self-reflection.webp",
  "/images/about/cta-new-possibility.webp",
  "/images/blog/jamyeong-school-concept-01.webp",
  "/images/blog/jamyeong-school-concept-02.webp",
];

function createPreviewItemsWithExistingImages(
  prefix: string,
  titles: string[],
  startOffset = 0
): PortfolioWorkItem[] {
  return titles.map((title, idx) => ({
    id: `${prefix}-${String(idx + 1).padStart(2, "0")}`,
    // 추후 `/images/portfolio/${prefix}/${prefix}-${String(idx + 1).padStart(2, "0")}.webp` (또는 .mp4)로 교체하세요.
    src: EXISTING_GALLERY_IMAGES[
      (idx + startOffset) % EXISTING_GALLERY_IMAGES.length
    ],
    mediaType: "image",
    title,
    author: "자명스쿨",
    authorRole: "instructor",
    alt: `${title} 작품 예시`,
    originalRatio: "auto",
    isVisible: true,
    objectPosition: "center",
    previewTone: idx % 2 === 0 ? "black" : "brown",
  }));
}

export const COURSE_PORTFOLIO_MARQUEES: Record<
  string,
  CoursePortfolioMarqueeConfig
> = {
  // 1. AI 숏드라마
  aidrama: {
    courseKey: "aidrama",
    routePath: "/aidrama",
    preset: "CINEMATIC",
    backgroundTheme: "officialBlack",
    engLabel: "CINEMATIC SHOWCASE",
    title: "상상하던 세계가 작품이 되다",
    subtitle:
      "캐릭터부터 장면, 이야기와 연출까지. AI로 펼쳐지는 나만의 시네마틱 세계.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("aidrama", [
      "빗속의 재회 · 로맨스 오프닝",
      "시선의 역전 · 사이다 반전극",
      "오후 다섯 시 · 감성 드라마",
      "장인의 시간 · 브랜드 필름",
      "고백의 순간 · 클로즈업 컷",
      "밤의 대화 · 오버숄더 연출",
    ], 0),
  },

  // 2. 모션그래픽
  "motion-graphics": {
    courseKey: "motion-graphics",
    routePath: "/motion-graphics",
    preset: "MOTION",
    backgroundTheme: "officialBlack",
    engLabel: "MOTION PORTFOLIO",
    title: "움직임으로 시선을 사로잡는 모션 작품",
    subtitle:
      "키네틱 타이포그래피부터 브랜드 인트로까지, 수업에서 완성하는 모션그래픽 레퍼런스.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("motion-graphics", [
      "브랜드 키네틱 인트로",
      "강의 홍보 숏폼 타이틀",
      "카드뉴스형 모션 슬라이드",
      "제품 소개 15초 모션",
      "텍스트 중심 브랜드 필름",
      "SNS 리듬 컷 하이라이트",
    ], 2),
  },

  // 3. 그림책 제작
  picturebook: {
    courseKey: "picturebook",
    routePath: "/picturebook",
    preset: "PUBLISHING",
    backgroundTheme: "officialHanjiBeige",
    engLabel: "PICTUREBOOK GALLERY",
    title: "한 권의 그림책으로 피어나는 이야기",
    subtitle:
      "표지부터 따뜻한 수채·동화풍 내지 일러스트까지, 창작의 결과물을 미리 만나보세요.",
    isPublished: true,
    items: [
      {
        id: "picturebook-01",
        src: "/images/blog/ai-picturebook-world.png",
        mediaType: "image",
        title: "달빛 숲의 작은 약속 (표지)",
        author: "자명스쿨",
        authorRole: "instructor",
        alt: "달빛 숲의 작은 약속 그림책 예시",
        originalRatio: "auto",
        isVisible: true,
        objectPosition: "center",
      },
      ...createPreviewItemsWithExistingImages("picturebook", [
        "내지 01 · 첫 만남의 장면",
        "마음을 건네는 오후 (표지)",
        "내지 02 · 바람이 머무는 언덕",
        "별을 모으는 아이 (표지)",
        "내지 03 · 따뜻한 귀가",
      ], 1),
    ],
  },

  // 4. 감성 종이책
  paperbook: {
    courseKey: "paperbook",
    routePath: "/paperbook",
    preset: "PUBLISHING",
    backgroundTheme: "officialHanjiBeige",
    engLabel: "PAPERBOOK ARCHIVE",
    title: "내 이름이 새겨진 한 권의 종이책",
    subtitle:
      "에세이, 시집, 인생 기록까지. 실제 인쇄와 출간으로 이어지는 종이책 포트폴리오.",
    isPublished: true,
    items: [
      {
        id: "paperbook-01",
        src: "/images/editorial-sample/paperbook-mockup.jpg",
        mediaType: "image",
        title: "마음을 기록하는 계절 (표지)",
        author: "자명스쿨",
        authorRole: "instructor",
        alt: "종이책 실물 목업 예시",
        originalRatio: "auto",
        isVisible: true,
        objectPosition: "center",
      },
      ...createPreviewItemsWithExistingImages("paperbook", [
        "감성 에세이 내지 레이아웃",
        "하루의 온기를 담다 (표지)",
        "독립출판 시집 본문 편집",
        "나의 첫 번째 책 (표지)",
        "소장용 양장본 목업",
      ], 1),
    ],
  },

  // 5. 감성출판 (자격과정)
  "emotional-publishing": {
    courseKey: "emotional-publishing",
    routePath: "/courses/emotional-publishing",
    preset: "PUBLISHING",
    backgroundTheme: "officialBlack",
    engLabel: "PUBLISHING PORTFOLIO",
    title: "글과 그림, 편집이 어우러진 출판 작품",
    subtitle:
      "전자책과 종이책, 그림책까지 1인 출판의 완성도를 보여주는 출판 결과물.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("emotional-publishing", [
      "감성 에세이 출간작 표지",
      "마음치유 워크북 내지",
      "스토리텔링 전자책 표지",
      "독립출판 아트워크 시집",
      "브랜드 스토리북 에디션",
      "자격과정 수료 출판물",
    ], 1),
  },

  // 6. AI 감성아트 (자격과정)
  "ai-emotional-art": {
    courseKey: "ai-emotional-art",
    routePath: "/courses/ai-emotional-art",
    preset: "ART",
    backgroundTheme: "officialBlack",
    engLabel: "EMOTIONAL ART GALLERY",
    title: "마음의 결을 담아낸 AI 감성아트 작품",
    subtitle:
      "한지 수묵화, 유화, 몽환적 일러스트까지 나만의 화풍으로 완성한 미술 작품.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("ai-emotional-art", [
      "고요한 새벽의 한지 수묵화",
      "빛이 머무는 정원 (유화)",
      "마음의 풍경 · 세로 아트워크",
      "달빛 아래의 사색",
      "따뜻한 기억의 조각",
      "여백이 살아있는 동양화",
    ], 6),
  },

  // 7. 아트 디지털 전시회
  "digital-art-exhibition": {
    courseKey: "digital-art-exhibition",
    routePath: "/digital-art-exhibition",
    preset: "ART",
    backgroundTheme: "officialBlack",
    engLabel: "DIGITAL EXHIBITION",
    title: "온라인 미술관에 걸리는 나만의 작품",
    subtitle:
      "작품의 고유한 비율과 색감을 그대로 살려 전시하는 디지털 아트 포트폴리오.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("digital-art-exhibition", [
      "빛의 연작 01 · 여명",
      "정적의 공간 · 세로 작품",
      "시간의 결 · 아트워크",
      "고요한 파동 · 추상 회화",
      "마음의 숲 · 디지털 원화",
      "전시 도록 메인 비주얼",
    ], 7),
  },

  // 8. 명상·힐링 플레이리스트
  "healing-playlist": {
    courseKey: "healing-playlist",
    routePath: "/healing-playlist",
    preset: "HEALING",
    backgroundTheme: "officialBrown",
    engLabel: "HEALING VISUALS",
    title: "듣고 바라보는 것만으로 위로가 되는 화면",
    subtitle:
      "명상 음악과 어우러지는 평온한 공간 이미지 및 유튜브 플레이리스트 비주얼.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("healing-playlist", [
      "새벽 빗소리와 찻잔",
      "노을 지는 호숫가의 정적",
      "깊은 밤 모닥불 명상",
      "숲속 햇살이 드는 창가",
      "잔잔한 피아노의 밤",
      "마음을 비우는 구름 풍경",
    ], 3),
  },

  // 9. 오라클 카드 및 굿즈 제작
  "oracle-goods": {
    courseKey: "oracle-goods",
    routePath: "/oracle-goods",
    preset: "COLLECTION",
    backgroundTheme: "officialBlack",
    engLabel: "ORACLE & GOODS COLLECTION",
    title: "작품이 손에 잡히는 카드와 굿즈가 되다",
    subtitle:
      "일관된 세계관의 오라클 카드 덱부터 엽서, 책갈피, 패키지 굿즈까지.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("oracle-goods", [
      "오라클 카드 01 · 시작의 빛",
      "오라클 카드 02 · 내면의 거울",
      "오라클 카드 03 · 고요한 숲",
      "골드 포일 카드 뒷면 디자인",
      "감성 엽서 & 책갈피 굿즈",
      "오라클 카드 패키지 목업",
    ], 8),
  },

  // 10. 비전보드·마인드무비
  "vision-board-mindmovie": {
    courseKey: "vision-board-mindmovie",
    routePath: "/vision-board-mindmovie",
    preset: "CINEMATIC",
    backgroundTheme: "officialBrown",
    engLabel: "MINDMOVIE & VISION",
    title: "내가 바라는 삶의 장면을 영상으로",
    subtitle:
      "확언과 목표가 살아 움직이는 시네마틱 비전보드와 마인드무비 프레임.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("vision-board-mindmovie", [
      "아침 루틴 · 평온한 시작",
      "창작자의 서재 · 이상적 공간",
      "자연 속에서의 휴식",
      "성취와 감사의 순간",
      "풍요로운 일상의 장면",
      "마인드무비 엔딩 크레딧",
    ], 4),
  },

  // 11. 캔바 콘텐츠 마스터 (자격과정)
  "canva-content-master": {
    courseKey: "canva-content-master",
    routePath: "/courses/canva-content-master",
    preset: "DESIGN",
    backgroundTheme: "officialBlack",
    engLabel: "CANVA DESIGN PORTFOLIO",
    title: "브랜드의 격을 높이는 캔바 실전 디자인",
    subtitle:
      "카드뉴스, SNS 피드, 상세페이지, 홍보 포스터까지 다양한 비율의 디자인 포트폴리오.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("canva-content-master", [
      "인스타그램 감성 카드뉴스",
      "브랜드 런칭 홍보 포스터",
      "유튜브 썸네일 시리즈",
      "강의 안내 배너 디자인",
      "전자책 홍보 3D 목업",
      "SNS 브랜드 피드 그리드",
    ], 5),
  },

  // 12. AI 음악 플레이리스트 (상세페이지 미구현 — 설정만 준비)
  "ai-music-playlist": {
    courseKey: "ai-music-playlist",
    routePath: null,
    preset: "MUSIC",
    backgroundTheme: "officialBlack",
    engLabel: "AI MUSIC ARCHIVE",
    title: "AI로 작곡한 음악과 앨범 아트",
    subtitle:
      "장르별 앨범 커버와 유튜브 플레이리스트 썸네일을 한눈에 감상하세요.",
    isPublished: true,
    items: createPreviewItemsWithExistingImages("ai-music-playlist", [
      "Lo-Fi 밤산책 플레이리스트",
      "어쿠스틱 카페 재즈 앨범",
      "시네마틱 오케스트라 테마",
      "몽환적 신스웨이브 커버",
      "새벽 감성 피아노 연주곡",
      "계절을 담은 인디 포크",
    ], 3),
  },
};
