# 자명스쿨 AI 숏드라마 상세페이지 (`/aidrama`) 신규 에셋 제작 계획 (`aidrama_asset_plan.md`)

이 문서는 `/aidrama` 상세페이지에 추후 이미지 및 영상 에셋을 제작·삽입하기 위한 마스터 가이드입니다.  
현재 상세페이지는 **권장 비율에 맞는 플레이스홀더와 정적 UI 예시**로 구현되어 있으며, 아래 표의 파일만 제작해 지정 경로에 넣고 데이터 파일의 URL만 연결하면 즉시 완성됩니다.

---

## 1. 공통 저장 경로 및 교체 방법

### 저장 경로
- **이미지·영상 파일 저장 위치**: `public/images/aidrama/`
- 예시: `public/images/aidrama/hero-poster.webp` → 코드상 경로는 `"/images/aidrama/hero-poster.webp"`

### 교체 방법 (코드 수정 위치)
1. 제작한 파일을 `public/images/aidrama/` 폴더에 지정된 파일명으로 저장합니다.
2. [`src/data/aidramaClassData.ts`](src/data/aidramaClassData.ts) 파일을 열고, 해당 섹션 데이터의 비어 있는 URL 문자열(`""`)에 경로를 입력합니다.
   - 히어로: `AIDRAMA_CLASS_CONFIG.heroPosterUrl`, `AIDRAMA_CLASS_CONFIG.heroVideoUrl`
   - 장르 갤러리: `AIDRAMA_GENRE_GALLERY[n].posterUrl`, `videoUrl`
   - 대표 실습 작품: `AIDRAMA_FEATURED_PROJECT.posterUrl`, `trailerUrl`, `stills[n].imageUrl`
   - 제작 과정: `AIDRAMA_PROCESS_STEPS[n].mediaUrl`
   - 연출 비교: `AIDRAMA_BEFORE_AFTER[n].beforeImageUrl`, `afterImageUrl`
   - 스킬 시연: `AIDRAMA_SKILL_DEMO.demoVideoUrl`
   - 제작 키트: `AIDRAMA_TOOLKIT_BUNDLE_IMAGE`
3. **미완성 영역 숨김 처리**:
   - 실제 판매 페이지 공개 시 아직 준비되지 않은 플레이스홀더 박스를 숨기려면 `src/data/aidramaClassData.ts` 상단의 `SHOW_DRAFT_PLACEHOLDERS` 값을 `false`로 변경하세요.

---

## 2. 제작 우선순위 요약

- **P1 (최우선 — 첫인상 및 설득 핵심)**: `hero-poster.webp`, `hero-trailer.mp4`, `featured-film-poster.webp`, `directing-before.webp`, `directing-after.webp`
- **P2 (중요 — 장르 기대감 및 키트 가치)**: `genre-romance.webp`, `genre-revenge.webp`, `genre-emotional.webp`, `genre-brand.webp`, `toolkit-bundle.webp`, `skill-demo.mp4`
- **P3 (보완 — 디테일 및 스틸컷)**: `featured-still-01~04.webp`, `character-sheet.webp`, `storyboard.webp`

---

## 3. 에셋별 상세 제작 명세

| 우선순위 | 섹션명 및 삽입 위치 | 파일명 | 권장 해상도 및 비율 | 저장 경로 | 이미지 콘셉트와 연출 방향 | 이미지 생성용 프롬프트 (초안) | 영상 제작용 프롬프트 및 권장 재생 시간 | 교체 방법 (`aidramaClassData.ts`) |
|---|---|---|---|---|---|---|---|---|
| **P1** | **01. 시네마틱 메인 히어로**<br>좌측 배경 & 우측 9:16 프레임 | `hero-poster.webp` | `1080×1920` (9:16 세로) 또는 `1920×1080` (16:9 가로) | `public/images/aidrama/hero-poster.webp` | 딥 차콜과 매트 골드 톤이 어우러진 한국 숏드라마의 감성적 오프닝 스틸컷. 비 오는 저녁 창가에서 시선을 돌리는 주인공의 영화적 무드 | `Cinematic Korean short drama film still, warm tungsten evening light, emotional Korean woman looking out rain-streaked cafe window, shallow depth of field, 35mm film grain, matte gold and deep charcoal color grading, editorial poster composition` | - (정적 포스터 / 영상 폴백용) | `AIDRAMA_CLASS_CONFIG.heroPosterUrl`에 `"/images/aidrama/hero-poster.webp"` 입력 |
| **P1** | **01. 시네마틱 메인 히어로**<br>배경 루프 & 우측 9:16 미리보기 | `hero-trailer.mp4` | `1080×1920` (9:16 세로) / MP4(H.264) 무음 | `public/images/aidrama/hero-trailer.mp4` | 로맨스·반전·감성 장면이 1~2초 간격으로 교차하는 영화 예고편 무드 하이라이트 컷 | - | **권장 재생 시간: 8~12초 (무음 루프)**<br>`Slow cinematic camera push-in on emotional Korean drama character under warm amber streetlight, subtle rain falling, smooth transition into confident close-up gaze, 24fps filmic motion` | `AIDRAMA_CLASS_CONFIG.heroVideoUrl`에 `"/images/aidrama/hero-trailer.mp4"` 입력 |
| **P2** | **02. 장르별 작품 갤러리**<br>01. 설렘을 만드는 로맨스 | `genre-romance.webp` | `1000×1500` (2:3 세로 포스터) | `public/images/aidrama/genre-romance.webp` | 노을빛 가로등 아래 스쳐 지나가는 두 남녀의 설레는 시선, 상하단 제목 여백을 고려한 영화 포스터 구도 | `Korean romance short drama movie poster, two young Korean adults crossing paths under warm twilight streetlights, soft golden rim light, emotional gaze, clean negative space at top and bottom for typography, 35mm film photography, 2:3 vertical poster` | *(선택)* 5~8초 세로 클립 제작 시 `videoUrl` 추가 가능 | `AIDRAMA_GENRE_GALLERY[0].posterUrl`에 경로 입력 |
| **P2** | **02. 장르별 작품 갤러리**<br>02. 통쾌한 사이다 반전극 | `genre-revenge.webp` | `1000×1500` (2:3 세로 포스터) | `public/images/aidrama/genre-revenge.webp` | 유리 빌딩 로비에서 당당히 걸어 나오는 주인공, 명암 대비가 강한 시네마틱 스릴러·반전극 포스터 | `Korean modern revenge drama movie poster, confident Korean woman in tailored dark coat walking away from luxury glass lobby, dramatic chiaroscuro lighting, warm gold highlights and deep charcoal shadows, 2:3 vertical poster` | *(선택)* 5~8초 세로 클립 제작 시 `videoUrl` 추가 가능 | `AIDRAMA_GENRE_GALLERY[1].posterUrl`에 경로 입력 |
| **P2** | **02. 장르별 작품 갤러리**<br>03. 마음을 울리는 감성 드라마 | `genre-emotional.webp` | `1000×1500` (2:3 세로 포스터) | `public/images/aidrama/genre-emotional.webp` | 오후 햇살이 드는 원목 식탁 위 손편지와 따뜻한 차 한 잔, 가족과 치유의 온기가 느껴지는 포스터 | `Warm Korean family healing drama film poster, sunlit wooden table with handwritten letter and ceramic tea cup, nostalgic golden hour light, gentle emotional atmosphere, 35mm cinema still, 2:3 vertical poster` | *(선택)* 5~8초 세로 클립 제작 시 `videoUrl` 추가 가능 | `AIDRAMA_GENRE_GALLERY[2].posterUrl`에 경로 입력 |
| **P2** | **02. 장르별 작품 갤러리**<br>04. 상품이 이야기가 되는 브랜드 필름 | `genre-brand.webp` | `1000×1500` (2:3 세로 포스터) | `public/images/aidrama/genre-brand.webp` | 장인의 공방이나 카페의 고요한 순간을 담은 프리미엄 브랜드 단편 영화 포스터 | `Minimal luxury Korean brand short film poster, artisan ceramic studio at golden hour, warm cream ivory and matte gold palette, quiet craftsmanship storytelling mood, editorial film photography, 2:3 vertical poster` | *(선택)* 5~8초 세로 클립 제작 시 `videoUrl` 추가 가능 | `AIDRAMA_GENRE_GALLERY[3].posterUrl`에 경로 입력 |
| **P1** | **04. 대표 실습 작품 소개**<br>좌측 대표 포스터 | `featured-film-poster.webp` | `1000×1500` (2:3 세로 포스터) | `public/images/aidrama/featured-film-poster.webp` | 실제 수업에서 함께 만드는 대표 숏드라마의 공식 키 비주얼 포스터 | `Cinematic Korean short drama key visual poster, expressive close-up portrait with warm amber key light and deep charcoal backdrop, clean editorial composition, 2:3 vertical ratio` | *(예고편용 `featured-trailer.mp4` 별도 제작 시 `trailerUrl` 연결, 15~30초)* | `AIDRAMA_FEATURED_PROJECT.posterUrl`에 경로 입력 (`isConfirmed: true` 변경) |
| **P3** | **04. 대표 실습 작품 소개**<br>하단 핵심 장면 스틸컷 4컷 | `featured-still-01.webp` ~ `04.webp` | `1280×720` (16:9 가로) | `public/images/aidrama/featured-still-01.webp` | 1컷(3초 후킹 클로즈업), 2컷(오버숄더 갈등), 3컷(반전 클라이맥스), 4컷(여운 엔딩)으로 이어지는 동일 인물의 4장면 | `Korean drama scene still cut, consistent female lead in ivory trench coat, [1: extreme close-up / 2: over-the-shoulder dialogue / 3: dramatic lighting shift / 4: calm confident smile], warm tungsten lighting, 35mm cinema lens, 16:9` | - | `AIDRAMA_FEATURED_PROJECT.stills[0~3].imageUrl`에 입력 |
| **P3** | **05. 제작 과정 시각화**<br>STEP 02 캐릭터 시트 | `character-sheet.webp` | `1280×720` (16:9 가로) | `public/images/aidrama/character-sheet.webp` | 정면·반측면·표정 변화가 나란히 배치된 주인공 캐릭터 일관성 기준 시트 | `Character consistency reference sheet for Korean short drama, front, 3/4, and side profile of the same Korean female lead in tailored ivory coat, neutral cream studio background, clean editorial grid, 16:9` | - | `AIDRAMA_PROCESS_STEPS[1].mediaUrl`에 경로 입력 |
| **P3** | **05. 제작 과정 시각화**<br>STEP 03 스토리보드 | `storyboard.webp` | `1280×720` (16:9 가로) | `public/images/aidrama/storyboard.webp` | 6장면(후킹→갈등→반전→엔딩)이 3×2 그리드로 정리된 스토리보드 이미지 | `Clean 6-panel cinematic storyboard sheet showing close-up, over-the-shoulder, low angle shots of a Korean drama scene, warm film color palette, minimal frame labels, 16:9` | - | `AIDRAMA_PROCESS_STEPS[2].mediaUrl`에 경로 입력 |
| **P1** | **06. 연출 Before & After**<br>비교 02 카메라 구도 (Before) | `directing-before.webp` | `1280×800` (16:10 가로) | `public/images/aidrama/directing-before.webp` | 인물·구도 연출 없이 단조로운 정면 구도로 생성한 비교용 Before 이미지 | `Flat front-facing static AI portrait of Korean woman standing stiffly in center frame, harsh neutral office lighting, no depth of field, uncinematic composition` | - | `AIDRAMA_BEFORE_AFTER[1].beforeImageUrl`에 경로 입력 |
| **P1** | **06. 연출 Before & After**<br>비교 02 카메라 구도 (After) | `directing-after.webp` | `1280×800` (16:10 가로) | `public/images/aidrama/directing-after.webp` | 오버숄더·클로즈업과 얕은 심도, 따뜻한 역광이 적용된 영화적 After 이미지 | `Cinematic over-the-shoulder close-up shot from Korean drama, warm golden rim lighting, shallow depth of field, expressive tension, 35mm film aesthetic` | - | `AIDRAMA_BEFORE_AFTER[1].afterImageUrl`에 경로 입력 |
| **P2** | **07. 전용 제작 스킬 시연**<br>하단 시연 영상 슬롯 | `skill-demo.mp4` | `1280×720` (16:9 가로) / MP4 | `public/images/aidrama/skill-demo.mp4` | Remotion으로 제작한 스킬 입력 → 대본·스토리보드·프롬프트 생성 흐름 시연 | - | **권장 재생 시간: 10~15초 (무음 루프)**<br>아이디어 1줄 입력 후 60초 대본, 캐릭터 프롬프트, 6컷 스토리보드가 순차 생성되는 다크 스튜디오 UI 모션 그래픽 | `AIDRAMA_SKILL_DEMO.demoVideoUrl`에 경로 입력 |
| **P2** | **09. 프리미엄 크리에이터 제작 키트**<br>우측 상단 전체 패키지 대표 이미지 | `toolkit-bundle.webp` | `1280×720` (16:9 가로) | `public/images/aidrama/toolkit-bundle.webp` | 크림 리넨 위 태블릿(스토리보드 화면), 미니멀 워크북 표지, 프롬프트 카드가 놓인 에디토리얼 플랫레이 | `Luxury editorial flat-lay mockup of digital creator toolkit on warm cream linen surface, sleek dark tablet showing drama storyboard, minimalist cream hardcover workbook, matte gold accents, soft studio shadow, 16:9` | - | `AIDRAMA_TOOLKIT_BUNDLE_IMAGE` 상수에 경로 입력 |
