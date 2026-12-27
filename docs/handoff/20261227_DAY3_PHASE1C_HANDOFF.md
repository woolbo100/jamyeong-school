# 자명스쿨 판매 및 교육 운영 시스템 — Phase 1-C (Day 3) 인계 문서

> **작성일**: 2026-12-27  
> **현재 단계**: Day 3 완료 (통합 어드민 메뉴·대시보드·상품·기수/수강권 일괄부여·쿠폰·추천인 API 및 화면 구현)  
> **검증 구분**: 아래 ESLint/TypeScript 통과는 **코드 수준 정적 검증**이며, 실제 런타임/결제/RLS E2E 검증은 통합 테스트 체크리스트에서 별도 수행합니다.

---

## 1. 통합 테스트 필수 체크리스트 (Day 2~7 누적 관리)

- [ ] **PortOne 테스트 결제** (`PORTONE_TEST_MODE=true` 실제 승인 플로우)
- [ ] **결제 금액 위변조 차단** (클라이언트 변조 금액 거부 + `trg_guard_orders_payment_fields` 차단)
- [ ] **중복 결제 및 중복 웹훅 방지** (`payment_webhook_events.dedupe_key` 멱등성)
- [ ] **취소 및 환불 처리** (PG 환불 + 무통장 환불 + `admin_audit_logs` 기록)
- [ ] **수강권 및 원데이 혜택 자동 부여·회수** (결제 시 발급 → 환불 시 `revoked`)
- [ ] **쿠폰 중복 사용 및 동시 요청 검증** (`per_user_limit`, `reserved`/`applied`/`restored`)
- [ ] **일반 회원의 관리자 API 접근 차단** (`/api/admin/**` → `401` / `403 FORBIDDEN_ADMIN_ONLY`)
- [ ] **사용자별 RLS 접근 권한 검증** (비회원/일반회원/타 수강생/관리자 4역할 교차 테스트)
- [ ] **기존 기능 실제 동작 검증** (로그인, 무료 특강 신청, 자명자료실 다운로드)

---

## 2. Day 3 구현 파일 목록

### 어드민 API (`src/app/api/admin/` — 모두 `requireAdminUser()` + `admin_audit_logs` 적용)
* `products/route.ts`, `products/[id]/route.ts` — 상품 조회·등록·수정·판매상태 토글·삭제 보호
* `cohorts/route.ts`, `cohorts/[id]/route.ts` — 기수 조회·등록·수정
* `enrollments/route.ts` — 수강권 조회, 단건 수동 부여, **기존 수강생 이메일 일괄 부여 + 원데이 2회 혜택 동시 부여**, 수강권 회수/복구
* `coupons/route.ts`, `coupons/[id]/route.ts` — 쿠폰 생성·활성/중지
* `partners/route.ts`, `partners/[id]/route.ts` — 추천인/파트너 등록·수수료율·상태 변경

### 어드민 UI (`src/app/admin/` — 자명스쿨 `#181513` / `#F9F6F0` / `#C6A66B` 테마 유지)
* `AdminSidebar.tsx` — 기존 5개 메뉴 유지 + `판매 · 교육 운영` 4개 메뉴 그룹 추가
* `page.tsx`, `AdminDashboardClient.tsx` — 판매중 상품·활성 수강권·누적 결제 매출 요약 카드 추가
* `products/page.tsx`, `products/ProductsClient.tsx`
* `cohorts/page.tsx`, `cohorts/CohortsClient.tsx`
* `coupons/page.tsx`, `coupons/CouponsClient.tsx`
* `partners/page.tsx`, `partners/PartnersClient.tsx`

---

## 3. 향후 통합 운영 기능 확장성 검토 (패들렛 대체 & 교육 일정 달력)

### A. 패들렛 대체 기능 (콘텐츠/자료 페이지 빌더)
* **기존 LMS/자료실 구조로 즉시 재사용 가능한 부분 (~60%)**:
  * 접근 권한 판별: 이미 구축된 `has_cohort_access(cohort_id)` + `user_entitlements` + `jamyung_resources`
  * 파일/자료 저장: 기존 `delivery_assets`, `delivery_asset_versions`, `jamyung-resources` 비공개 버킷
  * 주차별 구조: 기존 `course_modules` → `course_lessons` (`sort_order`, `is_published`)
* **별도 추가 개발이 필요한 부분 (~40%)**:
  * 자유형 블록 페이지 테이블(`content_pages`, `content_blocks`: 텍스트/프롬프트 복사 카드/링크/이미지/PDF/영상 혼합) + 페이지 복제 API + 순서 드래그/이동 UI + 회원/상품별 세분화 권한 매핑
* **예상 추가 소요 시간**: **약 2~3일** (신규 DB 테이블 2~3개 + 어드민 편집기 + 수강생 전용 열람 페이지)

### B. 달력형 교육 일정 관리
* **기존 구조로 재사용 가능한 부분 (~40%)**:
  * 강의(`products`), 기수(`course_cohorts`), 원데이 참석권(`oneday_attendance_benefits`), 신청 링크(`/apply`, `/oneday`)
* **별도 추가 개발이 필요한 부분 (~60%)**:
  * 일정 테이블(`education_schedules`: `event_type` = 정규/무료특강/원데이/보충, `visibility` = 전체공개/수강생전용, `cohort_id`, `product_id`, `starts_at`, `ends_at`, `apply_url`) + 월간 달력 UI(공개용/수강생용) + 관리자 일정 CRUD
* **예상 추가 소요 시간**: **약 1.5~2일**

### C. 기존 7일 일정에 미치는 영향 및 권장 전략
* **영향**: 두 기능을 이번 7일 일정에 무리하게 포함하면 핵심 결제·내강의실·통합 테스트 일정이 **3.5~5일 지연**됩니다.
* **권장**: **기존 7일 일정(Day 1~7)은 결제·수강권·VOD·마이페이지·통합 테스트 완료에 집중**하고, 패들렛 대체 및 교육 달력은 **Phase 5 (별도 승인 후 약 4~5일 추가 스프린트)**로 분리 진행하는 것을 권장합니다.

---

## 4. Day 4 착수 조건
1. Day 3 구현 결과 및 향후 확장(패들렛/달력) 분리 전략 승인
2. Day 4 진행 범위: **주문 관리 어드민(`/admin/orders`)**, 무통장 입금확인/환불 처리 UI, 보충 수강(`makeup_grants`)·원데이 2회 참석 차감 UI, 이메일 Outbox 조회 및 발송 어댑터(테스트/큐 전용)
