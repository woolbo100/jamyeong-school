# 자명스쿨 판매 및 교육 운영 시스템 — Phase 3-A (Day 5) 인계 문서

> **작성일**: 2026-12-27  
> **현재 단계**: Day 5 완료 (부분 환불 정책 반영 + 판매 페이지 DB 연결 + `/checkout`, `/order-success`, `/checkout/fail` + 추천인 추적)  
> **신규 DB 변경**: 없음 (기존 Day 2 스키마만으로 부분 환불 및 판매 연동 100% 구현)

---

## 1. 부분 환불 정책 반영 결과 (DB 스키마 무변경)

* `src/lib/server/order-service.ts` (`cancelOrRefundOrder`):
  * 관리자 입력 환불 금액(`refundAmount`) 및 사유(`reason`), 수강권 회수 여부(`revokeEntitlements`) 지원
  * `payments.cancel_amount` 누적 합산 + 낙관적 동시성 잠금(`eq('cancel_amount', alreadyRefunded)`)으로 결제 금액 초과 및 동시 중복 환불 차단
  * 수강권/미사용 교육 혜택은 관리자 선택(`revokeEntitlements`)에 따라 유지 또는 회수, 이미 사용한 `oneday_attendance_logs`는 삭제하지 않음
  * 부분 환불 시 쿠폰 자동 복원 금지 / 전액 환불 시 쿠폰 유효기간·보관 여부 검증 후 복원
  * 전액·부분 환불 및 권한 변경 내역을 `admin_audit_logs`에 상세 기록
* `src/app/admin/orders/OrdersClient.tsx`: 환불 금액·사유·수강권 회수 여부 선택 모달 적용

---

## 2. 판매 페이지 및 체크아웃 구현 파일

* **공개 API**:
  * `src/app/api/products/route.ts` — 활성 상품 + 모집/예정 기수 조회
  * `src/app/api/affiliate/track/route.ts` — 활성 추천인 코드 검증 + `affiliate_clicks` 기록 + `jm_ref` HttpOnly 쿠키 설정
* **서버 검증 보강 (`src/lib/server/order-service.ts`)**:
  * 신청 종료 기수(`COHORT_CLOSED`) 및 정원 초과 기수(`COHORT_FULL`) 서버 차단
  * 활성 파트너 코드만 반영하여 위변조 추천인 코드 무시
* **판매 페이지 연결 (기존 디자인/문구 100% 보존)**:
  * `src/components/commerce/LiveCatalogStrip.tsx` (DB에 활성 상품이 등록되었을 때만 표시)
  * `src/app/ebooks/page.tsx`, `src/app/apply/page.tsx`, `src/app/oneday/page.tsx` 연결
* **결제 흐름 페이지 (PC/모바일 반응형)**:
  * `src/app/checkout/page.tsx`, `src/app/checkout/CheckoutClient.tsx` (쿠폰 적용, 추천인 추적, PortOne 테스트 결제 + 무통장입금 신청)
  * `src/app/order-success/page.tsx`, `src/app/checkout/fail/page.tsx`

---

## 3. PortOne 테스트 키 설정 안내 (로컬 테스트 시)

실제 브라우저에서 PortOne 테스트 결제를 실행하려면 `.env.local`에 아래 변수를 직접 입력해 주세요(Git 커밋/문서 기록 금지):
* `SERVER_PAYMENT_ENABLED=true`
* `PORTONE_TEST_MODE=true`
* `NEXT_PUBLIC_PORTONE_STORE_CODE=<PortOne 테스트 가맹점 식별코드>`
* `NEXT_PUBLIC_PORTONE_PG_ID=<PortOne 테스트 PG 채널 ID>`
* `PORTONE_API_KEY=<PortOne REST API Key>`
* `PORTONE_API_SECRET=<PortOne REST API Secret>`

---

## 4. Day 6 착수 조건
1. Day 5 결과 확인 후 승인
2. Day 6 진행 범위: **수강생 마이페이지(`/mypage` — 주문·취소/환불 요청·쿠폰·수강권·원데이 잔여 2회 현황) + 내강의실(`/my` — 기수별 VOD 플레이어 `video_provider + video_id` 추상화, 강의자료/도구 다운로드, 보충 수강 열람, 진도율 저장)**
