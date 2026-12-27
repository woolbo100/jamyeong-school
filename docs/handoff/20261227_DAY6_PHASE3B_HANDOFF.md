# 자명스쿨 판매 및 교육 운영 시스템 — Phase 3-B (Day 6) 인계 문서

> **작성일**: 2026-12-27  
> **현재 단계**: Day 6 완료 (수강생 마이페이지 `/mypage`, 내강의실 `/my` + VOD 추상화 플레이어, 서명 다운로드 API, 학습 진도 API, 관리자 커리큘럼·VOD 관리 `/admin/curriculum`)  
> **신규 DB 변경**: 없음

---

## 1. Day 6 구현 파일 목록

### 보안 API
* `src/app/api/downloads/asset/[id]/route.ts` — 비공개 자료/전자책/강의자료 서명 다운로드 (비로그인 `401`, 미구매/타 기수/환불 회수 회원 `403`, 권한자만 **60초 만료 Signed URL** 발급 + `download_link_logs` 기록)
* `src/app/api/my/progress/route.ts` — 본인 차시 학습 진도 저장 (비로그인 `401`, 미수강 기수 `403`, 본인 `lesson_progress`만 갱신)
* `src/app/api/admin/curriculum/route.ts` — 기수별 주차(모듈) 및 차시/VOD 등록·수정·공개 토글·순서 관리 (`requireAdminUser()` + `admin_audit_logs`)

### 수강생 화면
* `src/components/classroom/VodPlayer.tsx` — `video_provider` (`youtube_unlisted`, `vimeo`, `cloudflare_stream`, `direct_url`, `custom`) + `video_id` 추상화 플레이어
* `src/app/my/page.tsx`, `src/app/my/ClassroomClient.tsx` — 내강의실 (활성 수강권 + 보충 수강 기수만 표시, 주차별 커리큘럼, VOD 재생, 수업 자료 서명 다운로드, 진도율 저장)
* `src/app/mypage/page.tsx`, `src/app/mypage/MypageClient.tsx` — 주문/결제 내역, 취소·환불 요청, 구매 디지털 상품 다운로드, 보유 쿠폰, 수강 중 기수, 보충 수강, 원데이 잔여 횟수, 수강생 카페 링크

### 관리자 화면
* `src/app/admin/curriculum/page.tsx`, `src/app/admin/curriculum/CurriculumClient.tsx`
* `src/app/admin/AdminSidebar.tsx` — `커리큘럼·VOD 관리` 메뉴 추가

---

## 2. 영상 제공자별 보안 방식 및 한계 분석

| 제공자 (`video_provider`) | 재생 방식 | 보안 수준 및 한계 |
| :--- | :--- | :--- |
| **`youtube_unlisted`** | `youtube-nocookie.com/embed/{id}` | **한계**: 수강생이 링크를 외부로 공유하면 비수강생도 직접 재생 가능. 무료 특강/테스트/초기 녹화본에 적합. |
| **`vimeo`** | `player.vimeo.com/video/{id}?dnt=1` | **중간**: Vimeo 유료 설정 시 **도메인 제한(`jmschool.kr`에서만 임베드 허용)** 가능. 링크 직접 유출 차단 효과 높음. |
| **`cloudflare_stream`** | `iframe.videodelivery.net/{id}` | **높음**: 향후 Signed Token(시간 제한 JWT) 발급 API만 `VodPlayer`에 연결하면 계정당 재생 제한 및 유출 방지 가능. |
| **`direct_url`** | HTML5 `<video controlsList="nodownload">` | **테스트용**: `nodownload`는 브라우저 UI만 숨기므로 테스트 영상 검증용으로만 사용하고, 유료 대량 영상은 외부 스트리밍 권장. |
| **`custom`** | 외부 실습 도구/노션/링크 버튼 | 외부 서비스 자체 권한 정책을 따름. |

---

## 3. 관리자 콘텐츠 운영 범위 & 추가 개발 필요 항목

* **현재 구현 완료 (코드 수정 없이 가능)**: 기수별 주차(모듈) 생성·공개/비공개·순서 지정, 차시별 VOD 제공자/영상 ID·외부 실습 링크 등록·공개/비공개, 기수 수강권 및 보충 수강 연결.
* **추가 개발 권장 (Phase 5 연계, 예상 1~1.5일)**:
  * 어드민에서 수업 자료 PDF/ZIP 파일을 `delivery_assets` + `jamyung-resources` 버킷으로 직접 업로드·버전 교체하는 전용 업로더 UI (현재는 기존 `/admin/resources` 업로드 구조와 분리되어 있음)
  * 차시 순서 드래그 앤 드롭(현재는 `sort_order` 숫자 입력 방식)

---

## 4. Day 7 통합 테스트 계획

1. **런타임 API 권한 테스트**: 비로그인(`401`), 일반 회원(`403`), 관리자(`200`) 교차 검증
2. **RLS & 데이터 격리 검증**: 타인 주문·쿠폰·진도·타 기수 VOD 접근 차단
3. **주문·무통장·부분/전액 환불·수강권/원데이 혜택 E2E**: 테스트 데이터 생성 → 입금확인 → 권한 자동 부여 → 원데이 차감/중복차감 차단 → 부분 환불(권한 유지) → 전액 환불(권한 회수/쿠폰 복원) → 테스트 데이터 정리
4. **전체 빌드(`npm run build`) 및 기술 부채 점검**: 기존 ESLint 2건(`AdminSidebar.tsx`, `admin/page.tsx`) 및 기존 `tsc` 3건(`next.config.ts`, `DownloadsClient.tsx`, `EditResourceClient.tsx`) 영향 확인
