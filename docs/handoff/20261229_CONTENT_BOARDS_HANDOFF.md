# 자명스쿨 교육 콘텐츠 보드(패들렛 대체 · 독립형) DB 연동 및 E2E 최종 검증 보고서

- **작성일**: 2026-12-29
- **대상 프로젝트**: `c:\Users\SAMSUNG\Desktop\jamyeong-school` (Next.js 16.5.3 / React 19.2.3 / Tailwind CSS v4)
- **대상 Supabase 프로젝트**: `lzinddboxfxmtvlzbsms` (`jamyeong-school`) — **신규 3개 테이블·복합 FK·RLS 정책 적용 완료**
- **Vercel 운영 배포 / Git 커밋**: **보류 (최종 보고 후 별도 승인 대기)**
- **기존 LMS·VOD·마이페이지·자명자료실·교육 일정 달력·상단 메뉴·백도화**: **완전 분리 · 무변경**

---

## 1. DB 마이그레이션 및 스키마 검증 결과

- **사전 점검**: `content_boards`, `content_board_columns`, `content_board_cards` 미존재(`null`) 확인, 전용 롤백 SQL([20261229_rollback_content_boards.sql](../../supabase/rollbacks/20261229_rollback_content_boards.sql)) 준비 확인.
- **적용 완료**: [20261229_002_content_boards.sql](../../supabase/migrations/20261229_002_content_boards.sql) 실행 완료.
- **RLS 및 제약조건 실검증**:
  - 3개 테이블 모두 `rls_enabled = true`, 정책 6건 활성화 확인.
  - 복합 외래키(`fk_board_cards_column_same_board`): 타 보드의 `column_id`로 카드 등록 시도 시 PostgreSQL `23503` 오류로 DB 수준 차단 검증 완료.

---

## 2. 실제 E2E · 보안 · RLS · 복제 · 화면 검증 결과 (25/25 통과)

### A. 7개 역할별 API + DB 직접 조회(RLS) + `no-store` 헤더 매트릭스
(테스트 보드 4종: `pub` 공개, `mem` 회원전용, `coh` A기수전용, `pri` 관리자전용)

| 역할 | `/api/boards/[slug]` 허용 | DB `content_boards` 직접 RLS | `Cache-Control: no-store` | 결과 |
|---|---|---|---|---|
| **비회원 (`anon`)** | `pub` | `pub` | 확인 | **통과** |
| **일반회원 (`member`)** | `pub, mem` | `pub, mem` | 확인 | **통과** |
| **타 기수 (`cohortB`)** | `pub, mem` | `pub, mem` | 확인 | **통과** |
| **권한 만료 (`expired`, A기수 만료)** | `pub, mem` | `pub, mem` | 확인 | **통과** |
| **해당 기수 (`cohortA`)** | `pub, mem, coh` | `pub, mem, coh` | 확인 | **통과** |
| **보충 수강생 (`cohortB` + A기수 보충권)** | `pub, mem, coh` | `pub, mem, coh` | 확인 | **통과** |
| **관리자 (`admin`)** | `pub, mem, coh, pri` | `pub, mem, coh, pri` | 확인 | **통과** |

### B. 비공개 파일 업로드 · 다운로드 · 우회 차단 검증
- **Signed Direct Upload**: PDF, PNG, 보드 배경 이미지 실제 업로드 성공 (`jamyung-resources/boards/...`, 비공개 버킷).
- **Signed Download URL (60초 만료)**: A기수 수강생 실제 PDF 다운로드(`%PDF-1.4` 본문 확인) 및 보충 수강생 열람 허용 확인.
- **차단 검증**:
  - 비공개 카드(`is_published = false`) 파일 요청 → `403` 차단
  - 타 보드 `cardId` 우회 파일 요청 → `404` 차단
  - 권한 만료 사용자 파일 재발급 요청 → `403` 차단
  - 보관(`archived`) 보드 열람 및 파일 요청 → `403` 차단 (이후 복원 정상 작동)

### C. 선택 복제 · 전체 복제 · 공유 파일 참조 보호 검증
- **선택 복제 기본값 (`includeRecordings` 생략)**: 공통 자료 2건 복제, 강의 녹화본 1건 자동 제외 확인.
- **전체 복제 (`includeRecordings: true`)**: 공통 자료 + 녹화본 3건 모두 복제 확인.
- **원본 보드 삭제 후 복제 보드 파일 보존**: 원본 삭제 이후에도 복제 보드의 공유 PDF 다운로드 정상 작동 확인.
- **동시 복제·삭제(`Promise.all`)**: 잔존 복제 보드의 공유 파일 참조 무결성 유지 확인.

### D. URL 자동 미리보기 · SSRF 차단 · 관리자 편의 기능
- **유튜브 자동 미리보기**: `detected_type: 'youtube'` 및 썸네일 추출 성공.
- **SSRF 8종 차단**: `127.0.0.1`, `localhost`, `169.254.169.254`, `10.0.0.1`, `192.168.1.1`, `[::1]`, `[::ffff:127.0.0.1]`, `file:///etc/passwd` 모두 `422` + `fallbackManual: true` 차단 확인.
- **관리자 기능**: 카테고리·카드 순서 변경(`orderedIds`), 보드 배경색·배경 이미지 설정, 제목 검색(`?q=`) 및 운영중/보관 필터, 보관/복원 모두 통과.

### E. 실제 화면 캡처 검수 및 테스트 데이터 정리
- **사용자 보드 PC (`1440×1050`)**: 크림베이지 브랜드 테마, 3개 카테고리 가로 컬럼(순서 변경 반영), 카드 유형 배지·프롬프트 미리보기·비공개 이미지 Signed URL·하단 보안/색인 제외 안내 정상 렌더링 확인.
- **사용자 보드 모바일 (`500×900`)**: 상단 카테고리 탭 선택 + 세로 카드 목록 정상 전환, 가로 넘침 없음 확인.
- **DB 및 Storage 최종 정리 확인**: `content_boards=0`, `content_board_columns=0`, `content_board_cards=0`, `storage.objects=0`, `profiles=3` (기존 운영 데이터 100% 보존).

---

## 3. 배포 전 추가 보안 보완 및 실검증 완료 내역

1. **Signed URL 60초 실제 만료 실검증 완료**: 발급 직후 다운로드(`HTTP 200`) 확인 후 실제 62초 경과 시 동일 Signed URL 재요청이 Supabase Storage에서 **`HTTP 400`**으로 차단됨을 확인.
2. **DNS Rebinding 방어 완료 (`url-preview.ts`)**: `node:http` / `node:https`의 커스텀 `lookup` 콜백으로 사전에 검증된 IPv4/IPv6 단일 IP(`pinnedIp`)에 소켓 연결을 고정(HTTPS SNI `servername` 및 `Host` 헤더 유지)하여 DNS 재조회 우회 차단.
3. **동시 복제·삭제 파일 참조 보호 강화 (`server.ts`)**: `safeRemoveStoragePathsIfUnreferenced()`에 1차 참조 확인 → 1.5초 안전 대기 → 2차 참조 재확인 후 미참조(`0건`)일 때만 Storage에서 삭제하도록 보완 완료.
4. **미검증 항목 (대표자 직접 검수 예정)**:
   - 관리자 화면(`/admin/boards`, `/admin/boards/[id]`) 로그인 상태의 UI 사용성·디자인은 대표자 직접 검수 예정.
   - 기존 무관 TypeScript 오류 3건(`next.config.ts`, `DownloadsClient.tsx`, `EditResourceClient.tsx`)은 범위 외 미변경.

---

## 4. 다음 단계 (별도 승인 대기)
- 위 검증 결과 검토 후 승인해 주시면 교육 콘텐츠 보드 관련 파일만 선별해 **Git 커밋 및 Vercel 운영 배포**를 진행합니다.
