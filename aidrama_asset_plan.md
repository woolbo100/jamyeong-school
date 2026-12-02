# 자명스쿨 AI 숏드라마 상세페이지 (`/aidrama`) 신규 에셋 제작 계획 (`aidrama_asset_plan.md` · V1.1)

이 문서는 **기존 패스트캠퍼스 스타일 원본 상세페이지를 유지한 상태에서 추가된 보완 영역(01~06)**에 추후 이미지 및 영상 에셋을 제작·삽입하기 위한 안내서입니다.

---

## 1. 저장 경로 및 교체·숨김 방법

- **저장 경로**: `public/images/aidrama/`
- **교체 위치**: [`src/data/aidramaSupplementsData.ts`](src/data/aidramaSupplementsData.ts) 내 해당 항목의 `imageUrl` 또는 `src` / `videoSrc`에 `"/images/aidrama/파일명"` 입력
- **공개 시 미완성 영역 숨김 방법**: [`src/app/aidrama/page.tsx`](src/app/aidrama/page.tsx) 상단의 `SHOW_DRAFT_PLACEHOLDERS` 값을 `false`로 변경하면 아직 이미지가 등록되지 않은 모든 플레이스홀더가 자동으로 숨겨집니다.

---

## 2. 제작 우선순위 요약

- **P1 (최우선)**: 상단·중간 무빙 갤러리 대표 이미지(`marquee-top-01~06.webp`, `marquee-mid-01~05.webp`), Before/After 비교 이미지(`ba-01~03`)
- **P2 (중요)**: 대표 작품 포스터 및 주요 장면(`featured-poster.webp`, `featured-scene-01~03.webp`), 제공 자료 전체 패키지 목업(`toolkit-bundle.webp`)
- **P3 (보완)**: 제작 과정 실제 산출물 8종(`artifact-01~08.webp`), 개별 자료 목업 5종(`toolkit-01~05.webp`)

---

## 3. 에셋별 상세 명세

| 우선순위 | 삽입 위치 (보완 영역) | 파일명 | 권장 비율 및 해상도 | 이미지 콘셉트 | 제작 프롬프트 초안 | 영상 권장 재생 시간 | 교체 방법 (`aidramaSupplementsData.ts`) |
|---|---|---|---|---|---|---|---|
| **P1** | **보완 01-A: 상단 무빙 갤러리**<br>(히어로 다음) | `marquee-top-01.webp` ~ `06.webp` | `3:4` 세로<br>(`900×1200`) | 로맨스·반전·감성·브랜드 필름 등 다양한 AI 숏드라마 대표 스틸컷 | `Cinematic Korean short drama still, warm tungsten evening light, expressive Korean lead, shallow depth of field, 35mm film grain, 3:4 portrait` | *(선택)* 5~8초 무음 MP4/WebM 교체 가능 | `AIDRAMA_SUPP_TOP_MARQUEE[0~5].src` |
| **P1** | **보완 01-B: 중간 무빙 갤러리**<br>(REAL STRUGGLES 다음) | `marquee-mid-01.webp` ~ `05.webp` | `16:9` 가로<br>(`1280×720`) | 후킹 클로즈업, 오버숄더 대립, 창가 빛 등 영화 장면 스틸컷 | `Korean drama widescreen cinema frame, over-the-shoulder tension / warm window backlight, filmic color grading, 16:9` | *(선택)* 5~8초 무음 MP4/WebM 교체 가능 | `AIDRAMA_SUPP_MID_MARQUEE[0~4].src` |
| **P2** | **보완 02: 대표 작품 소개**<br>(YOUR RESULT 영상 주변) | `featured-poster.webp`<br>`featured-scene-01~03.webp` | 포스터 `2:3` (`1000×1500`)<br>장면 `16:9` (`1280×720`) | 수업에서 함께 완성하는 대표 실습 작품의 공식 포스터 및 3대 핵심 장면 | `Cinematic Korean short drama key visual poster, expressive close-up portrait with warm amber light and deep charcoal shadows, 2:3` | 기존 9:16 대표 영상 플레이어 유지 | `AIDRAMA_SUPP_FEATURED_WORK.posterUrl` / `sceneImages[0~2].imageUrl` |
| **P3** | **보완 03: 제작 과정 실제 결과물**<br>(PROCESS OVERVIEW 하단) | `artifact-01.webp` ~ `08.webp` | `4:3` 가로<br>(`1200×900`) | 대본, 캐릭터 시트, 의상·표정, 배경, 스토리보드, 카메라 연출, 클립, 완성작 캡처 | 실제 수업 산출물 스크린샷 또는 `Character consistency sheet / 6-panel storyboard sheet on clean dark studio interface, 4:3` | 07번(클립)·08번(완성작)은 GIF/MP4 5~10초 권장 | `AIDRAMA_SUPP_PROCESS_ARTIFACTS[0~7].imageUrl` |
| **P1** | **보완 04: Before & After 연출 비교**<br>(REAL STRUGGLES 내부) | `ba-01-before/after.webp`<br>`ba-02-before/after.webp`<br>`ba-03-before/after.webp` | `16:9` 가로<br>(`1280×720`) | 캐릭터 일관성 전후, 카메라 구도 전후, 스토리텔링 비교 장면 | Before: `Flat front-facing static AI portrait` / After: `Cinematic over-the-shoulder close-up with warm rim light, shallow depth of field` | - | `AIDRAMA_SUPP_BEFORE_AFTER[0~2].beforeImageUrl` / `afterImageUrl` |
| **P2** | **보완 06: 제공 자료 시각적 상품화**<br>(CORE LEARNING ASSETS 하단) | `toolkit-bundle.webp`<br>`toolkit-01~05.webp` | 전체 `16:9` (`1280×720`)<br>개별 `4:3` (`1000×750`) | 대본 템플릿, 프롬프트 스킬, 스토리보드, 카메라 무빙 가이드 패키지 목업 | `Luxury editorial flat-lay mockup of digital creator toolkit on dark walnut desk, tablet showing storyboard and script template, warm matte gold accents` | - | `AIDRAMA_SUPP_TOOLKIT_MOCKUPS.bundleImageUrl` / `items[0~4].imageUrl` |
