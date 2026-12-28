export type ChallengeMissionMode = 'same' | 'daily';
export type ChallengeAccessLevel = 'member' | 'cohort';
export type ChallengeStatus = 'active' | 'ended' | 'archived';

export const CHALLENGE_STATUS_LABELS: Record<ChallengeStatus, string> = {
  active: '진행중',
  ended: '종료됨',
  archived: '보관됨',
};

export const CHALLENGE_ACCESS_LABELS: Record<ChallengeAccessLevel, string> = {
  member: '전체 회원 (로그인)',
  cohort: '특정 기수 (수강·보충권)',
};

export const CHALLENGE_MODE_LABELS: Record<ChallengeMissionMode, string> = {
  same: '매일 동일 미션',
  daily: '날짜별 개별 미션',
};

export interface ChallengeDayItem {
  dayNumber: number;
  date: string; // YYYY-MM-DD (KST)
  title: string;
  description: string | null;
  isMissingCustomMission: boolean;
  checked: boolean;
  checkedAt: string | null;
  canToggle: boolean;
  isToday: boolean;
  isFuture: boolean;
  isPast: boolean;
}

export interface StudentChallengePayload {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string;
  mission_mode: ChallengeMissionMode;
  default_mission_title: string | null;
  default_mission_description: string | null;
  access_level: ChallengeAccessLevel;
  cohort_title: string | null;
  allow_past_checkin: boolean;
  completion_threshold_percent: number;
  status: ChallengeStatus;
  is_effectively_ended: boolean;
  kst_today: string;
  joined: boolean;
  joined_at: string | null;
  total_days: number;
  completed_days: number;
  progress_percent: number;
  is_completed: boolean;
  days: ChallengeDayItem[];
}

/**
 * 시작일~종료일(YYYY-MM-DD) 사이의 모든 날짜 문자열 배열 생성
 */
export function enumerateDateKeys(startDate: string, endDate: string): string[] {
  const result: string[] = [];
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return result;
  }
  const cur = new Date(start.getTime());
  let guard = 0;
  while (cur <= end && guard < 366) {
    result.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
    guard += 1;
  }
  return result;
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function diffDateKeys(fromKey: string, toKey: string): number {
  const a = new Date(`${fromKey}T00:00:00Z`).getTime();
  const b = new Date(`${toKey}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86400_000);
}

export function computeChallengeProgress(
  completedDays: number,
  totalDays: number,
  thresholdPercent: number
): { progressPercent: number; isCompleted: boolean } {
  if (totalDays <= 0) return { progressPercent: 0, isCompleted: false };
  const progressPercent = Math.min(100, Math.round((completedDays / totalDays) * 100));
  return {
    progressPercent,
    isCompleted: progressPercent >= thresholdPercent,
  };
}

/**
 * CSV 셀 안전 이스케이프 (엑셀 수식 인젝션 방어 포함)
 */
export function escapeCsvCell(raw: string | number | null | undefined): string {
  let str = raw === null || raw === undefined ? '' : String(raw);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
