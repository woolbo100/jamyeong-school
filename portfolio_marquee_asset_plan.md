# 자명스쿨 공통 풀폭 모션 작품 갤러리 에셋 등록 계획 (`portfolio_marquee_asset_plan.md`)

이 문서는 [`JamyeongPortfolioMarquee.tsx`](src/components/common/JamyeongPortfolioMarquee.tsx)와 [`portfolioMarqueeData.ts`](src/data/portfolioMarqueeData.ts)에 추후 강사 및 수강생(공개 동의 완료)의 실제 작품 이미지·영상을 등록하기 위한 가이드입니다.

---

## 1. 적용 현황 및 과정별 프리셋

| 순번 | 교육 과정 | 페이지 경로 | 적용 프리셋 | 기본 비율 / 행 수 | 배경 테마 | 저장 권장 경로 (`public/images/portfolio/...`) |
|---|---|---|---|---|---|---|
| 1 | AI 숏드라마 | `/aidrama` | `CINEMATIC` | `16:9` / 2행 (좌·우 반대) | `officialBlack` | `public/images/portfolio/aidrama/` |
| 2 | 모션그래픽 | `/motion-graphics` | `MOTION` | `16:9` / 2행 (영상+이미지) | `officialBlack` | `public/images/portfolio/motion-graphics/` |
| 3 | 그림책 제작 | `/picturebook` | `PUBLISHING` | `3:4` (원본 비율 유지) / 1행 | `officialHanjiBeige` | `public/images/portfolio/picturebook/` |
| 4 | 감성 종이책 | `/paperbook` | `PUBLISHING` | `3:4` (원본 비율 유지) / 1행 | `officialHanjiBeige` | `public/images/portfolio/paperbook/` |
| 5 | 감성출판 (자격) | `/courses/emotional-publishing` | `PUBLISHING` | `3:4` (원본 비율 유지) / 1행 | `officialBlack` | `public/images/portfolio/emotional-publishing/` |
| 6 | AI 감성아트 (자격) | `/courses/ai-emotional-art` | `ART` | `2:3` (원본 비율 유지) / 2행 | `officialBlack` | `public/images/portfolio/ai-emotional-art/` |
| 7 | 아트 디지털 전시회 | `/digital-art-exhibition` | `ART` | `2:3` (원본 비율 유지) / 2행 | `officialBlack` | `public/images/portfolio/digital-art-exhibition/` |
| 8 | 명상·힐링 플레이리스트 | `/healing-playlist` | `HEALING` | `16:9` / 1행 (느린 속도) | `officialBrown` | `public/images/portfolio/healing-playlist/` |
| 9 | 오라클 카드 및 굿즈 | `/oracle-goods` | `COLLECTION` | `2:3` / 2행 | `officialBlack` | `public/images/portfolio/oracle-goods/` |
| 10 | 비전보드·마인드무비 | `/vision-board-mindmovie` | `CINEMATIC` | `16:9` / 2행 | `officialBrown` | `public/images/portfolio/vision-board-mindmovie/` |
| 11 | 캔바 콘텐츠 마스터 (자격) | `/courses/canva-content-master` | `DESIGN` | `1:1` (원본 비율 유지) / 2행 | `officialBlack` | `public/images/portfolio/canva-content-master/` |
| 12 | AI 음악 플레이리스트 | *(페이지 미구현 · 설정만 준비)* | `MUSIC` | `16:9` / 2행 | `officialBlack` | `public/images/portfolio/ai-music-playlist/` |

---

## 2. 작품 등록 방법

1. 작품 이미지(`.webp` 권장) 또는 짧은 무음 영상(`.mp4` / `.webm`, 5~15초 권장)을 해당 과정 폴더(`public/images/portfolio/<courseKey>/`)에 저장합니다.
2. [`src/data/portfolioMarqueeData.ts`](src/data/portfolioMarqueeData.ts)에서 해당 과정의 `items` 배열에 아래 정보를 입력합니다.
   ```ts
   {
     id: "aidrama-01",
     src: "/images/portfolio/aidrama/aidrama-01.webp",
     mediaType: "image", // 또는 "video"
     title: "작품 제목",
     author: "작가명 (예: 홍길동 수강생)",
     authorRole: "student", // "instructor" | "student" (수강생은 공개 동의 필수)
     alt: "작품 대체 텍스트",
     originalRatio: "auto", // 원본 비율 유지 시 "auto" 또는 "16/9", "3/4" 등
     isVisible: true, // false로 설정 시 즉시 비노출
   }
   ```
3. `src`가 비어 있는 상태에서는 **운영 환경(`production`)에서 해당 갤러리가 자동으로 숨겨지며**, 실제 작품이 1개 이상 등록되는 순간부터 운영 페이지에 노출됩니다.
4. 갤러리 전체를 일시 비공개하려면 해당 과정 설정의 `isPublished`를 `false`로 변경하세요.
