export type GalleryMediaType = "image" | "video";

export type GalleryLayoutVariant =
  | "signature"
  | "editorial-top"
  | "editorial-bottom"
  | "panorama"
  | "portrait"
  | "wide-digital";

export interface CreativeGalleryItem {
  id: string;
  number: string;
  title: string;
  category: string;
  categoryLabel: string;
  description: string;
  mediaType: GalleryMediaType;
  src: string;
  poster?: string;
  alt: string;
  layoutVariant: GalleryLayoutVariant;
  aspectRatio: string;
  objectPosition: string;
  useMaskReveal?: boolean;
  useParallax?: boolean;
  sortOrder: number;
  isActive: boolean;
}

export const CREATIVE_GALLERY_META = {
  engTitle: "JAMYEONG CREATIVE GALLERY",
  mainTitle: "상상이 작품이 되는 순간",
  subCopy: "마음에서 시작된 상상,\nAI를 만나 새로운 세계가 되다.",
  closingEngCopy: "FROM HEART TO CREATION",
  closingMainCopy: "마음에서 시작하는 AI",
};

/**
 * 자명스쿨 메인 디지털 크리에이티브 갤러리 작품 데이터
 *
 * [작품 교체 및 순서 변경 가이드]
 * - 이미지/영상 교체: `mediaType` ("image" | "video"), `src`, `poster`(영상일 때)만 수정하면 레이아웃·모션이 그대로 유지됩니다.
 * - 제목·설명 수정: `title`, `category`, `categoryLabel`, `description`을 수정하세요.
 * - 노출 순서 및 활성 여부: `sortOrder` 오름차순으로 정렬되며, `isActive: false`로 설정하면 전시에서 제외됩니다.
 */
export const CREATIVE_GALLERY_ITEMS: CreativeGalleryItem[] = [
  {
    id: "gallery-signature-art",
    number: "01",
    title: "나만의 세계를 창조하다",
    category: "01 — SIGNATURE ART",
    categoryLabel: "SIGNATURE ART",
    description:
      "내면의 감성과 미학적 취향을 금박과 유화의 질감으로 풀어낸 시그니처 파인아트 작품.",
    mediaType: "image",
    src: "/images/about/creative-emotional-art.webp",
    alt: "금박과 흰 목련이 어우러진 감성 파인아트 시그니처 작품",
    layoutVariant: "signature",
    aspectRatio: "aspect-[16/10]",
    objectPosition: "50% 30%",
    useMaskReveal: true,
    useParallax: true,
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "gallery-publishing",
    number: "02",
    title: "감성 출판",
    category: "02 — PUBLISHING",
    categoryLabel: "PUBLISHING",
    description:
      "한 장의 수채 일러스트와 이야기가 모여 한 권의 소장하고 싶은 그림책으로 완성됩니다.",
    mediaType: "image",
    src: "/images/about/creative-publishing.webp",
    alt: "따뜻한 수채화 일러스트가 담긴 감성 출판 아트북",
    layoutVariant: "editorial-top",
    aspectRatio: "aspect-[16/10]",
    objectPosition: "50% 50%",
    useMaskReveal: false,
    useParallax: false,
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "gallery-motion-graphics",
    number: "03",
    title: "움직이는 예술",
    category: "03 — MOTION GRAPHICS",
    categoryLabel: "MOTION GRAPHICS",
    description:
      "정적인 그림을 넘어 빛과 흐름을 더한 디지털 모션과 시네마틱 영상으로 확장합니다.",
    mediaType: "image",
    src: "/images/about/mind-to-creation.webp",
    alt: "펼쳐진 산수화 책에서 빛나는 디지털 모션 프레임이 피어오르는 작품",
    layoutVariant: "editorial-bottom",
    aspectRatio: "aspect-[16/10]",
    objectPosition: "50% 50%",
    useMaskReveal: false,
    useParallax: false,
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "gallery-cinematic-storytelling",
    number: "04",
    title: "마음을 움직이는 이야기",
    category: "04 — CINEMATIC STORYTELLING",
    categoryLabel: "CINEMATIC STORYTELLING",
    description:
      "전통 창호 너머로 펼쳐지는 황금빛 여명처럼, 한 편의 시네마틱 서사를 스크린 위에 구현합니다.",
    mediaType: "image",
    src: "/images/about/cta-new-possibility.webp",
    alt: "전통 창호 너머로 황금빛 산맥과 아침 해가 펼쳐지는 시네마틱 파노라마 작품",
    layoutVariant: "panorama",
    aspectRatio: "aspect-[16/9] md:aspect-[21/9]",
    objectPosition: "50% 45%",
    useMaskReveal: true,
    useParallax: true,
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "gallery-character-ip",
    number: "05",
    title: "세계관과 캐릭터",
    category: "05 — CHARACTER & IP",
    categoryLabel: "CHARACTER & IP",
    description:
      "고유의 서사와 분위기를 지닌 인물과 공간을 일관된 톤앤매너의 세계관으로 구축합니다.",
    mediaType: "image",
    src: "/images/about/self-reflection.webp",
    alt: "햇살이 스며드는 한옥 서재에서 사유하며 기록하는 인물 세계관 작품",
    layoutVariant: "portrait",
    aspectRatio: "aspect-[3/4]",
    objectPosition: "50% 25%",
    useMaskReveal: false,
    useParallax: false,
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "gallery-digital-experience",
    number: "06",
    title: "상상을 현실로 만드는 디지털 창작",
    category: "06 — DIGITAL EXPERIENCE",
    categoryLabel: "DIGITAL EXPERIENCE",
    description:
      "예술적 영감을 브랜드 아이덴티티, 웹사이트, 패키지 등 실제 경험 가능한 디지털 자산으로 연결합니다.",
    mediaType: "image",
    src: "/images/about/creative-branding.webp",
    alt: "블랙과 골드 톤으로 정교하게 완성된 프리미엄 디지털 브랜드 디자인 컬렉션",
    layoutVariant: "wide-digital",
    aspectRatio: "aspect-[16/10]",
    objectPosition: "50% 50%",
    useMaskReveal: false,
    useParallax: false,
    sortOrder: 6,
    isActive: true,
  },
];
