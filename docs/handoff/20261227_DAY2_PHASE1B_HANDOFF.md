# 자명스쿨 판매 및 교육 운영 시스템 — Phase 1-B (Day 2) 인계 문서

> **작성일**: 2026-12-27  
> **현재 단계**: Day 2 완료 (DB 마이그레이션 001/002 적용·검증 + 결제/주문/무통장/환불/쿠폰 서버 코어 및 API 구현)  
> **배포 상태**: 로컬 개발 환경 구현 완료 (**정식 배포 미진행 — 승인 대기**)

---

## 1. DB 마이그레이션 적용 결과 (`lzinddboxfxmtvlzbsms`)

* `20261227_001_commerce_core_and_coupons.sql`: 24개 테이블 생성 및 RLS 24개 전체 활성화 완료
* `20261227_002_education_lms_and_benefits.sql`: 8개 테이블 생성 및 RLS 8개 전체 활성화 완료 (`has_cohort_access()` 포함)
* 위변조 방지 트리거 `trg_guard_orders_payment_fields` (`orders` 테이블) 활성화 확인 (`tgenabled = 'O'`)
* 기존 코인 13개 테이블, 자명스쿨 기본 4개 테이블, 백도화 운영 프로젝트(`gugtulhzhkseurxkenen`) 무변경 확인

---

## 2. Day 2 구현 파일 목록

### 서버 코어 (`src/lib/server/`)
* `supabase-admin.ts` — `SUPABASE_SERVICE_ROLE_KEY` 기반 관리자 클라이언트 + Next.js 16 `await cookies()` 세션 검증
* `admin-auth.ts` — `requireAdminUser()` (`profiles.role === 'admin'` 서버 검증)
* `payment-config.ts` — `SERVER_PAYMENT_ENABLED`, `PORTONE_TEST_MODE` 안전 가드 (기본값 테스트 모드)
* `portone.ts` — PortOne V1 토큰 캐시, 결제 조회(`fetchPortOnePayment`), 환불(`cancelPortOnePayment`)
* `coupon-service.ts` — 쿠폰 검증 및 할인 계산 (`fixed`/`percent`, 상한액, 최소금액, 상품/유형 제한, 회원별 한도)
* `order-service.ts` — 주문 사전 생성(`prepareOrder`), PortOne 금액 검증(`completePortOnePayment`), 웹훅 멱등 처리(`handlePortOneWebhook`), 무통장입금 확인(`confirmBankTransferDeposit`), 취소·환불(`cancelOrRefundOrder` — 수강권/원데이혜택/쿠폰 자동 회수·복원 + `email_outbox` 큐 적재)

### API 라우트 (`src/app/api/`)
* `POST /api/coupons/validate`
* `POST /api/orders/prepare`
* `POST /api/payments/complete`
* `POST /api/payments/webhook`
* `POST /api/orders/claims`
* `POST /api/admin/orders/[id]/confirm-deposit`
* `POST /api/admin/orders/[id]/refund`

---

## 3. Day 3 착수 조건

1. 사용자께서 Day 2 결과 검토 후 **Day 3 (상품·기수·쿠폰·추천인 어드민 UI/API)** 진행 승인
2. 테스트 결제를 브라우저에서 직접 실행하려면 `.env.local`에 PortOne 테스트 키(`PORTONE_API_KEY`, `PORTONE_API_SECRET`, `NEXT_PUBLIC_PORTONE_STORE_CODE`, `NEXT_PUBLIC_PORTONE_PG_ID`, `SERVER_PAYMENT_ENABLED=true`, `PORTONE_TEST_MODE=true`) 추가
