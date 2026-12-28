'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Copy,
  Check,
  ExternalLink,
  Files,
  Archive,
  RotateCcw,
  StopCircle,
  Trash2,
  Trophy,
  Table2,
} from 'lucide-react';
import {
  CHALLENGE_ACCESS_LABELS,
  CHALLENGE_MODE_LABELS,
  CHALLENGE_STATUS_LABELS,
  type ChallengeAccessLevel,
  type ChallengeMissionMode,
  type ChallengeStatus,
} from '@/lib/challenges/types';

interface CohortOption {
  id: string;
  title: string;
  cohort_code: string;
}

interface ChallengeSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string;
  mission_mode: ChallengeMissionMode;
  access_level: ChallengeAccessLevel;
  cohort_id: string | null;
  cohort: { id: string; title: string; cohort_code: string } | null;
  allow_past_checkin: boolean;
  completion_threshold_percent: number;
  status: ChallengeStatus;
  total_days: number;
  participant_count: number;
  checkin_count: number;
  is_effectively_ended: boolean;
}

export default function ChallengesListClient() {
  const [challenges, setChallenges] = useState<ChallengeSummary[]>([]);
  const [cohorts, setCohorts] = useState<CohortOption[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'ended' | 'archived'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // 생성 모달
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [newMode, setNewMode] = useState<ChallengeMissionMode>('same');
  const [newDefaultMission, setNewDefaultMission] = useState('');
  const [newDefaultDesc, setNewDefaultDesc] = useState('');
  const [newAccess, setNewAccess] = useState<ChallengeAccessLevel>('member');
  const [newCohortId, setNewCohortId] = useState('');
  const [newAllowPast, setNewAllowPast] = useState(true);
  const [newThreshold, setNewThreshold] = useState(100);

  // 복제 모달
  const [cloneTarget, setCloneTarget] = useState<ChallengeSummary | null>(null);
  const [cloneTitle, setCloneTitle] = useState('');
  const [cloneSlug, setCloneSlug] = useState('');
  const [cloneStartDate, setCloneStartDate] = useState('');
  const [cloneAccess, setCloneAccess] = useState<ChallengeAccessLevel>('member');
  const [cloneCohortId, setCloneCohortId] = useState('');

  const reloadChallenges = useCallback(async (st: string, q: string) => {
    const params = new URLSearchParams({ status: st });
    if (q.trim()) params.set('q', q.trim());
    const res = await fetch(`/api/admin/challenges?${params.toString()}`, { cache: 'no-store' });
    const data = await res.json();
    if (data.ok) {
      setChallenges(data.challenges || []);
      setCohorts(data.cohorts || []);
      setMigrationPending(Boolean(data.migrationPending));
    } else {
      setNotice(data.message || '챌린지 목록을 불러오지 못했습니다.');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ status: statusFilter });
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    fetch(`/api/admin/challenges?${params.toString()}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok) {
          setChallenges(data.challenges || []);
          setCohorts(data.cohorts || []);
          setMigrationPending(Boolean(data.migrationPending));
          if (data.kstToday && !newStartDate) {
            setNewStartDate(data.kstToday);
            setNewEndDate(data.kstToday);
          }
        } else {
          setNotice(data.message || '챌린지 목록을 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCopyShareUrl = async (slug: string) => {
    const url = `${window.location.origin}/challenges/${slug}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug((cur) => (cur === slug ? null : cur)), 2000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          slug: newSlug || undefined,
          description: newDesc || null,
          start_date: newStartDate,
          end_date: newEndDate,
          mission_mode: newMode,
          default_mission_title: newDefaultMission || null,
          default_mission_description: newDefaultDesc || null,
          access_level: newAccess,
          cohort_id: newAccess === 'cohort' ? newCohortId : null,
          allow_past_checkin: newAllowPast,
          completion_threshold_percent: newThreshold,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '챌린지 생성 실패');
        return;
      }
      setCreateOpen(false);
      setNewTitle('');
      setNewSlug('');
      setNewDesc('');
      setNewDefaultMission('');
      setNewDefaultDesc('');
      setNotice(`"${data.challenge.title}" 챌린지가 생성되었습니다.`);
      await reloadChallenges(statusFilter, searchQuery);
    } finally {
      setSubmitting(false);
    }
  };

  const openCloneModal = (c: ChallengeSummary) => {
    setCloneTarget(c);
    setCloneTitle(`${c.title} (새 기수)`);
    setCloneSlug(`${c.slug}-copy-${Date.now().toString(36).slice(-3)}`);
    setCloneStartDate(c.start_date);
    setCloneAccess(c.access_level);
    setCloneCohortId(c.cohort_id || '');
  };

  const handleClone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloneTarget) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/challenges/${cloneTarget.id}/clone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: cloneTitle,
          slug: cloneSlug,
          start_date: cloneStartDate,
          access_level: cloneAccess,
          cohort_id: cloneAccess === 'cohort' ? cloneCohortId : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '챌린지 복제 실패');
        return;
      }
      setCloneTarget(null);
      setNotice(
        `복제 완료: 설정 및 날짜별 미션 ${data.clonedMissionCount}건 복제 (기존 참여·체크 기록은 제외됨)`
      );
      await reloadChallenges(statusFilter, searchQuery);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (c: ChallengeSummary, nextStatus: ChallengeStatus) => {
    const res = await fetch(`/api/admin/challenges/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setNotice(data.message || '상태 변경 실패');
      return;
    }
    setNotice(`"${c.title}" 상태가 '${CHALLENGE_STATUS_LABELS[nextStatus]}'(으)로 변경되었습니다.`);
    await reloadChallenges(statusFilter, searchQuery);
  };

  const handleDelete = async (c: ChallengeSummary) => {
    if (c.participant_count > 0 || c.checkin_count > 0) {
      setNotice('참여 기록이 있는 챌린지는 영구 삭제할 수 없습니다. 종료 또는 보관 처리를 사용해 주세요.');
      return;
    }
    if (!confirm(`참여 기록이 없는 "${c.title}" 챌린지를 영구 삭제할까요?`)) return;
    const res = await fetch(`/api/admin/challenges/${c.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setNotice(data.message || '삭제 실패');
      return;
    }
    setNotice('챌린지가 삭제되었습니다.');
    await reloadChallenges(statusFilter, searchQuery);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#C6A66B]" />
            챌린지 관리
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            구글 스프레드시트 일일 미션 체크를 대체하는 독립형 챌린지입니다. 고유 링크(`/challenges/주소`)로 바로 공유하세요.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 새 챌린지 만들기
        </button>
      </div>

      {migrationPending && (
        <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs">
          DB 마이그레이션(`20261229_003_challenges.sql`)이 아직 적용되지 않았습니다. 승인 후 DB 적용 시 정상 동작합니다.
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#C6A66B]/15 border border-[#C6A66B]/40 text-sm text-[#FAF7F2]">
          {notice}
        </div>
      )}

      {/* 상태 필터 & 검색 */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { key: 'all', label: '전체' },
              { key: 'active', label: '진행중' },
              { key: 'ended', label: '종료됨' },
              { key: 'archived', label: '보관함' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusFilter(t.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                statusFilter === t.key
                  ? 'bg-[#C6A66B] text-[#0B0B10]'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void reloadChallenges(statusFilter, searchQuery);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="챌린지 제목 또는 주소 검색..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700 cursor-pointer"
          >
            검색
          </button>
        </form>
      </div>

      {/* 목록 */}
      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-400">챌린지 목록을 불러오는 중...</div>
      ) : challenges.length === 0 ? (
        <div className="py-16 text-center bg-zinc-900/40 border border-zinc-800 rounded-2xl text-sm text-zinc-400">
          표시할 챌린지가 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {challenges.map((c) => {
            const hasRecords = c.participant_count > 0 || c.checkin_count > 0;
            return (
              <div
                key={c.id}
                className="bg-zinc-900/70 border border-zinc-800 hover:border-[#C6A66B]/50 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          c.status === 'active' && !c.is_effectively_ended
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : c.status === 'archived'
                            ? 'bg-zinc-700 text-zinc-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {c.status === 'active' && c.is_effectively_ended
                          ? '기간 종료'
                          : CHALLENGE_STATUS_LABELS[c.status]}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-zinc-800 text-zinc-300">
                        {CHALLENGE_ACCESS_LABELS[c.access_level]}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-500">{CHALLENGE_MODE_LABELS[c.mission_mode]}</span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-white leading-snug">{c.title}</h2>
                    <p className="text-xs text-zinc-400 font-mono mt-0.5 truncate">/challenges/{c.slug}</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {c.start_date} ~ {c.end_date} ({c.total_days}일)
                    </p>
                    {c.cohort && (
                      <p className="text-xs text-[#C6A66B] mt-0.5">기수: {c.cohort.title}</p>
                    )}
                  </div>

                  <div className="text-xs text-zinc-400 flex items-center gap-3">
                    <span>참여자 {c.participant_count}명</span>
                    <span>·</span>
                    <span>완료 체크 {c.checkin_count}건</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/admin/challenges/${c.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-xs font-bold hover:bg-[#D6B87E]"
                  >
                    <Table2 className="w-3.5 h-3.5" /> 현황 표·관리
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleCopyShareUrl(c.slug)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-xs hover:bg-zinc-700 cursor-pointer"
                  >
                    {copiedSlug === c.slug ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> 복사됨
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> 링크 복사
                      </>
                    )}
                  </button>
                  <Link
                    href={`/challenges/${c.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-xs hover:bg-zinc-700"
                    title="수강생 화면 열기"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openCloneModal(c)}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-xs hover:bg-zinc-700 cursor-pointer"
                    title="복제 (미션·설정만)"
                  >
                    <Files className="w-3.5 h-3.5" />
                  </button>
                  {c.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(c, 'ended')}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 text-amber-300 text-xs hover:bg-zinc-700 cursor-pointer"
                      title="챌린지 종료 (기록 보존)"
                    >
                      <StopCircle className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStatusChange(c, c.status === 'archived' ? 'ended' : 'archived')}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs hover:bg-zinc-700 cursor-pointer"
                    title={c.status === 'archived' ? '보관 해제' : '보관함 이동'}
                  >
                    {c.status === 'archived' ? (
                      <RotateCcw className="w-3.5 h-3.5" />
                    ) : (
                      <Archive className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {!hasRecords && (
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 text-xs cursor-pointer ml-auto"
                      title="영구 삭제 (참여 기록 0건일 때만 가능)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 새 챌린지 생성 모달 */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-lg font-bold text-white">새 챌린지 만들기</h2>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">챌린지 제목 *</label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="예: 14일 매일 글쓰기 챌린지 1기"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">고유 공유 주소 (비우면 자동 생성)</label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-500 font-mono">/challenges/</span>
                <input
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="writing-14d-1st"
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">시작일 (KST) *</label>
                <input
                  required
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">종료일 (KST) *</label>
                <input
                  required
                  type="date"
                  value={newEndDate}
                  onChange={(e) => setNewEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">미션 방식</label>
                <select
                  value={newMode}
                  onChange={(e) => setNewMode(e.target.value as ChallengeMissionMode)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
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
                  value={newThreshold}
                  onChange={(e) => setNewThreshold(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">
                {newMode === 'same' ? '매일 미션 제목 *' : '기본 미션 제목 (날짜별 미션 미입력 시 대체 표시)'}
              </label>
              <input
                required={newMode === 'same'}
                value={newDefaultMission}
                onChange={(e) => setNewDefaultMission(e.target.value)}
                placeholder="예: 오늘의 감정 한 문단 기록하기"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">참여 권한</label>
                <select
                  value={newAccess}
                  onChange={(e) => setNewAccess(e.target.value as ChallengeAccessLevel)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  <option value="member">전체 회원 (로그인)</option>
                  <option value="cohort">특정 기수 (수강·보충권)</option>
                </select>
              </div>
              {newAccess === 'cohort' && (
                <div className="space-y-1">
                  <label className="text-xs text-zinc-300 font-semibold">연결 기수 *</label>
                  <select
                    required
                    value={newCohortId}
                    onChange={(e) => setNewCohortId(e.target.value)}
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
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">안내 설명 (선택)</label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={newAllowPast}
                onChange={(e) => setNewAllowPast(e.target.checked)}
                className="mt-0.5 accent-[#C6A66B]"
              />
              <span className="text-xs text-zinc-200 leading-relaxed">
                <strong className="text-[#E5D3B3]">지난 날짜 완료 체크 허용 (기본값)</strong>
                <br />
                <span className="text-zinc-400">
                  해제하면 당일(오늘 KST) 미션만 체크할 수 있습니다. 미래 날짜는 항상 차단됩니다.
                </span>
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-sm text-zinc-300 hover:bg-zinc-700 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? '생성 중...' : '챌린지 생성'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 복제 모달 */}
      {cloneTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleClone}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-lg w-full p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-white">챌린지 복제 (미션·설정만 복제)</h2>
              <p className="text-xs text-zinc-400 mt-1">
                기존 참여자와 완료 체크 기록은 복제되지 않으며, 날짜별 미션은 새 시작일에 맞춰 자동 이동됩니다.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">새 챌린지 제목 *</label>
              <input
                required
                value={cloneTitle}
                onChange={(e) => setCloneTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">새 고유 주소 (slug) *</label>
              <input
                required
                value={cloneSlug}
                onChange={(e) => setCloneSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">새 시작일 (종료일은 기간 유지 자동 계산)</label>
              <input
                required
                type="date"
                value={cloneStartDate}
                onChange={(e) => setCloneStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">참여 권한</label>
                <select
                  value={cloneAccess}
                  onChange={(e) => setCloneAccess(e.target.value as ChallengeAccessLevel)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  <option value="member">전체 회원</option>
                  <option value="cohort">특정 기수</option>
                </select>
              </div>
              {cloneAccess === 'cohort' && (
                <div className="space-y-1">
                  <label className="text-xs text-zinc-300 font-semibold">대상 기수 *</label>
                  <select
                    required
                    value={cloneCohortId}
                    onChange={(e) => setCloneCohortId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                  >
                    <option value="">기수 선택</option>
                    {cohorts.map((co) => (
                      <option key={co.id} value={co.id}>
                        {co.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCloneTarget(null)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-sm text-zinc-300 hover:bg-zinc-700 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? '복제 중...' : '챌린지 복제'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
