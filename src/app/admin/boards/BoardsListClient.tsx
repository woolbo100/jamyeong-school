'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Copy,
  Check,
  ExternalLink,
  Archive,
  RotateCcw,
  Trash2,
  Files,
  LayoutGrid,
  Settings2,
} from 'lucide-react';
import {
  BOARD_ACCESS_LABELS,
  BOARD_BG_PRESETS,
  BOARD_PURPOSE_LABELS,
  type BoardAccessLevel,
  type BoardPurposeType,
  type BoardStatus,
} from '@/lib/boards/types';

interface CohortOption {
  id: string;
  title: string;
  cohort_code: string;
  status: string;
}

interface BoardSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  purpose_type: BoardPurposeType;
  access_level: BoardAccessLevel;
  cohort_id: string | null;
  cohort: { id: string; title: string; cohort_code: string } | null;
  status: BoardStatus;
  bg_color: string;
  column_count: number;
  card_count: number;
  updated_at: string;
}

export default function BoardsListClient() {
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [cohorts, setCohorts] = useState<CohortOption[]>([]);
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // 새 보드 생성 모달
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPurpose, setNewPurpose] = useState<BoardPurposeType>('course');
  const [newAccess, setNewAccess] = useState<BoardAccessLevel>('public');
  const [newCohortId, setNewCohortId] = useState('');
  const [newBgColor, setNewBgColor] = useState('#FAF7F2');

  // 보드 복제 모달 (기본값: 공통 자료만 복제)
  const [cloneTarget, setCloneTarget] = useState<BoardSummary | null>(null);
  const [cloneTitle, setCloneTitle] = useState('');
  const [cloneSlug, setCloneSlug] = useState('');
  const [cloneAccess, setCloneAccess] = useState<BoardAccessLevel>('cohort');
  const [cloneCohortId, setCloneCohortId] = useState('');
  const [cloneIncludeRecordings, setCloneIncludeRecordings] = useState(false);

  const loadBoards = useCallback(async (st: string, q: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: st });
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/admin/boards?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) {
        setBoards(data.boards || []);
        setCohorts(data.cohorts || []);
        setMigrationPending(Boolean(data.migrationPending));
      } else {
        setNotice(data.message || '보드 목록을 불러오지 못했습니다.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ status: statusFilter });
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    fetch(`/api/admin/boards?${params.toString()}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok) {
          setBoards(data.boards || []);
          setCohorts(data.cohorts || []);
          setMigrationPending(Boolean(data.migrationPending));
        } else {
          setNotice(data.message || '보드 목록을 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadBoards(statusFilter, searchQuery);
  };

  const handleCopyShareUrl = async (slug: string) => {
    const shareUrl = `${window.location.origin}/boards/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((cur) => (cur === slug ? null : cur)), 2000);
    } catch {
      setNotice(`공유 주소: ${shareUrl}`);
    }
  };

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          slug: newSlug || undefined,
          description: newDesc || null,
          purpose_type: newPurpose,
          access_level: newAccess,
          cohort_id: newAccess === 'cohort' ? newCohortId : newCohortId || null,
          bg_color: newBgColor,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '보드 생성 실패');
        return;
      }
      setCreateOpen(false);
      setNewTitle('');
      setNewSlug('');
      setNewDesc('');
      setNotice(`"${data.board.title}" 보드가 생성되었습니다.`);
      await loadBoards(statusFilter, searchQuery);
    } finally {
      setSubmitting(false);
    }
  };

  const openCloneModal = (b: BoardSummary) => {
    setCloneTarget(b);
    setCloneTitle(`${b.title} (새 기수)`);
    setCloneSlug(`${b.slug}-copy-${Date.now().toString(36).slice(-3)}`);
    setCloneAccess(b.access_level);
    setCloneCohortId(b.cohort_id || '');
    setCloneIncludeRecordings(false); // 기본값: 공통 자료만 복제
  };

  const handleCloneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloneTarget) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/boards/${cloneTarget.id}/clone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: cloneTitle,
          slug: cloneSlug,
          access_level: cloneAccess,
          cohort_id: cloneAccess === 'cohort' ? cloneCohortId : cloneCohortId || null,
          includeRecordings: cloneIncludeRecordings,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '보드 복제 실패');
        return;
      }
      setCloneTarget(null);
      setNotice(
        `복제 완료: 카테고리 ${data.clonedColumnCount}개, 카드 ${data.clonedCardCount}개 복제 (녹화본 ${data.excludedRecordingCount}개 제외)`
      );
      await loadBoards(statusFilter, searchQuery);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleArchive = async (b: BoardSummary) => {
    const nextStatus = b.status === 'active' ? 'archived' : 'active';
    const res = await fetch(`/api/admin/boards/${b.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setNotice(data.message || '상태 변경 실패');
      return;
    }
    setNotice(nextStatus === 'archived' ? '보드가 보관함으로 이동되었습니다.' : '보드가 운영중으로 복원되었습니다.');
    await loadBoards(statusFilter, searchQuery);
  };

  const handleDeleteBoard = async (b: BoardSummary) => {
    if (!confirm(`"${b.title}" 보드를 영구 삭제할까요?\n(복제된 다른 보드에서 공유 중인 파일은 안전하게 유지됩니다.)`)) {
      return;
    }
    const res = await fetch(`/api/admin/boards/${b.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setNotice(data.message || '보드 삭제 실패');
      return;
    }
    setNotice('보드가 삭제되었습니다.');
    await loadBoards(statusFilter, searchQuery);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-[#C6A66B]" />
            교육 콘텐츠 보드
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            패들렛을 대체하는 카드형 독립 교육 자료실입니다. 보드마다 고유 URL(`/boards/주소`)을 발급해 바로 공유할 수 있습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 새 보드 만들기
        </button>
      </div>

      {migrationPending && (
        <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs">
          DB 마이그레이션(`20261229_002_content_boards.sql`)이 아직 적용되지 않았습니다. 승인 후 DB 적용 시 정상 동작합니다.
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#C6A66B]/15 border border-[#C6A66B]/40 text-sm text-[#FAF7F2]">
          {notice}
        </div>
      )}

      {/* 검색 및 운영중/보관 필터 */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-3">
        <div className="flex items-center gap-1.5">
          {(
            [
              { key: 'active', label: '운영중' },
              { key: 'archived', label: '보관함' },
              { key: 'all', label: '전체' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#C6A66B] text-[#0B0B10]'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="보드 제목 또는 주소 검색..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C6A66B]"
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

      {/* 보드 목록 */}
      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-400">보드 목록을 불러오는 중...</div>
      ) : boards.length === 0 ? (
        <div className="py-16 text-center bg-zinc-900/40 border border-zinc-800 rounded-2xl space-y-2">
          <p className="text-sm text-zinc-300 font-medium">표시할 교육 콘텐츠 보드가 없습니다.</p>
          <p className="text-xs text-zinc-500">우측 상단의 &apos;새 보드 만들기&apos; 버튼으로 첫 보드를 생성해 보세요.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {boards.map((b) => (
            <div
              key={b.id}
              className="bg-zinc-900/70 border border-zinc-800 hover:border-[#C6A66B]/50 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                      style={{ backgroundColor: b.bg_color }}
                      title={`배경색 ${b.bg_color}`}
                    />
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#C6A66B]/15 text-[#E5D3B3]">
                      {BOARD_PURPOSE_LABELS[b.purpose_type]}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] bg-zinc-800 text-zinc-300">
                      {BOARD_ACCESS_LABELS[b.access_level]}
                    </span>
                  </div>
                  {b.status === 'archived' && (
                    <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-700 text-zinc-300 font-bold">
                      보관됨
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold text-white leading-snug">{b.title}</h2>
                  <p className="text-xs text-zinc-400 mt-1 font-mono truncate">/boards/{b.slug}</p>
                  {b.cohort && (
                    <p className="text-xs text-[#C6A66B] mt-1">연결 기수: {b.cohort.title}</p>
                  )}
                </div>

                <div className="text-xs text-zinc-500 flex items-center gap-3">
                  <span>카테고리 {b.column_count}개</span>
                  <span>·</span>
                  <span>자료 카드 {b.card_count}개</span>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center gap-1.5">
                <Link
                  href={`/admin/boards/${b.id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-xs font-bold hover:bg-[#D6B87E]"
                >
                  <Settings2 className="w-3.5 h-3.5" /> 보드 편집
                </Link>
                <button
                  type="button"
                  onClick={() => handleCopyShareUrl(b.slug)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-xs hover:bg-zinc-700 cursor-pointer"
                >
                  {copiedSlug === b.slug ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> 복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> URL 복사
                    </>
                  )}
                </button>
                <Link
                  href={`/boards/${b.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-xs hover:bg-zinc-700"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> 보기
                </Link>
                <button
                  type="button"
                  onClick={() => openCloneModal(b)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-200 text-xs hover:bg-zinc-700 cursor-pointer"
                >
                  <Files className="w-3.5 h-3.5" /> 복제
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleArchive(b)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs hover:bg-zinc-700 cursor-pointer"
                  title={b.status === 'active' ? '보관함 이동' : '운영중으로 복원'}
                >
                  {b.status === 'active' ? (
                    <Archive className="w-3.5 h-3.5" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteBoard(b)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 text-xs cursor-pointer ml-auto"
                  title="영구 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 새 보드 생성 모달 */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBoard}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-lg font-bold text-white">새 교육 콘텐츠 보드 만들기</h2>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">보드 제목 *</label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="예: 감성출판 3기 교육 자료실"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">
                고유 공유 주소 (영문 소문자·숫자·하이픈, 비우면 자동 생성)
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-500 font-mono">/boards/</span>
                <input
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="earth-3rd"
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">운영 목적</label>
                <select
                  value={newPurpose}
                  onChange={(e) => setNewPurpose(e.target.value as BoardPurposeType)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  {Object.entries(BOARD_PURPOSE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">접근 권한</label>
                <select
                  value={newAccess}
                  onChange={(e) => setNewAccess(e.target.value as BoardAccessLevel)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  {Object.entries(BOARD_ACCESS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {newAccess === 'public' && (
              <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-lg p-2.5">
                안내: 링크 공개 보드는 검색엔진 색인에서 제외(noindex)되지만, 링크를 아는 누구나 열람할 수 있습니다. 수강생 전용 자료는 &apos;기수 전용&apos;을 선택해 주세요.
              </p>
            )}

            {newAccess === 'cohort' && (
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">연결 기수 (정규·보충 수강권 자동 적용) *</label>
                <select
                  required
                  value={newCohortId}
                  onChange={(e) => setNewCohortId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  <option value="">기수를 선택해 주세요</option>
                  {cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.cohort_code})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">설명 (선택)</label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="수강생에게 보여줄 안내 문구"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-zinc-300 font-semibold">배경색 (기본: 자명 크림베이지)</label>
              <div className="flex flex-wrap items-center gap-2">
                {BOARD_BG_PRESETS.map((p) => (
                  <button
                    key={p.color}
                    type="button"
                    onClick={() => setNewBgColor(p.color)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                      newBgColor === p.color ? 'border-[#C6A66B] scale-110' : 'border-zinc-600'
                    }`}
                    style={{ backgroundColor: p.color }}
                    title={p.label}
                  />
                ))}
                <input
                  type="color"
                  value={newBgColor}
                  onChange={(e) => setNewBgColor(e.target.value)}
                  className="w-8 h-7 rounded bg-transparent cursor-pointer"
                />
              </div>
            </div>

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
                {submitting ? '생성 중...' : '보드 생성'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 보드 복제 모달 */}
      {cloneTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleCloneSubmit}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-lg w-full p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-white">이전 기수 보드 복제</h2>
              <p className="text-xs text-zinc-400 mt-1">원본: {cloneTarget.title}</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">새 보드 제목 *</label>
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

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">접근 권한</label>
                <select
                  value={cloneAccess}
                  onChange={(e) => setCloneAccess(e.target.value as BoardAccessLevel)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  {Object.entries(BOARD_ACCESS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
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
                    {cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={!cloneIncludeRecordings}
                onChange={(e) => setCloneIncludeRecordings(!e.target.checked)}
                className="mt-0.5 accent-[#C6A66B]"
              />
              <span className="text-xs text-zinc-200 leading-relaxed">
                <strong className="text-[#E5D3B3]">공통 자료만 복제 (강의 녹화본 제외 · 기본값)</strong>
                <br />
                <span className="text-zinc-400">
                  체크를 해제하면 이전 기수의 강의 녹화본 카드까지 모두 함께 복제됩니다.
                </span>
              </span>
            </label>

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
                {submitting ? '복제 중...' : '보드 복제하기'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
