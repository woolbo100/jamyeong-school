# 자명스쿨 판매 및 교육 운영 시스템 — Phase 2-B (Day 4) 인계 문서

> **작성일**: 2026-12-27  
> **현재 단계**: Day 4 완료 (주문·매출 관리, 무통장 입금확인·환불 동시성 보강, 보충 수강·원데이 2회 혜택 차감/복구, 이메일 Outbox 관리 구현)  
> **검증 구분**: 정적 검사(ESLint / TypeScript) 통과는 코드 수준 검증이며, 실제 런타임·동시성·결제·RLS 검증은 Day 7 통합 테스트에서 수행합니다.

---

## 1. Day 4 구현 파일 목록

### API (`src/app/api/admin/` — 전부 `requireAdminUser()` + `admin_audit_logs` 적용)
* `orders/route.ts`, `orders/[id]/route.ts` — 주문 상태/검색 조회 및 상세(항목·결제·클레임) 조회
* `benefits/makeup/route.ts` — 동일 과정 + 보충 허용 기수 검증 후 보충 수강 부여·상태 변경
* `benefits/oneday/route.ts` — 원데이 2회 혜택 부여·참석 차감(`use`)·취소 복구(`restore`)·회수(`revoke`)
  * 동일 원데이 중복 차감 방지 (`oneday_attendance_logs` 검사)
  * 낙관적 동시성 검증 (`eq('used_credits', currentUsed)` + DB `CHECK (used_credits <= total_credits)`)으로 잔여 횟수 음수 차단
* `emails/route.ts` — `email_outbox` 조회 및 상태(`pending`/`cancelled`) 관리 *(실제 외부 발송 차단 상태 유지)*

### 서버 코어 보강 (`src/lib/server/order-service.ts`)
* `confirmBankTransferDeposit`: `.neq('payment_status', '결제완료')` 원자적 잠금으로 중복 입금 확인 차단
* `cancelOrRefundOrder`: `.eq('payment_status', order.payment_status)` 원자적 잠금으로 중복 환불 차단

### 어드민 UI (`src/app/admin/`)
* `orders/page.tsx`, `orders/OrdersClient.tsx`
* `benefits/page.tsx`, `benefits/BenefitsClient.tsx`
* `emails/page.tsx`, `emails/EmailsClient.tsx`
* `AdminSidebar.tsx` — `주문 · 매출 관리`, `보충·원데이 혜택`, `이메일 Outbox` 메뉴 추가

---

## 2. 정책 확인 필요 사항 (임의 결정 보류)

1. **부분 환불 정책**: 현재 코드는 **전액 환불 시** 수강권(`course_enrollments`)·원데이 혜택(`oneday_attendance_benefits`) 회수 및 쿠폰 복원을 자동 처리합니다. **부분 환불(예: 1강 수강 후 일부 환불)** 허용 여부와 그 경우 수강권·원데이 잔여 횟수 처리 기준을 확정해 주셔야 합니다.
2. **외부 PG 환불 vs 내부 DB 불일치 시 복구**: 외부 PG 환불 성공 직후 내부 DB 오류 발생 시 자동 재시도 대신 `admin_audit_logs` 기록 + 관리자 수동 정합성 확인(재처리) 절차를 기본으로 합니다.

---

## 3. 기술 부채 목록 (기존 코드 ESLint 오류)

* `src/app/admin/AdminSidebar.tsx` — `SidebarContent`가 컴포넌트 내부에서 선언됨 (`react-hooks/static-components`)
* `src/app/admin/page.tsx:101` — 기존 다운로드 매핑 코드의 `any` 타입 (`@typescript-eslint/no-explicit-any`)
* *(원칙에 따라 지금 리팩터링하지 않고, Day 7 최종 빌드/통합 테스트 시 빌드 차단 여부 확인 후 최소 수정 제안)*

---

## 4. Phase 5 확정 로드맵 (7일 완료 후 별도 승인 착수)

* **패들렛 대체 시스템** (예상 2~3일): `course_modules`·`delivery_assets`·`has_cohort_access()` 재사용 + 자유형 블록 페이지
* **교육 일정 달력** (예상 1.5~2일): `course_cohorts`·`products`·`oneday_attendance_benefits`와 바로 연결 가능 (`oneday_product_id` 컬럼 이미 확보)

---

## 5. Day 5 착수 조건
1. Day 4 결과 및 부분 환불 정책 방향 확인
2. Day 5 진행 범위: **판매 페이지(`/ebooks`, `/apply`, `/oneday`) DB 연동 + `/checkout` 및 `/order-success` (쿠폰·추천인 적용, 테스트 결제/무통장 신청 UI)**
