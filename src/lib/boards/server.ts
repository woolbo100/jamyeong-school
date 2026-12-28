import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AdminAuthError, requireAdminUser as verifyAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { BOARD_STORAGE_BUCKET, type BoardAccessLevel, type BoardStatus } from './types';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/boards/server must only be used on the server');
}

export const PRIVATE_NO_STORE_HEADERS: Record<string, string> = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Vary: 'Cookie, Authorization',
};

export async function requireAdminUser(
  request: Request
): Promise<
  | { ok: true; user: { id: string; email?: string } }
  | { ok: false; response: NextResponse }
> {
  try {
    const user = await verifyAdminUser(request);
    return { ok: true, user };
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, code: err.code, message: err.message },
          { status: err.status, headers: PRIVATE_NO_STORE_HEADERS }
        ),
      };
    }
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: err instanceof Error ? err.message : '관리자 인증 오류' },
        { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
      ),
    };
  }
}

export async function writeAdminAuditLog(entry: {
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
}): Promise<void> {
  try {
    const admin = createSupabaseAdminClient();
    await admin.from('admin_audit_logs').insert({
      actor_id: entry.actorId,
      action: entry.action,
      target_type: entry.targetType,
      target_id: entry.targetId,
      before_state: entry.beforeState || null,
      after_state: entry.afterState || null,
    });
  } catch {
    // 감사 로그 실패로 본 작업을 중단하지 않음
  }
}

export function isSafeBoardStoragePath(path: string | null | undefined): path is string {
  if (!path || typeof path !== 'string') return false;
  const trimmed = path.trim();
  return trimmed.startsWith('boards/') && !trimmed.includes('..') && !trimmed.startsWith('/');
}

export interface BoardAccessResult {
  allowed: boolean;
  isAdmin: boolean;
  reason?: 'archived' | 'login_required' | 'cohort_required' | 'private';
}

/**
 * 보드 접근 권한을 서버에서 엄격하게 검증합니다.
 * - 관리자(profiles.role === 'admin')는 보관/비공개 포함 모든 보드 접근 가능.
 * - 보관(archived) 보드는 일반 사용자/수강생 접근 전면 차단.
 * - 기수 전용(cohort) 보드는 유효 기간 내 정규 수강권(course_enrollments) 또는 보충 수강권(makeup_grants) 검증.
 */
export async function checkBoardAccess(
  admin: SupabaseClient,
  board: {
    status: BoardStatus;
    access_level: BoardAccessLevel;
    cohort_id: string | null;
  },
  user: { id: string } | null
): Promise<BoardAccessResult> {
  let isAdmin = false;

  if (user) {
    const { data: profile } = await admin
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    isAdmin = profile?.role === 'admin';
  }

  if (isAdmin) {
    return { allowed: true, isAdmin: true };
  }

  if (board.status !== 'active') {
    return { allowed: false, isAdmin: false, reason: 'archived' };
  }

  if (board.access_level === 'public') {
    return { allowed: true, isAdmin: false };
  }

  if (board.access_level === 'private') {
    return { allowed: false, isAdmin: false, reason: 'private' };
  }

  if (!user) {
    return { allowed: false, isAdmin: false, reason: 'login_required' };
  }

  if (board.access_level === 'member') {
    return { allowed: true, isAdmin: false };
  }

  // access_level === 'cohort'
  if (!board.cohort_id) {
    return { allowed: false, isAdmin: false, reason: 'cohort_required' };
  }

  const nowIso = new Date().toISOString();
  const [{ data: enrollments }, { data: makeups }] = await Promise.all([
    admin
      .from('course_enrollments')
      .select('id, valid_until')
      .eq('user_id', user.id)
      .eq('cohort_id', board.cohort_id)
      .eq('status', 'active')
      .lte('valid_from', nowIso),
    admin
      .from('makeup_grants')
      .select('id')
      .eq('user_id', user.id)
      .eq('target_cohort_id', board.cohort_id)
      .eq('status', 'active')
      .lte('valid_from', nowIso)
      .gte('valid_until', nowIso)
      .limit(1),
  ]);

  const hasValidEnrollment = (enrollments || []).some(
    (e) => !e.valid_until || new Date(e.valid_until as string) >= new Date()
  );
  const hasValidMakeup = (makeups || []).length > 0;

  if (hasValidEnrollment || hasValidMakeup) {
    return { allowed: true, isAdmin: false };
  }

  return { allowed: false, isAdmin: false, reason: 'cohort_required' };
}

async function countStorageReferences(admin: SupabaseClient, path: string): Promise<number> {
  const [{ count: cardFileCnt }, { count: cardThumbCnt }, { count: boardBgCnt }] = await Promise.all([
    admin
      .from('content_board_cards')
      .select('*', { count: 'exact', head: true })
      .eq('storage_path', path),
    admin
      .from('content_board_cards')
      .select('*', { count: 'exact', head: true })
      .eq('thumbnail_storage_path', path),
    admin
      .from('content_boards')
      .select('*', { count: 'exact', head: true })
      .eq('bg_image_path', path),
  ]);
  return (cardFileCnt || 0) + (cardThumbCnt || 0) + (boardBgCnt || 0);
}

/**
 * 복제된 보드/카드가 동일한 storage_path를 공유할 수 있으므로,
 * 1차 참조 확인 → 1.5초 안전 대기(진행 중인 동시 복제 트랜잭션 반영 대기) → 2차 참조 재확인 후
 * 여전히 참조가 0건일 때만 Storage에서 실제 삭제합니다.
 */
export async function safeRemoveStoragePathsIfUnreferenced(
  admin: SupabaseClient,
  paths: Array<string | null | undefined>
): Promise<void> {
  const uniquePaths = [...new Set(paths.filter(isSafeBoardStoragePath))];
  if (uniquePaths.length === 0) return;

  // 1차 확인: 현재 시점 미참조 후보 선별
  const firstPassUnreferenced: string[] = [];
  for (const p of uniquePaths) {
    if ((await countStorageReferences(admin, p)) === 0) {
      firstPassUnreferenced.push(p);
    }
  }
  if (firstPassUnreferenced.length === 0) return;

  // 진행 중인 동시 복제(clone) INSERT가 완료될 수 있도록 짧은 안전 대기 후 2차 재확인
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const toDelete: string[] = [];
  for (const p of firstPassUnreferenced) {
    if ((await countStorageReferences(admin, p)) === 0) {
      toDelete.push(p);
    }
  }

  if (toDelete.length > 0) {
    await admin.storage.from(BOARD_STORAGE_BUCKET).remove(toDelete).catch(() => {});
  }
}

export async function createSignedBoardAssetUrl(
  admin: SupabaseClient,
  storagePath: string | null | undefined,
  expiresInSeconds = 300,
  downloadFileName?: string
): Promise<string | null> {
  if (!isSafeBoardStoragePath(storagePath)) return null;
  const { data, error } = await admin.storage
    .from(BOARD_STORAGE_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds, downloadFileName ? { download: downloadFileName } : undefined);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
