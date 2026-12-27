# 자명스쿨 판매 및 교육 운영 시스템 — Day 7 최종 완료 보고서 및 재사용 자산 가이드

> **작성일**: 2026-12-27  
> **프로젝트**: 자명스쿨 (`jamyeong-school` / `www.jmschool.kr` / Supabase `lzinddboxfxmtvlzbsms`)  
> **운영 안전 원칙 준수**: 실결제 미연결, 실이메일 미발송, 백도화(`gugtulhzhkseurxkenen`) 무수정, 정식 배포 미진행, 운영 DB 테스트 데이터 잔존 **0건** (모든 DB 테스트는 `ROLLBACK` 트랜잭션으로만 수행)

---

## 1. 기능별 검증 상태 분류표 (6대 상태 기준)

| 기능 영역 | 상태 | 검증 근거 / 상세 내용 |
| :--- | :--- | :--- |
| **DB 스키마(32개 테이블) · RLS · 트리거** | **실제 테스트 통과** | `lzinddboxfxmtvlzbsms`에 32개 테이블·32개 RLS 적용 완료. 트랜잭션 롤백 테스트로 `anon` 주문 조회 0건, 일반회원 주문 금액 위변조 차단(`amount_preserved=t`), 원데이 잔여 횟수 음수/초과 차단(`neg_credit_blocked=t`), 수강권 회수 후 차단(`revoked_blocked=t`), 타 기수 차단(`other_B=f`), 보충수강 허용(`makeup_allowed=t`), 관리자 접근 허용(`admin_allowed=t`) 검증 완료 |
| **비로그인 페이지/API 접근 차단** | **실제 테스트 통과** | 로컬 서버(`localhost:3025`)에서 `/my`→`307 /login`, `/mypage`→`307 /login`, `/admin/orders`→`307 /login`, `/api/admin/**`→`401`, `/api/my/progress`→`401`, `/api/downloads/asset/**`→`401` 확인 |
| **전체 프로덕션 빌드 및 비밀 키 격리** | **실제 테스트 통과** | `npm run build` 성공 (`✓ Compiled successfully`, 88/88 페이지 생성). `.next/static/**/*.js` 스캔 결과 `CLIENT_BUNDLE_SECRET_LEAKS=0` |
| **기존 홈페이지 및 로그인·자료실 보존** | **실제 테스트 통과** | `https://www.jmschool.kr` (`/`, `/login`, `/resources`, `/apply`, `/oneday`, `/ebooks`) 모두 `200 OK`, 기존 코인 13개·자명스쿨 4개 테이블 및 백도화 운영 시스템 무변경 |
| **관리자 UI·API (상품/기수/수강권/커리큘럼/쿠폰/추천인/주문/혜택/이메일)** | **정적 검사만 통과** | Day 2~6 신규 작성 파일 전체 ESLint 오류 **0건**, TypeScript 오류 **0건**, `npm run build` 통과 *(실제 브라우저 로그인 세션에서의 E2E 클릭·동시성 부하 테스트는 운영 DB 테스트 데이터 생성 승인 후 또는 스테이징 DB에서 수행 필요)* |
| **수강생 마이페이지(`/mypage`) · 내강의실(`/my`) · VOD 플레이어** | **정적 검사만 통과** | 정적 검사 및 프로덕션 빌드 통과 *(실제 테스트 영상 재생·Signed URL 다운로드 E2E는 테스트 데이터 등록 후 수행 필요)* |
| **PortOne 테스트 결제 · 웹훅 · PG 환불 E2E** | **외부 서비스 설정 대기** | `.env.local`에 `PORTONE_API_KEY`, `PORTONE_API_SECRET`, `NEXT_PUBLIC_PORTONE_STORE_CODE`, `NEXT_PUBLIC_PORTONE_PG_ID`, `SERVER_PAYMENT_ENABLED` 미설정 상태 (`False` 확인). 코드·가드 구현 완료, 키 입력 후 테스트 모드 E2E 검증 필요 |
| **Resend 이메일 자동 발송 워커** | **외부 서비스 설정 대기** | `RESEND_API_KEY`, `EMAIL_FROM` 미설정 (`False`). `email_outbox` 큐 적재 및 어드민 조회/상태 관리 구현 완료 |
| **기존 코드 기술 부채 및 보안 취약점** | **오류 수정 필요 (선택/권장)** | 1) `next.config.ts`의 deprecated `eslint` 키 및 기존 ESLint 2건(`AdminSidebar.tsx`, `admin/page.tsx:101`)<br>2) `npm audit --omit=dev`: `next 16.1.1`(16.4.5+ 패치 권고), `js-yaml`(gray-matter 하위), `nanoid`, `baseline-browser-mapping` 보안 권고 |
| **패들렛 대체 · 교육 달력 · 자료 직접 업로더** | **후속 개발 예정 (Phase 5)** | 기존 7일 범위 외 후속 스프린트(예상 4~5일)로 확정 |

---

## 2. Phase 5 후속 개발 범위 (별도 승인 후 착수)

1. **패들렛 대체 자유형 콘텐츠 페이지** (예상 2~3일): `content_pages`, `content_blocks` 추가 + 기존 `has_cohort_access()`, `user_entitlements`, `delivery_assets` 재사용 + 페이지 복제/권한 관리
2. **교육 일정 달력** (예상 1.5~2일): `education_schedules` 추가 + 정규/특강/원데이/보충 및 공개/수강생 전용 필터 + 기존 `oneday_attendance_benefits` 연동
3. **관리자 수업 자료(PDF·ZIP) 직접 업로드 및 버전 교체 UI** (예상 1~1.5일): `delivery_assets` + `jamyung-resources` 버킷 직접 업로드

---

## 3. 향후 신규 사업(평생교육원 · 인터넷 언론사 등) 재사용 자산 가이드

현재 코드를 범용화 리팩터링하지 않고도 신규 브랜드 구축 시 그대로 복사·재사용할 수 있는 핵심 자산 정리입니다.

### 3-1. 재사용 가능한 공통 코드 경로
* **인증·보안 서버 코어**: `src/lib/server/supabase-admin.ts`, `src/lib/server/admin-auth.ts`, `src/lib/server/payment-config.ts`, `src/middleware.ts`
* **결제·주문·환불·쿠폰·추천인 엔진**: `src/lib/server/portone.ts`, `src/lib/server/coupon-service.ts`, `src/lib/server/order-service.ts`, `src/app/api/orders/**`, `src/app/api/payments/**`, `src/app/api/coupons/**`, `src/app/api/affiliate/**`
* **관리자 프레임워크**: `src/app/admin/layout.tsx`, `AdminSidebar.tsx`, `/admin/products`, `/admin/orders`, `/admin/coupons`, `/admin/partners`, `/admin/emails`, `/admin/cohorts`, `/admin/curriculum`, `/admin/benefits`
* **교육/콘텐츠 전달**: `src/components/classroom/VodPlayer.tsx`, `src/app/api/downloads/asset/[id]/route.ts`, `src/app/my/**`, `src/app/mypage/**`

### 3-2. DB 마이그레이션 및 필수 환경변수
* **마이그레이션 순서**:
  1. `20260906_create_profiles_and_roles.sql` (회원·관리자 역할)
  2. `20261227_001_commerce_core_and_coupons.sql` (상품·주문·결제·쿠폰·추천인·이메일·자료전달)
  3. `20261227_002_education_lms_and_benefits.sql` (기수·수강권·VOD·보충수강·원데이 혜택 — 언론사 등 비교육 사업은 생략 가능)
* **필수 환경변수**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SERVER_PAYMENT_ENABLED`, `PORTONE_TEST_MODE`, `PORTONE_API_KEY`, `PORTONE_API_SECRET`, `NEXT_PUBLIC_PORTONE_STORE_CODE`, `NEXT_PUBLIC_PORTONE_PG_ID`, `RESEND_API_KEY`, `EMAIL_FROM`

### 3-3. 신규 브랜드 구축 시 변경 항목
1. **Supabase 프로젝트 신규 생성** (브랜드별 DB·Auth·Storage 100% 격리)
2. **PG(PortOne) 상점코드/웹훅 및 Resend 발신 도메인 분리**
3. **브랜드 컬러·로고·도메인·약관/환불 정책 문구 교체** (`SiteHeader`, `AdminSidebar`, `layout.tsx`)
4. **인터넷 언론사 확장 시**: `products` (`subscription` 유형 추가) + 기사/콘텐츠 테이블만 얹고 결제·회원·권한·쿠폰·추천인·어드민은 그대로 재사용 가능

---

## 4. 배포 전 필수 조치 및 다음 단계

1. **PortOne 테스트 키 입력 후 브라우저 E2E 검증** (카드 테스트 결제 → 웹훅 → 부분/전액 환불 → 권한 회수)
2. **보안 의존성 업데이트 검토** (`next` 16.4.5+ 및 `npm audit fix` 검토)
3. **스테이징 또는 승인된 테스트 계정으로 PC/모바일 브라우저 육안 점검** 후 정식 배포 승인 진행
