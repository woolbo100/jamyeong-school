# 자명스쿨 교육 일정 달력(Phase 5-B) DB 연동 및 E2E 최종 검증 보고서

- **작성일**: 2026-12-29
- **대상 프로젝트**: `c:\Users\SAMSUNG\Desktop\jamyeong-school` (Next.js 16.5.3 / React 19.2.3 / Tailwind CSS v4)
- **대상 Supabase 프로젝트**: `lzinddboxfxmtvlzbsms` (`jamyeong-school`) — **신규 2개 테이블 및 RLS 정책 적용 완료**
- **백도화(`gugtulhzhkseurxkenen`) 영향**: 없음 (완전 분리, 무변경)
- **Vercel 운영 배포 / 상단 메인 메뉴(`SiteHeader.tsx`)**: **미배포 · 미변경 (별도 승인 대기)**

---

## 1. 사전 안전 점검 및 DB 마이그레이션 결과

1. **대상 DB 및 충돌 확인**: `lzinddboxfxmtvlzbsms`에서 `education_schedules`, `education_schedule_links`가 미존재(`null`)함을 확인하고, 기존 함수 `public.is_admin()` 및 `public.has_cohort_access(uuid)`와 기존 테이블(`products`, `course_cohorts`, `course_enrollments`, `makeup_grants`, `profiles`)의 무결성을 사전 점검했습니다.
2. **독립 테스트 DB 여부**: Supabase 브랜치 목록이 비어 있고(`branches: []`) 로컬 Supabase CLI가 미설치 상태여서 별도 테스트 DB 분기 대신, 기존 테이블·데이터를 일절 건드리지 않는 **신규 테이블 2개 추가 전용 마이그레이션**([20261229_001_education_schedules.sql](../../supabase/migrations/20261229_001_education_schedules.sql))과 전용 롤백 파일([20261229_rollback_education_schedules.sql](../../supabase/rollbacks/20261229_rollback_education_schedules.sql))을 확인한 뒤 적용했습니다.
3. **RLS 활성화 및 정책 확인**:
   - `public.education_schedules`: `rls_enabled = true` (`schedules_select_policy`, `schedules_admin_all`)
   - `public.education_schedule_links`: `rls_enabled = true` (`schedule_links_select_policy`, `schedule_links_admin_all`)
4. **API/DB 권한 일치 보완**: [src/app/api/schedules/route.ts](../../src/app/api/schedules/route.ts)에서 `course_enrollments`와 `makeup_grants` 조회 시 `valid_from <= now()` 조건을 추가해 DB `has_cohort_access()` 함수와 100% 동일한 기준으로 검증하도록 보완 후 `npm run build`(92/92 페이지) 재빌드 완료했습니다.

---

## 2. 실제 E2E · 권한 · RLS · KST 경계 검증 결과 (전 항목 통과)

### A. CRUD 및 복제 · 관리자 보호 검증
| 검증 항목 | 결과 | 근거 |
|---|---|---|
| 비로그인 관리자 API 차단 | **통과** | `GET /api/admin/schedules` → `401` |
| 일반회원 관리자 API 차단 | **통과** | `GET /api/admin/schedules` → `403 FORBIDDEN_ADMIN_ONLY` |
| 일정 등록 (`POST`) | **통과** | 5건 정상 등록 + 분리 테이블(`education_schedule_links`) 동시 저장 |
| 일정 수정 (`PATCH`) | **통과** | 제목 수정 `200 OK` 반영 확인 |
| 일정 복제 (`+7일 KST`) | **통과** | `2026-12-10 19:00 KST` → `2026-12-17 19:00 KST` 정상 복제 |
| 일정 삭제 (`DELETE`) | **통과** | `DELETE /api/admin/schedules/[id]` → `200 OK`, DB 잔존 행 `0건` 확인 |

### B. 6개 역할별 API 응답 및 DB 직접 조회(RLS) 접근 권한 검증
테스트 일정 구성:
- `S1` / `S1_DUP`: 공개 달력 + 공개 링크 (`free_class`)
- `S2`: 공개 달력 + 로그인 회원 전용 링크 (`oneday`)
- `S3`: 공개 달력 + A기수 전용 링크 (`regular`, `cohortA`)
- `S4`: A기수 비공개 달력 + A기수 전용 링크 (`makeup`, `cohortA`, `2026-12-31 23:30 KST`)
- `S5`: 공개 달력 + 링크 비공개(`none`) (`regular`, `2027-01-01 00:30 KST`)

| 역할 | `/api/schedules` 노출 일정 | `/api/schedules` 접속 링크 허용 | DB 직접 조회(`education_schedule_links` RLS) | 판정 |
|---|---|---|---|---|
| **비회원 (`anon`)** | `S1, S1_DUP, S2, S3` (`S4` 차단) | `S1, S1_DUP` (`S2, S3`는 `null` + `restricted=true`) | `S1, S1_DUP`만 반환 | **통과** |
| **일반회원 (`member`)** | `S1, S1_DUP, S2, S3` (`S4` 차단) | `S1, S1_DUP, S2` (`S3` 차단) | `S1, S1_DUP, S2`만 반환 | **통과** |
| **타 기수 수강생 (`cohortB`)** | `S1, S1_DUP, S2, S3` (`S4` 차단) | `S1, S1_DUP, S2` (`S3` 차단) | `S1, S1_DUP, S2`만 반환 | **통과** |
| **해당 기수 수강생 (`cohortA`)** | `S1, S1_DUP, S2, S3, S4` | `S1, S1_DUP, S2, S3, S4` | `S1, S1_DUP, S2, S3, S4` | **통과** |
| **보충 수강생 (`cohortB` + `cohortA` 보충권한)** | `S1, S1_DUP, S2, S3, S4` | `S1, S1_DUP, S2, S3, S4` | `S1, S1_DUP, S2, S3, S4` | **통과** |
| **관리자 (`admin`)** | 전체 노출 | 전체 열람 (`S5` 포함) | `S1, S1_DUP, S2, S3, S4, S5` 전체 | **통과** |

### C. 한국 시간대(`Asia/Seoul`) 월 경계 검증
- `S4` (`2026-12-31 23:30 KST` = UTC `2026-12-31T14:30:00Z`) → **2026년 12월 조회에만 포함**, 2027년 1월 조회에서 제외.
- `S5` (`2027-01-01 00:30 KST` = UTC `2026-12-31T15:30:00Z`) → **2027년 1월 조회에만 포함**, 2026년 12월 조회에서 제외.

### D. PC · 모바일 실제 화면 렌더링 검수
- **PC (`1440×1200`)**: 상단 메뉴 미변경, 크림/골드 브랜드 히어로, 4개 유형 색상 필터, KST 기준 표시, 7열 월간 캘린더 그리드, KST 날짜별 일정 배치(10일·15일·17일 복제·20일) 및 비공개 일정(31일 `S4`) 미노출 확인.
- **모바일 (`md` 미만 반응형 뷰)**: 7열 그리드 자동 숨김 및 모바일 카드 리스트 뷰 전환, 유형 필터 줄바꿈, 일정 카드(유형 배지·날짜·제목) 정상 표시 확인.

---

## 3. 테스트 데이터 정리 및 기존 운영 데이터 보존 확인

검증 종료 후 테스트용 일정·접속 링크·감사 로그·보충권한·수강권·기수·상품·테스트 계정 5건을 모두 정리했으며 최종 DB 건수가 기존 상태와 100% 일치함을 확인했습니다.
- `education_schedules`: `0`
- `education_schedule_links`: `0`
- `course_cohorts`: `0`
- `course_enrollments`: `0`
- `makeup_grants`: `0`
- `products`: `0`
- `profiles`: `3` (기존 운영 계정 3건 그대로 보존)

---

## 4. 기존 TypeScript 오류 3건 기록 (이번 작업에서 임의 수정하지 않음)

`npx tsc --noEmit` 실행 시 교육 일정 달력 신규·수정 파일은 **0건 오류**이며, 기존 코드에 남아 있던 아래 3건은 지침에 따라 별도 기록만 남기고 수정하지 않았습니다.
1. `next.config.ts(4,3)`: Next.js 16 `NextConfig` 타입에 `eslint` 키 미지원 (`TS2353`)
2. `src/app/admin/downloads/DownloadsClient.tsx(118,33)`: `string | null`을 입력 `value`에 전달 (`TS2322`)
3. `src/app/admin/resources/[id]/edit/EditResourceClient.tsx(39,65)`: `ResourceItem` 타입에 `sort_order` 속성 누락 (`TS2339`)

---

## 5. 다음 단계 (별도 승인 대기)

- **Vercel 정식 배포 및 Git 커밋** 승인 시 즉시 배포 가능.
- **상단 메인 메뉴(`SiteHeader.tsx`)에 `교육 일정` 링크 노출 여부**는 별도 승인 후 반영.
