# 02. PortOne 및 PG 결제 설정 가이드 (자명스쿨)

> **보안 원칙**: 모든 API Key / Secret 값은 로컬 `.env.local`과 Vercel Environment Variables에만 입력하며, **소스코드·Git 저장소·문서·채팅창에 절대 기록하지 않습니다.**

---

## 1. 백도화 기존 PortOne · PG 계약 재사용 가능 여부 정리

| 구분 | 확인 사항 | 자명스쿨 적용 가이드 |
| :--- | :--- | :--- |
| **테스트 결제 (개발·검증)** | 기존 PortOne 계정 내 테스트 채널 사용 가능 | 신규 계약 없이 기존 계정의 테스트 PG 채널로 `PORTONE_TEST_MODE=true` 설정 후 결제·취소·환불 전체 검증 가능 |
| **실결제 · 정산 분리** | **동일 사업자**인 경우 기존 PortOne 계정 내에 자명스쿨용 **별도 PG 채널** 추가 가능 여부 확인 필요<br>**별도 사업자**인 경우 자명스쿨 사업자로 신규 PG 가맹점 심사 필요 | PortOne V1은 **가맹점 식별코드(`imp...`) 1개당 웹훅 URL 1개**가 기본이므로, 백도화(`www.baekdohwa.com/api/payments/webhook`)와 충돌하지 않도록 실결제 전 **웹훅 분리 또는 별도 가맹점/채널 구조**를 확정해야 함 |
| **DB·주문 데이터 분리** | Supabase 프로젝트가 이미 완전 분리됨 (`lzinddboxfxmtvlzbsms` vs `gugtulhzhkseurxkenen`) | 주문번호 접두사도 자명스쿨 전용(`JM-...`)으로 분리되어 혼선 방지 |

---

## 2. 자명스쿨 필수 결제 환경변수 목록

| 환경변수명 | 노출 범위 | 테스트 단계 권장값 | 설명 |
| :--- | :--- | :--- | :--- |
| `SERVER_PAYMENT_ENABLED` | 서버 전용 | `true` (테스트 시) / `false` (점검 시) | 결제/주문 API 전체 스위치 (비상 시 `false`로 즉시 차단) |
| `PORTONE_TEST_MODE` | 서버 전용 | `true` | `false`로 명시 변경 전까지 항상 테스트 주문(`is_test=true`)으로 기록 |
| `PORTONE_API_KEY` | 서버 전용 | PortOne REST API Key | 서버 결제 조회·환불 토큰 발급용 |
| `PORTONE_API_SECRET` | 서버 전용 | PortOne REST API Secret | 서버 전용 비밀 키 (절대 `NEXT_PUBLIC_` 금지) |
| `NEXT_PUBLIC_PORTONE_STORE_CODE` | 브라우저 공개 | `imp...` 가맹점 식별코드 | `window.IMP.init()` 초기화용 |
| `NEXT_PUBLIC_PORTONE_PG_ID` | 브라우저 공개 | 예: `html5_inicis.INIpayTest` | 테스트/운영 PG 채널 식별자 |

---

## 3. PG 심사 및 실결제 전환 전 준비 항목

1. **웹사이트 필수 표기**: 하단 푸터의 상호, 대표자명, 사업자등록번호, 통신판매업신고번호, 주소, 고객센터 연락처 확인
2. **정책 페이지 점검**: `/terms`(이용약관), `/privacy`(개인정보처리방침), `/refund`(환불규정 — 강의/전자책/원데이별 기준)
3. **대표 상품 등록**: PG 심사 담당자가 실제 가격과 결제 화면(`/checkout`)을 확인할 수 있도록 대표 상품 1~3건 활성화
4. **웹훅 URL 등록**: 실결제 전환 시 PortOne 콘솔에 `https://www.jmschool.kr/api/payments/webhook` 등록
5. **실결제 전환 승인**: 테스트 완료 및 대표 승인 후 `PORTONE_TEST_MODE=false` + 운영 PG 채널 ID로 교체
