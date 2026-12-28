import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AdminAuthError, requireAdminUser as verifyAdminUser } from '@/lib/server/admin-auth';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { toKstDateKey } from '@/lib/kst-date';
import type { ChallengeAccessLevel, ChallengeStatus } from './types';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/challenges/server must only be used on the server');
}

export const CHALLENGE_NO_STORE_HEADERS: Record<string, string> = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Vary: 'Cookie, Authorization',
};

export function getKstTodayDateKey(): string {
  return toKstDateKey(new Date().toISOString());
}

export function isValidDateKey(val: unknown): val is string {
  if (typeof val !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const d = new Date(`${val}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
}

export async function requireChallengeAdmin(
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
          { status: err.status, headers: CHALLENGE_NO_STORE_HEADERS }
        ),
      };
    }
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: err instanceof Error ? err.message : '관리자 인증 오류' },
        { status: 500, headers: CHALLENGE_NO_STORE_HEADERS }
      ),
    };
  }
}

export async function writeChallengeAuditLog(entry: {
  actorId: string;
  action: string;
  targetId: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
}): Promise<void> {
  try {
    const admin = createSupabaseAdminClient();
    await admin.from('admin_audit_logs').insert({
      actor_id: entry.actorId,
      action: entry.action,
      target_type: 'challenge',
      target_id: entry.targetId,
      before_state: entry.beforeState || null,
      after_state: entry.afterState || null,
    });
  } catch {
    // 감사 로그 실패로 본 작업을 중단하지 않음
  }
}

export interface ChallengeAccessResult {
  allowed: boolean;
  isAdmin: boolean;
  reason?: 'login_required' | 'archived' | 'cohort_required';
}

export async function checkChallengeAccess(
  admin: SupabaseClient,
  challenge: {
    status: ChallengeStatus;
    access_level: ChallengeAccessLevel;
    cohort_id: string | null;
  },
  user: { id: string } | null
): Promise<ChallengeAccessResult> {
  if (!user) {
    return { allowed: false, isAdmin: false, reason: 'login_required' };
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const isAdmin = profile?.role === 'admin';
  if (isAdmin) {
    return { allowed: true, isAdmin: true };
  }

  if (challenge.status === 'archived') {
    return { allowed: false, isAdmin: false, reason: 'archived' };
  }

  if (challenge.access_level === 'member') {
    return { allowed: true, isAdmin: false };
  }

  // access_level === 'cohort'
  if (!challenge.cohort_id) {
    return { allowed: false, isAdmin: false, reason: 'cohort_required' };
  }

  const nowIso = new Date().toISOString();
  const [{ data: enrollments }, { data: makeups }] = await Promise.all([
    admin
      .from('course_enrollments')
      .select('id, valid_until')
      .eq('user_id', user.id)
      .eq('cohort_id', challenge.cohort_id)
      .eq('status', 'active')
      .lte('valid_from', nowIso),
    admin
      .from('makeup_grants')
      .select('id')
      .eq('user_id', user.id)
      .eq('target_cohort_id', challenge.cohort_id)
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
