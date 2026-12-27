# 01. 자명스쿨 실제 오픈 준비 · 통합 테스트 · 정식 배포 체크리스트

> **목적**: 핵심 판매·교육 시스템(Day 1~7) 구축 완료 후, **실제 판매 오픈** 전까지 단계별로 점검·승인해야 할 항목을 관리합니다.  
> **원칙**: 실제 PG 계약, 유료 서비스 가입, 운영 DB 변경, 정식 배포는 모두 **대표 승인 후** 진행합니다.

---

## 1. 실제 판매 준비 체크리스트 (Launch Readiness)

### A. 결제 · PG · 이메일 준비
- [ ] 기존 PortOne 계정 내 자명스쿨용 테스트 채널(`PORTONE_TEST_MODE=true`) 확인
- [ ] 백도화 기존 PG 계약의 자명스쿨 공동 사용 가능 여부 확인 (사업자번호·정산계좌·웹훅 분리 여부)
- [ ] 자명스쿨 대표 판매 상품(전자책/원데이/정규과정) 상세페이지 및 가격·환불 정책 확정
- [ ] PG 심사 필수 요소 확인 (사업자정보 푸터, 이용약관 `/terms`, 개인정보처리방침 `/privacy`, 환불규정 `/refund`, 대표 판매 상품 노출)
- [ ] Resend 발신 도메인(`jmschool.kr`) 설정 여부 및 발송 정책 확인

### B. 상품 · 기수 · 기존 수강생 데이터 준비
- [ ] `/admin/products`에 판매 상품 등록 (정규과정, 원데이, 전자책, 제작 도구)
- [ ] `/admin/cohorts`에 모집/진행 중인 기수 등록 (`recruiting` / `upcoming`)
- [ ] `/admin/cohorts`의 **기존 수강생 이메일 일괄 부여** 기능으로 기존 수강생 수강권 + 원데이 2회 혜택 등록
- [ ] `/admin/curriculum`에 기수별 주차(모듈) 및 테스트/실제 VOD(`video_provider + video_id`) 연결
- [ ] `/admin/orders` 무통장입금용 기본 계좌(`bank_accounts`) 등록

---

## 2. 통합 테스트 체크리스트 (정식 오픈 전 필수)

### A. 결제 · 주문 · 환불 E2E (PortOne 테스트 모드)
- [ ] 카드/간편결제 테스트 승인 → `orders` (`결제완료`), `payments` 기록 확인
- [ ] 결제 금액 위변조 시도 → 서버 검증 거부 및 트리거 차단 확인
- [ ] 중복 결제 완료 호출 및 중복 웹훅(`payment_webhook_events`) 멱등성 확인
- [ ] 결제 실패/취소 시 `/checkout/fail` 이동 및 수강권 미부여 확인
- [ ] 무통장입금 신청 → `/order-success` 계좌 안내 → 관리자 입금확인 → 수강권·원데이 2회 혜택 자동 부여
- [ ] 부분 환불(가격 조정: 수강권 유지, 쿠폰 미복원) 및 전액 환불(수강권·미사용 혜택 회수, 쿠폰 유효기간 검증 후 복원)
- [ ] 환불 누적 금액 초과 시도 및 동시 중복 환불 차단 확인

### B. 교육 · 권한 · 보안 (4역할 교차 검증)
- [ ] 비로그인: `/my`, `/mypage`, `/admin/**` → `/login` 리다이렉트, `/api/admin/**` → `401`
- [ ] 일반 회원(미구매): `/api/admin/**` → `403`, 타인 주문/쿠폰/진도 조회 불가, 유료 VOD·자료 차단
- [ ] 수강생 A(1기): 1기 VOD 재생·진도 저장·서명 다운로드(60초 만료) 성공 / 2기 접근 차단
- [ ] 보충 수강생: 허용 기수 접근 가능 / 만료 또는 회수 시 즉시 차단
- [ ] 원데이 2회 혜택: 참석 1회 차감 → 동일 원데이 중복 차감 차단 → 취소 복구 시 잔여 횟수 복원

### C. 기존 기능 및 화면 보존
- [ ] PC 및 모바일 브라우저에서 `/`, `/apply`, `/oneday`, `/ebooks`, `/checkout`, `/mypage`, `/my` 화면 검수
- [ ] 기존 로그인(이메일/구글), 무료 특강 신청, 자명자료실 다운로드 정상 동작
- [ ] 백도화 운영 사이트(`www.baekdohwa.com`) 및 DB(`gugtulhzhkseurxkenen`) 무영향 최종 확인

---

## 3. 정식 배포 체크리스트 (Release Gate)

- [ ] `npm audit --omit=dev` 주요 취약점(`next` 패치 등) 업데이트 여부 결정
- [ ] `npm run build` 성공 및 클라이언트 번들 비밀 키 노출 0건 확인
- [ ] 테스트 주문/테스트 상품 데이터 정리 완료
- [ ] Vercel `jamyeong-school` 운영 환경변수 최종 점검 (`SUPABASE_SERVICE_ROLE_KEY`, PortOne 키, `SERVER_PAYMENT_ENABLED=true`, `PORTONE_TEST_MODE=false`)
- [ ] Git 커밋 및 Vercel Production 배포 후 `https://www.jmschool.kr` 스모크 테스트
- [ ] 문제 발생 시 롤백 경로 확인 (`SERVER_PAYMENT_ENABLED=false` 즉시 차단 + Vercel Instant Rollback)
