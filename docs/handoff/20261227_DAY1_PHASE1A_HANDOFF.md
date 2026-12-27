# 자명스쿨 판매 및 교육 운영 시스템 — Phase 1-A (Day 1) 인계 문서

> **작성일**: 2026-12-27  
> **현재 단계**: Phase 0 완료 / Phase 1-A (Day 1) SQL 설계 및 파일 작성 완료 (**운영 DB 미적용**)  
> **담당 전환**: Antigravity 작업분 → Codex 또는 후속 세션에서 바로 이어받을 수 있도록 작성됨

---

## 1. Supabase 안전성 및 브랜드 분리 검증

| 항목 | 자명스쿨 (`jamyeong-school`) | 백도화 (`buzasun`) | 비고 |
| :--- | :--- | :--- | :--- |
| **Supabase Project ID** | `lzinddboxfxmtvlzbsms` | `gugtulhzhkseurxkenen` | **완전 분리** (별도 프로젝트) |
| **표시 이름 / 리전** | `jamyeong-school` / `ap-northeast-1` | `buzasun` / `ap-northeast-2` | URL/ID 변경 없이 이름만 정리 완료 |
| **운영 상태** | `ACTIVE_HEALTHY` | `ACTIVE_HEALTHY` | 백도화 DB·코드 **무수정** |
| **기존 테이블 보존** | 코인 13개 + 자명스쿨 기본 4개 | 68개 (운영 중) | `pg_cron` 1건(`bitget-btc-trader-paper-trading-15m`)만 `active=false` |
| **로컬/Vercel 관리자 키** | `SUPABASE_SERVICE_ROLE_KEY` (`sb_secret_...`) 등록 완료 | `SUPABASE_SECRET_KEY` | RLS 우회 동작(`profiles_count=2`) 검증 완료 |
| **코인 DB 백업** | `D:\자명스쿨_본사\backups\coin-db-20261227\` | - | `schema_and_metadata.json`, `core_tables_and_auth.json`, `notification_logs.json` |

* **결론**: 기존 `lzinddboxfxmtvlzbsms` 프로젝트를 별도 신규 생성 없이 안전하게 사용 가능하며, 백도화와 데이터·인증·결제가 섞일 위험이 없습니다.

---

## 2. Day 1 작성 파일 목록 (로컬 저장소)

| 파일 경로 | 용도 | 운영 DB 적용 여부 |
| :--- | :--- | :--- |
| `supabase/migrations/20261227_001_commerce_core_and_coupons.sql` | 상품·옵션·묶음·주문·결제·웹훅·클레임·쿠폰·추천인·이메일큐·전달자료 + RLS + 위변조 방지 트리거 | **미적용 (승인 대기)** |
| `supabase/migrations/20261227_002_education_lms_and_benefits.sql` | 기수·수강권·VOD 모듈/차시(`provider + video_id`)·진도율·보충수강·원데이 2회 혜택 + RLS | **미적용 (승인 대기)** |
| `supabase/rollbacks/20261227_rollback_phase1_tables.sql` | Phase 1 신규 테이블/함수만 안전 제거하는 롤백 SQL | 비상용 |
| `docs/handoff/20261227_DAY1_PHASE1A_HANDOFF.md` | 본 인계 및 진행 현황 문서 | - |

---

## 3. 백도화 코드 재사용 범위 (Day 2~4 대상)

* **그대로/최소 수정 재사용 (`C:\Users\SAMSUNG\Desktop\my\my-website\lib\server\`)**:
  * `supabase-admin.ts`, `admin-auth.ts` → Next.js 16 `await cookies()` + `SUPABASE_SERVICE_ROLE_KEY` 맞춤 적용
  * `payment-config.ts`, `portone.ts` → `SERVER_PAYMENT_ENABLED` + `PORTONE_TEST_MODE` 가드 유지
  * `order-prepare-service.ts`, `payment-complete-service.ts`, `payment-webhook-service.ts`, `bank-confirm-service.ts`, `order-refund-service.ts`, `order-claim-service.ts`
  * `coupons-service.ts`, `affiliate-service.ts`, `email-outbox-service.ts`, `email-sender.ts`
* **자명스쿨 신규 구현 (Day 3~6)**:
  * 기수/수강권/보충수강/원데이 2회 혜택 서비스 및 `/admin/cohorts`
  * VOD 추상화 플레이어(`video_provider` + `video_id`) 및 `/my` 내강의실
  * `/mypage` 주문·환불·쿠폰·수강권·원데이 잔여 횟수 통합 뷰

---

## 4. 테이블 관계도 (ER 요약)

* `products` ──(1:N)── `course_cohorts` ──(1:N)── `course_modules` ──(1:N)── `course_lessons` ──(1:N)── `lesson_progress`
* `orders` ──(1:N)── `order_items` / `payments` / `order_claim_requests`
* `orders` ──(승인 시 발급)──▶ `user_entitlements` + `course_enrollments` + `oneday_attendance_benefits` (2회 크레딧)
* `course_enrollments` ──(보충 수강 승인)──▶ `makeup_grants` ──▶ `has_cohort_access(cohort_id)`
* `coupons` ──▶ `user_coupons` ──▶ `coupon_redemptions` (주문 연결)
* `affiliate_partners` ──▶ `affiliate_clicks` / `affiliate_order_commissions`

---

## 5. 다음 단계(Day 2 / Phase 1-B) 착수 조건

1. 사용자께서 `20261227_001_*.sql`, `20261227_002_*.sql` 내용을 검토 후 **운영 DB(`lzinddboxfxmtvlzbsms`) 마이그레이션 실행 승인**
2. (테스트 결제 검증 시) 자명스쿨 `.env.local`에 PortOne **테스트 채널** 키(`PORTONE_TEST_MODE=true`, `SERVER_PAYMENT_ENABLED=true`) 입력
3. Day 2 착수: 서버 코어(`lib/server/*`) 및 결제·주문·취소/환불 API 라우트 이식
