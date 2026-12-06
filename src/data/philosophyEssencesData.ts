export interface PhilosophyEssenceItem {
  id: "earth" | "fire" | "air" | "water" | "aether";
  eyebrow: string;
  title: string;
  description: string;
  /** 1920x480 영상 내 각 작품의 실제 수평 중심 좌표(%) */
  centerPercent: string;
  /** GoldenBrushBrand 기준 텍스트 등장 시작/완료 시점(초) */
  revealStartSec: number;
  revealEndSec: number;
  /** 모바일 개별 전시용 원본 금묵 이미지 경로 */
  mobileImage: string;
  mobileAlt: string;
}

export const PHILOSOPHY_ESSENCES_META = {
  eyebrow: "THE FIVE ESSENCES",
  title: "마음에서 시작되는 다섯 가지 여정",
  signature: "마음에서 시작하는 AI",
  webmSrc: "/videos/philosophy/jamyeong-golden-essence-flow-web.webm",
  videoSrc: "/videos/philosophy/jamyeong-golden-essence-flow-web.mp4",
  posterSrc: "/images/philosophy/jamyeong-golden-essence-flow-poster.webp",
  signatureRevealStartSec: 12.5,
  signatureRevealEndSec: 13.4,
};

/**
 * 자명스쿨 오원소 금묵(金墨) 모션아트 철학 문구 및 동기화 데이터
 * - 문구 수정 시 이 파일만 변경하면 영상 아래 문구와 모바일 뷰에 동시 반영됩니다.
 */
export const PHILOSOPHY_ESSENCES: PhilosophyEssenceItem[] = [
  {
    id: "earth",
    eyebrow: "01 — EARTH · 흙",
    title: "마음을 심다",
    description: "내 안의 가능성을 발견하고 마음의 뿌리를 내리다.",
    centerPercent: "10.83%",
    revealStartSec: 0.87,
    revealEndSec: 1.77,
    mobileImage: "/images/philosophy/element-01-earth.png",
    mobileAlt: "금박과 수묵으로 표현된 흙(Earth) 금묵 작품",
  },
  {
    id: "fire",
    eyebrow: "02 — FIRE · 불",
    title: "마음을 그리다",
    description: "내 안의 열정과 감성을 나만의 방식으로 표현하다.",
    centerPercent: "30.00%",
    revealStartSec: 2.99,
    revealEndSec: 3.89,
    mobileImage: "/images/philosophy/element-02-fir.png",
    mobileAlt: "금박과 수묵으로 표현된 불(Fire) 금묵 작품",
  },
  {
    id: "air",
    eyebrow: "03 — AIR · 공기",
    title: "마음을 나누다",
    description: "나의 경험과 지식을 세상과 나누다.",
    centerPercent: "50.00%",
    revealStartSec: 5.53,
    revealEndSec: 6.43,
    mobileImage: "/images/philosophy/element-03-air..png",
    mobileAlt: "금박과 수묵으로 표현된 공기(Air) 금묵 작품",
  },
  {
    id: "water",
    eyebrow: "04 — WATER · 물",
    title: "마음을 채우다",
    description: "내 안에 흐르는 풍요의 물결로 마음을 채우다.",
    centerPercent: "69.48%",
    revealStartSec: 8.07,
    revealEndSec: 8.97,
    mobileImage: "/images/philosophy/element-04-water.png",
    mobileAlt: "금박과 수묵으로 표현된 물(Water) 금묵 작품",
  },
  {
    id: "aether",
    eyebrow: "05 — AETHER · 에테르",
    title: "마음을 빛내다",
    description: "스스로 빛나며 그 빛으로 세상을 밝히다.",
    centerPercent: "89.06%",
    revealStartSec: 10.57,
    revealEndSec: 11.47,
    mobileImage: "/images/philosophy/element-05-aethe.png",
    mobileAlt: "금박과 수묵으로 표현된 에테르(Aether) 금묵 작품",
  },
];
