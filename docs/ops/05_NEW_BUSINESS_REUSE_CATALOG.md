# 05. 신규 사업(평생교육원 · 인터넷 언론사 등) 재사용 가능 기능 목록

> **목적**: 현재 자명스쿨 코드를 불필요하게 범용화 리팩터링하지 않고도, 향후 신규 브랜드·사업 구축 시 검증된 모듈을 빠르게 복제·재사용할 수 있도록 자산을 정리합니다.

---

## 1. 사업 유형별 재사용 매트릭스

| 모듈 영역 | 핵심 파일 경로 (`jamyeong-school`) | 평생교육원 | 인터넷 언론사 | 비고 |
| :--- | :--- | :---: | :---: | :--- |
| **회원 · 관리자 인증 코어** | `src/lib/server/supabase-admin.ts`, `admin-auth.ts`, `src/middleware.ts`, `SiteHeader.tsx` | ✅ 그대로 재사용 | ✅ 그대로 재사용 | `profiles.role = 'admin'` 표준 |
| **결제 · 주문 · 부분/전액 환불** | `src/lib/server/payment-config.ts`, `portone.ts`, `order-service.ts`, `src/app/api/orders/**`, `src/app/api/payments/**` | ✅ 그대로 재사용 | ✅ 유료 구독/기사 결제 재사용 | `SERVER_PAYMENT_ENABLED` / `PORTONE_TEST_MODE` 가드 포함 |
| **쿠폰 · 추천인(파트너)** | `src/lib/server/coupon-service.ts`, `src/app/api/coupons/**`, `src/app/api/affiliate/**`, `/admin/coupons`, `/admin/partners` | ✅ 그대로 재사용 | ✅ 구독 프로모션/제휴 재사용 | 서버 검증 + 위변조 차단 |
| **관리자 대시보드 · 감사 로그** | `src/app/admin/layout.tsx`, `AdminSidebar.tsx`, `/admin/orders`, `/admin/products`, `/admin/emails` | ✅ 그대로 재사용 | ✅ 기사/구독 관리 메뉴로 확장 | `admin_audit_logs` 자동 기록 |
| **디지털 파일 서명 다운로드** | `src/app/api/downloads/asset/[id]/route.ts`, `delivery_assets` | ✅ 교재/PDF 재사용 | ✅ 리포트/특집호 PDF 재사용 | 60초 만료 Signed URL + 다운로드 로그 |
| **기수 · 수강권 · VOD · 보충/원데이 혜택** | `src/components/classroom/VodPlayer.tsx`, `/my`, `/mypage`, `/admin/cohorts`, `/admin/curriculum`, `/admin/benefits` | ✅ 핵심 LMS 재사용 | ➖ 생략 (기사/카테고리 테이블로 대체) | 외부 스트리밍 추상화 구조 |

---

## 2. 신규 브랜드 독립 구축 체크리스트 (데이터 혼용 방지)

1. **Supabase 프로젝트 완전 분리**: 신규 브랜드마다 별도 Supabase 프로젝트 생성 후 `20260906_create_profiles_and_roles.sql` → `20261227_001_commerce_core_and_coupons.sql` (교육 사업이면 `002` 추가) 순차 적용
2. **결제(PortOne)·이메일(Resend) 분리**: 신규 사업자 기준 PG 가맹점/웹훅 및 발신 도메인 별도 설정
3. **브랜드 UI 교체**: 로고·컬러 토큰·도메인·약관(`/terms`, `/privacy`, `/refund`)만 신규 브랜드에 맞게 교체
4. **배포 검증**: `npm run build` 통과, 클라이언트 번들 비밀 키 노출 0건 확인, 4역할 RLS 검증 후 오픈
