'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Copy,
  Check,
  ExternalLink,
  Save,
  Lock,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import {
  CHALLENGE_STATUS_LABELS,
  escapeCsvCell,
  type ChallengeAccessLevel,
  type ChallengeMissionMode,
  type ChallengeStatus,
} from '@/lib/challenges/types';

interface ParticipantRow {
  user_id: string;
  name: string;
  email: string;
  joined_at: string;
  completed_days: number;
  total_days: number;
  progress_percent: number;
  is_completed: boolean;
  checked_dates: string[];
}

interface DailyMissionRow {
  mission_date: string;
  title: string;
  description: string | null;
}

interface AdminChallengeDetail {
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
  cohort_id: string | null;
  allow_past_checkin: boolean;
  completion_threshold_percent: number;
  status: ChallengeStatus;
  is_effectively_ended: boolean;
}

interface CohortOption {
  id: string;
  title: string;
  cohort_code: string;
}

export default function ChallengeDetailClient({ challengeId }: { challengeId: string }) {
  const [challenge, setChallenge] = useState<AdminChallengeDetail | null>(null);
  const [dateKeys, setDateKeys] = useState<string[]>([]);
  const [participants, setParticipants] = useState<ParticipantRow[]>([]);
  const [cohorts, setCohorts] = useState<CohortOption[]>([]);
  const [hasRecords, setHasRecords] = useState(false);
  const [summary, setSummary] = useState({
    totalParticipants: 0,
    completedParticipants: 0,
    avgProgressPercent: 0,
    totalDays: 0,
  });
  const [activeTab, setActiveTab] = useState<'matrix' | 'missions' | 'settings'>('matrix');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // 날짜별 미션 편집 상태
  const [missionDrafts, setMissionDrafts] = useState<
    Record<string, { title: string; description: string }>
  >({});
  const [savingMissions, setSavingMissions] = useState(false);

  // 설정 편집 상태
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editMode, setEditMode] = useState<ChallengeMissionMode>('same');
  const [editDefaultMission, setEditDefaultMission] = useState('');
  const [editDefaultDesc, setEditDefaultDesc] = useState('');
  const [editAccess, setEditAccess] = useState<ChallengeAccessLevel>('member');
  const [editCohortId, setEditCohortId] = useState('');
  const [editAllowPast, setEditAllowPast] = useState(true);
  const [editThreshold, setEditThreshold] = useState(100);
  const [editStatus, setEditStatus] = useState<ChallengeStatus>('active');
  const [savingSettings, setSavingSettings] = useState(false);

  const hydrateFromData = useCallback(
    (data: {
      challenge: AdminChallengeDetail;
      dateKeys: string[];
      missions: DailyMissionRow[];
      participants: ParticipantRow[];
      hasParticipationRecords: boolean;
      summary: typeof summary;
      cohorts: CohortOption[];
    }) => {
      const ch = data.challenge;
      setChallenge(ch);
      setDateKeys(data.dateKeys || []);
      setParticipants(data.participants || []);
      setHasRecords(Boolean(data.hasParticipationRecords));
      setSummary(data.summary);
      setCohorts(data.cohorts || []);

      const drafts: Record<string, { title: string; description: string }> = {};
      for (const dk of data.dateKeys || []) {
        drafts[dk] = { title: '', description: '' };
      }
      for (const m of data.missions || []) {
        drafts[m.mission_date] = {
          title: m.title || '',
          description: m.description || '',
        };
      }
      setMissionDrafts(drafts);

      setEditTitle(ch.title);
      setEditDesc(ch.description || '');
      setEditStartDate(ch.start_date);
      setEditEndDate(ch.end_date);
      setEditMode(ch.mission_mode);
      setEditDefaultMission(ch.default_mission_title || '');
      setEditDefaultDesc(ch.default_mission_description || '');
      setEditAccess(ch.access_level);
      setEditCohortId(ch.cohort_id || '');
      setEditAllowPast(Boolean(ch.allow_past_checkin));
      setEditThreshold(Number(ch.completion_threshold_percent || 100));
      setEditStatus(ch.status);
    },
    []
  );

  const reloadDetail = useCallback(async () => {
    const res = await fetch(`/api/admin/challenges/${challengeId}`, { cache: 'no-store' });
    const data = await res.json();
    if (res.ok && data.ok) {
      hydrateFromData(data);
    } else {
      setNotice(data.message || '챌린지 상세를 불러오지 못했습니다.');
    }
  }, [challengeId, hydrateFromData]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/challenges/${challengeId}`, { cache: 'no-store' })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (ok && data.ok) {
          hydrateFromData(data);
        } else {
          setNotice(data.message || '챌린지 상세를 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [challengeId, hydrateFromData]);

  /**
   * 순수 클라이언트 UTF-8 BOM CSV 다운로드 (외부 패키지/API 없음, 수식 인젝션 방어)
   */
  const handleDownloadCsv = () => {
    if (!challenge) return;
    const headers = [
      '이름',
      '이메일',
      '완료일수',
      '전체일수',
      '진행률(%)',
      '완주여부',
      ...dateKeys.map((dk, i) => `${i + 1}일차(${dk})`),
    ];

    const lines = [headers.map(escapeCsvCell).join(',')];
    for (const p of participants) {
      const checkedSet = new Set(p.checked_dates);
      const row = [
        p.name,
        p.email,
        p.completed_days,
        p.total_days,
        p.progress_percent,
        p.is_completed ? '완주' : '진행중',
        ...dateKeys.map((dk) => (checkedSet.has(dk) ? 'O' : '-')),
      ];
      lines.push(row.map(escapeCsvCell).join(','));
    }

    const csvContent = `\uFEFF${lines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `challenge_${challenge.slug}_status.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveMissions = async () => {
    setSavingMissions(true);
    setNotice(null);
    try {
      const missions = dateKeys.map((dk) => ({
        mission_date: dk,
        title: missionDrafts[dk]?.title || '',
        description: missionDrafts[dk]?.description || '',
      }));
      const res = await fetch(`/api/admin/challenges/${challengeId}/missions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missions }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '날짜별 미션 저장 실패');
        return;
      }
      setNotice(`날짜별 미션 ${data.savedCount}건이 저장되었습니다.`);
      await reloadDetail();
    } finally {
      setSavingMissions(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setNotice(null);
    try {
      const payload: Record<string, unknown> = {
        title: editTitle,
        description: editDesc || null,
        default_mission_title: editDefaultMission || null,
        default_mission_description: editDefaultDesc || null,
        access_level: editAccess,
        cohort_id: editAccess === 'cohort' ? editCohortId : null,
        status: editStatus,
      };
      if (!hasRecords) {
        payload.start_date = editStartDate;
        payload.end_date = editEndDate;
        payload.mission_mode = editMode;
        payload.allow_past_checkin = editAllowPast;
        payload.completion_threshold_percent = editThreshold;
      }
      const res = await fetch(`/api/admin/challenges/${challengeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '설정 저장 실패');
        return;
      }
      setNotice('챌린지 설정이 저장되었습니다.');
      await reloadDetail();
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!challenge) return;
    await navigator.clipboard
      .writeText(`${window.location.origin}/challenges/${challenge.slug}`)
      .catch(() => {});
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (loading || !challenge) {
    return (
      <div className="py-12 text-center text-sm text-zinc-400">
        {loading ? '챌린지 현황을 불러오는 중...' : '챌린지를 찾을 수 없습니다.'}
      </div>
    );
  }

  const missingDailyCount =
    challenge.mission_mode === 'daily'
      ? dateKeys.filter((dk) => !(missionDrafts[dk]?.title || '').trim()).length
      : 0;

  return (
    <div className="space-y-6">
      {/* 상단 헤더 */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/admin/challenges" className="hover:text-[#C6A66B] inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> 챌린지 목록
            </Link>
            <span>/</span>
            <span className="font-mono text-zinc-300">/challenges/{challenge.slug}</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">{challenge.title}</h1>
          <p className="text-xs text-zinc-400">
            {challenge.start_date} ~ {challenge.end_date} · 상태: {CHALLENGE_STATUS_LABELS[challenge.status]}
            {challenge.status === 'active' && challenge.is_effectively_ended ? ' (종료일 경과 자동 마감)' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700 cursor-pointer"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            공유 링크 복사
          </button>
          <Link
            href={`/challenges/${challenge.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700"
          >
            <ExternalLink className="w-3.5 h-3.5" /> 수강생 화면
          </Link>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-xs font-bold hover:bg-[#D6B87E] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> 현황 표 CSV 다운로드
          </button>
        </div>
      </div>

      {/* 요약 KPI 4개 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
          <span className="text-xs text-zinc-400">총 참여자</span>
          <p className="text-2xl font-black text-white mt-1">{summary.totalParticipants}명</p>
        </div>
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
          <span className="text-xs text-zinc-400">완주 달성자 ({challenge.completion_threshold_percent}%+)</span>
          <p className="text-2xl font-black text-[#C6A66B] mt-1">{summary.completedParticipants}명</p>
        </div>
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
          <span className="text-xs text-zinc-400">평균 진행률</span>
          <p className="text-2xl font-black text-emerald-400 mt-1">{summary.avgProgressPercent}%</p>
        </div>
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
          <span className="text-xs text-zinc-400">전체 기간</span>
          <p className="text-2xl font-black text-zinc-200 mt-1">{summary.totalDays}일</p>
        </div>
      </div>

      {missingDailyCount > 0 && (
        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            날짜별 개별 미션 중 <strong>{missingDailyCount}일</strong>의 미션이 비어 있습니다. 미입력 날짜는 기본 미션 제목으로 자동 표시됩니다.
          </span>
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-xl bg-[#C6A66B]/15 border border-[#C6A66B]/40 text-xs text-[#FAF7F2]">
          {notice}
        </div>
      )}

      {/* 탭 */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        {(
          [
            { key: 'matrix', label: `참여 현황 표 (${participants.length}명)` },
            { key: 'missions', label: `날짜별 미션 관리 (${dateKeys.length}일)` },
            { key: 'settings', label: '챌린지 설정' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              activeTab === t.key
                ? 'bg-[#C6A66B] text-[#0B0B10]'
                : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 탭 1: 스프레드시트형 참여 현황 표 */}
      {activeTab === 'matrix' && (
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden">
          {participants.length === 0 ? (
            <div className="py-16 text-center text-sm text-zinc-400">
              아직 참여한 수강생이 없습니다. 고유 공유 링크를 수강생에게 전달해 보세요.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400">
                    <th className="sticky left-0 z-10 bg-zinc-950 px-4 py-3 font-bold min-w-[160px] border-r border-zinc-800">
                      참여자
                    </th>
                    <th className="px-3 py-3 font-bold text-center min-w-[90px] border-r border-zinc-800">
                      진행률
                    </th>
                    <th className="px-3 py-3 font-bold text-center min-w-[72px] border-r border-zinc-800">
                      완주
                    </th>
                    {dateKeys.map((dk, idx) => (
                      <th key={dk} className="px-2.5 py-2.5 text-center font-medium min-w-[60px] whitespace-nowrap">
                        <div className="text-[#E5D3B3] font-bold">{idx + 1}일차</div>
                        <div className="text-[10px] text-zinc-500">{dk.slice(5)}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {participants.map((p) => {
                    const checkedSet = new Set(p.checked_dates);
                    return (
                      <tr key={p.user_id} className="hover:bg-zinc-800/35">
                        <td className="sticky left-0 z-10 bg-zinc-900 px-4 py-3 border-r border-zinc-800">
                          <div className="font-bold text-white">{p.name}</div>
                          <div className="text-[11px] text-zinc-500 truncate max-w-[170px]">{p.email}</div>
                        </td>
                        <td className="px-3 py-3 text-center border-r border-zinc-800 whitespace-nowrap">
                          <span className="font-bold text-[#E5D3B3]">{p.progress_percent}%</span>
                          <span className="text-[10px] text-zinc-500 ml-1">
                            ({p.completed_days}/{p.total_days})
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center border-r border-zinc-800">
                          {p.is_completed ? (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#C6A66B]/20 text-[#E5D3B3] font-bold text-[10px]">
                              <Trophy className="w-3 h-3" /> 완주
                            </span>
                          ) : (
                            <span className="text-zinc-500">-</span>
                          )}
                        </td>
                        {dateKeys.map((dk) => {
                          const ok = checkedSet.has(dk);
                          return (
                            <td key={dk} className="px-2 py-3 text-center">
                              {ok ? (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                                  ✓
                                </span>
                              ) : (
                                <span className="text-zinc-600">·</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 탭 2: 날짜별 개별 미션 관리 */}
      {activeTab === 'missions' && (
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">날짜별 개별 미션 설정</h2>
              <p className="text-xs text-zinc-400">
                미션 방식이 &apos;날짜별 개별 미션&apos;일 때 각 날짜에 표시됩니다. 비어 있는 날짜는 기본 미션 제목으로 표시됩니다.
              </p>
            </div>
            <button
              type="button"
              disabled={savingMissions}
              onClick={handleSaveMissions}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-xs font-bold hover:bg-[#D6B87E] disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> {savingMissions ? '저장 중...' : '날짜별 미션 일괄 저장'}
            </button>
          </div>

          <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
            {dateKeys.map((dk, idx) => (
              <div
                key={dk}
                className="grid grid-cols-1 md:grid-cols-[120px_1fr_1fr] gap-2 items-center p-3 rounded-xl bg-zinc-950 border border-zinc-800"
              >
                <div className="text-xs">
                  <div className="font-bold text-[#E5D3B3]">{idx + 1}일차</div>
                  <div className="text-zinc-500 font-mono">{dk}</div>
                </div>
                <input
                  value={missionDrafts[dk]?.title || ''}
                  onChange={(e) =>
                    setMissionDrafts((prev) => ({
                      ...prev,
                      [dk]: { ...(prev[dk] || { description: '' }), title: e.target.value },
                    }))
                  }
                  placeholder={`${idx + 1}일차 미션 제목`}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                />
                <input
                  value={missionDrafts[dk]?.description || ''}
                  onChange={(e) =>
                    setMissionDrafts((prev) => ({
                      ...prev,
                      [dk]: { ...(prev[dk] || { title: '' }), description: e.target.value },
                    }))
                  }
                  placeholder="간단한 안내 (선택)"
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 탭 3: 챌린지 설정 (참여 기록 존재 시 중요 설정 잠금) */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4 max-w-2xl"
        >
          {hasRecords && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 flex items-start gap-2">
              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                이미 참여자 또는 완료 기록이 존재하므로, 기록 무결성 보호를 위해 <strong>기간(시작일/종료일), 미션 방식, 완주 기준, 지난 날짜 체크 허용 여부</strong>는 변경할 수 없습니다.
              </span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs text-zinc-300 font-semibold">챌린지 제목</label>
            <input
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-zinc-300 font-semibold">설명</label>
            <textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">시작일</label>
              <input
                type="date"
                disabled={hasRecords}
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white disabled:opacity-50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">종료일</label>
              <input
                type="date"
                disabled={hasRecords}
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">미션 방식</label>
              <select
                disabled={hasRecords}
                value={editMode}
                onChange={(e) => setEditMode(e.target.value as ChallengeMissionMode)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white disabled:opacity-50"
              >
                <option value="same">매일 동일 미션</option>
                <option value="daily">날짜별 개별 미션</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">완주 기준 (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                disabled={hasRecords}
                value={editThreshold}
                onChange={(e) => setEditThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-zinc-300 font-semibold">기본 미션 제목</label>
            <input
              value={editDefaultMission}
              onChange={(e) => setEditDefaultMission(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">운영 상태</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ChallengeStatus)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              >
                <option value="active">진행중</option>
                <option value="ended">종료됨 (기록 보존 읽기전용)</option>
                <option value="archived">보관됨 (관리자만 열람)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">참여 권한</label>
              <select
                value={editAccess}
                onChange={(e) => setEditAccess(e.target.value as ChallengeAccessLevel)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              >
                <option value="member">전체 회원</option>
                <option value="cohort">특정 기수</option>
              </select>
            </div>
          </div>

          {editAccess === 'cohort' && (
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">연결 기수 *</label>
              <select
                required
                value={editCohortId}
                onChange={(e) => setEditCohortId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              >
                <option value="">기수 선택</option>
                {cohorts.map((co) => (
                  <option key={co.id} value={co.id}>
                    {co.title} ({co.cohort_code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-zinc-200">
            <input
              type="checkbox"
              disabled={hasRecords}
              checked={editAllowPast}
              onChange={(e) => setEditAllowPast(e.target.checked)}
              className="accent-[#C6A66B]"
            />
            지난 날짜 완료 체크 허용
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-4 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] disabled:opacity-50 cursor-pointer"
            >
              {savingSettings ? '저장 중...' : '설정 저장'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
