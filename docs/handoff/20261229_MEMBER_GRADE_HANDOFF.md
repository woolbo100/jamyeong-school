# 자명스쿨 회원 등급 관리(`profiles.member_grade`) DB 연동 및 E2E 최종 검증 보고서

- **작성일**: 2026-12-29
- **대상 프로젝트**: `c:\Users\SAMSUNG\Desktop\jamyeong-school` (Next.js 16.5.3 / React 19.2.3 / Tailwind CSS v4)
- **대상 Supabase 프로젝트**: `lzinddboxfxmtvlzbsms` (`jamyeong-school`) — **마이그레이션 적용 완료**
- **Git 커밋 및 Vercel 운영 배포**: **보류 (최종 검증 보고 승인 대기)**
- **기존 `profiles.role`, `user_entitlements`, `course_enrollments`, `makeup_grants`, 결제·LMS·보드·달력·챌린지**: **완전 독립 · 무변경**

---

## 1. DB 마이그레이션 및 기존 데이터 보존 확인
- [20261229_004_member_grade.sql](../../supabase/migrations/20261229_004_member_grade.sql) 적용 완료, 전용 롤백 SQL([20261229_rollback_member_grade.sql](../../supabase/rollbacks/20261229_rollback_member_grade.sql)) 준비 완료.
- 기존 회원 3명(관리자 1명 포함)의 정보와 `role = 'admin'` 권한이 그대로 보존되었으며, 3명 모두 기본 등급 `member_grade = 'general'`이 정상 적용됨을 확인했습니다.

---

## 2. 실제 E2E · 보안 · 독립성 · 회귀 검증 결과 (11/11 전 항목 통과)

1. **기존 3명 회원·관리자 보존 + 기본 등급 `general` 적용**: **통과**
2. **신규 회원가입 기본값 (`role=user`, `member_grade=general`)**: **통과**
3. **일반회원 정상 프로필 수정(이름·연락처)**: **통과**
4. **일반회원 직접 DB `UPDATE`/`UPSERT`/`INSERT` 등급·관리자 승격 차단**: `updG=42501`, `updR=42501`, `ups=42501`, `ins=42501` — 4개 경로 모두 DB 트리거(`trg_protect_profile_grade_and_role`)로 차단 **통과**
5. **일반회원의 관리자 등급 변경 API 접근 차단**: `403` **통과**
6. **비회원 자료 권한**: DB RLS(`pub`·`mem`만 조회, `student` 비노출) / 다운로드 API(`pub=200`, `mem=401`, `stu=401`) **통과**
7. **일반회원 자료 권한**: DB RLS(`pub`·`mem`만 조회, `student` 비노출) / 다운로드 API(`pub=200`, `mem=200`, `stu=403`) **통과**
8. **관리자 정회원 승격 → 정회원 자료 RLS·다운로드 허용 & Signed URL 만료시간**: 승격 직후 `student` 자료 RLS 노출 + 다운로드 `200`(`%PDF-1.4` 확인) + Signed URL JWT `exp - iat = 300초(5분)` 확인 **통과**
9. **독립성 교차 검증 (정회원 승격 상태에서도 미구매 유료상품·타 기수 콘텐츠 차단)**:
   - 미구매 `delivery_assets` 다운로드 → `403`
   - 타 기수 `content_boards` → `403`
   - 타 기수 `challenges` → `403`
   - 타 기수 `education_schedules` → 미노출(`false`) **통과**
10. **정회원 회수 즉시 차단 및 감사 로그 2건 기록**:
    - 회수 직후 DB RLS(`student` 자료 비노출) + 다운로드 API `403` 즉시 차단.
    - 검증 과정에서 `admin_audit_logs` 실제 컬럼명(`actor_user_id`, `target_table`, `detail`) 불일치를 발견·수정 후 재검증하여 `member.grade_grant` / `member.grade_revoke` 2건 정상 기록 확인 **통과**
11. **기존 결제·LMS·자료실·보드·달력·챌린지·회원관리 회귀 테스트 (12개 경로)**: **통과**

### 테스트 데이터 정리 확인
- 최종 DB 건수: `profiles=3 (admins=1)`, `jamyung_resources=0`, `content_boards=0`, `challenges=0`, `education_schedules=0`, `storage.objects=0` (기존 운영 데이터 100% 보존).

---

## 3. 배포 전 추가 보안 보완·실검증 및 미검증 항목

- **자료실 내부 `file_path` 비노출 보완 완료**: [resources/page.tsx](../../src/app/resources/page.tsx) 및 [resources/[slug]/page.tsx](../../src/app/resources/[slug]/page.tsx)에서 클라이언트 전달 시 내부 스토리지 `file_path`를 제거(`''`)하여 비회원·클라이언트 HTML에 파일 경로가 노출되지 않도록 차단.
- **Signed URL 300초 실제 만료 실검증 완료**: 발급 직후 `HTTP 200` → **실제 303초 경과 후 `HTTP 400` 차단** 실검증 완료 (임시 테스트 파일 정리 완료).
- **알려진 Signed URL 회수 지연 범위**: 정회원 권한 회수 즉시 DB RLS와 신규 Signed URL 재발급은 차단되지만, 회수 직전에 이미 발급된 Signed URL은 무상태 토큰 특성상 남은 유효시간(최대 300초 = 5분) 동안만 유효.
- **미검증 항목**:
  - 로그인 상태의 관리자 회원관리 화면(`/admin/members`) 등급 필터·버튼 클릭의 실제 브라우저 상세 사용성 검수 (대표자 직접 검수 예정).

---

## 4. 다음 단계 (별도 승인 대기)
- 위 최종 검증 보고 승인 시 회원 등급 관련 파일만 선별해 **Git 커밋 및 Vercel 운영 배포**를 진행하며, 이로써 신규 기능 개발을 최종 마무리합니다.
