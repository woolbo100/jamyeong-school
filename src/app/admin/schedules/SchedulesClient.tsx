'use client';

import React, { useState } from 'react';
import { CalendarDays, Plus, Copy, Pencil, Trash2 } from 'lucide-react';
import { EVENT_TYPE_META } from '@/components/schedule/EducationCalendar';
import { formatKstFullDateTime, formatKstTime, isoToKstInputValue, shiftKstInputDays } from '@/lib/kst-date';

export interface SimpleOption {
  id: string;
  label: string;
}

export interface AdminScheduleRow {
  id: string;
  title: string;
  description: string | null;
  event_type: 'regular' | 'free_class' | 'oneday' | 'makeup';
  visibility: 'public' | 'cohort';
  cohort_id: string | null;
  product_id: string | null;
  starts_at: string;
  ends_at: string;
  apply_url: string | null;
  status: string;
  join_url: string;
  join_url_access: 'public' | 'member' | 'cohort' | 'none';
  cohort?: { id: string; cohort_code: string; title: string } | null;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  event_type: 'regular' as AdminScheduleRow['event_type'],
  visibility: 'public' as AdminScheduleRow['visibility'],
  cohort_id: '',
  product_id: '',
  starts_at: '',
  ends_at: '',
  join_url: '',
  join_url_access: 'cohort' as AdminScheduleRow['join_url_access'],
  apply_url: '',
};

const ACCESS_LABELS: Record<string, string> = {
  public: '전체 공개 링크',
  member: '로그인 회원 전용',
  cohort: '해당 기수 수강생 전용',
  none: '링크 비공개',
};

export default function SchedulesClient({
  initialSchedules,
  cohorts,
  products,
  migrationPending,
}: {
  initialSchedules: AdminScheduleRow[];
  cohorts: SimpleOption[];
  products: SimpleOption[];
  migrationPending: boolean;
}) {
  const [schedules, setSchedules] = useState<AdminScheduleRow[]>(initialSchedules);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const url = editingId ? `/api/admin/schedules/${editingId}` : '/api/admin/schedules';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(`오류: ${data.message || '저장 실패'}`);
        return;
      }
      if (editingId) {
        setSchedules((prev) => prev.map((s) => (s.id === editingId ? data.schedule : s)));
        setNotice('일정이 수정되었습니다.');
      } else {
        setSchedules((prev) => [data.schedule, ...prev]);
        setNotice('새 교육 일정이 등록되었습니다.');
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (row: AdminScheduleRow) => {
    setEditingId(row.id);
    setForm({
      title: row.title,
      description: row.description || '',
      event_type: row.event_type,
      visibility: row.visibility,
      cohort_id: row.cohort_id || '',
      product_id: row.product_id || '',
      starts_at: isoToKstInputValue(row.starts_at),
      ends_at: isoToKstInputValue(row.ends_at),
      join_url: row.join_url || '',
      join_url_access: row.join_url_access || 'cohort',
      apply_url: row.apply_url || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** 기존 일정 복제 (날짜를 KST 기준 +7일로 자동 이동해 반복 수업 등록 편의성 제공) */
  const handleDuplicate = (row: AdminScheduleRow) => {
    setEditingId(null);
    setForm({
      title: `${row.title} (복사)`,
      description: row.description || '',
      event_type: row.event_type,
      visibility: row.visibility,
      cohort_id: row.cohort_id || '',
      product_id: row.product_id || '',
      starts_at: shiftKstInputDays(row.starts_at, 7),
      ends_at: shiftKstInputDays(row.ends_at, 7),
      join_url: row.join_url || '',
      join_url_access: row.join_url_access || 'cohort',
      apply_url: row.apply_url || '',
    });
    setNotice('기존 일정을 복제해 입력란에 채웠습니다 (+7일 자동 이동). 날짜와 내용을 수정한 뒤 저장해 주세요.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (row: AdminScheduleRow) => {
    if (!confirm(`[${row.title}] 일정을 삭제할까요?`)) return;
    const res = await fetch(`/api/admin/schedules/${row.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok && data.ok) {
      setSchedules((prev) => prev.filter((s) => s.id !== row.id));
      setNotice('일정이 삭제되었습니다.');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
          <CalendarDays className="w-6 h-6 text-[#8E6D38]" />
          교육 일정 달력 관리
        </h1>
        <p className="text-sm text-[#7C6656] mt-1">
          모든 일시는 한국시간(Asia/Seoul, KST) 기준으로 저장되며, 일정 공개 범위와 접속 링크 권한을 독립적으로 설정합니다.
        </p>
      </div>

      {migrationPending && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-sm text-amber-900">
          <strong>DB 마이그레이션 승인 대기 중:</strong> <code>supabase/migrations/20261229_001_education_schedules.sql</code> 적용 후 일정 저장이 활성화됩니다.
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C6A66B]/40 text-sm text-[#2E2723]">{notice}</div>
      )}

      {/* 등록 · 수정 · 복제 폼 */}
      <form onSubmit={handleSubmit} className="bg-white border border-[#E8DFD3] rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#8E6D38]" />
            {editingId ? '일정 수정' : '새 교육 일정 등록'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-semibold text-[#8C7B6E] underline cursor-pointer">
              수정 취소
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">일정명 *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: AI 브랜딩 1기 1주차 라이브 강의"
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">수업 유형 *</label>
            <select
              value={form.event_type}
              onChange={(e) => setForm({ ...form, event_type: e.target.value as AdminScheduleRow['event_type'] })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="regular">정규 강의 (골드)</option>
              <option value="free_class">무료 특강 (에메랄드)</option>
              <option value="oneday">원데이 클래스 (앰버)</option>
              <option value="makeup">보충 수업 (스카이)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">시작 일시 (KST) *</label>
            <input
              required
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">종료 일시 (KST) *</label>
            <input
              required
              type="datetime-local"
              value={form.ends_at}
              onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">일정 공개 범위 *</label>
            <select
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value as AdminScheduleRow['visibility'] })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="public">전체 공개 (공개 달력 노출)</option>
              <option value="cohort">기수별 공개 (해당 기수·보충 수강생 전용)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">연결 기수 (기수별 공개/링크 시 필수)</label>
            <select
              value={form.cohort_id}
              onChange={(e) => setForm({ ...form, cohort_id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="">선택 안 함</option>
              {cohorts.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">연결 상품 (선택)</label>
            <select
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="">선택 안 함</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">접속 링크 공개 권한 (별도 보안 분리)</label>
            <select
              value={form.join_url_access}
              onChange={(e) => setForm({ ...form, join_url_access: e.target.value as AdminScheduleRow['join_url_access'] })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="cohort">해당 기수 수강생 전용 (권장)</option>
              <option value="member">로그인 회원 전용</option>
              <option value="public">전체 공개 (무료특강 등)</option>
              <option value="none">접속 링크 미노출</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">강의실 접속 링크 (Zoom / Google Meet 등)</label>
            <input
              type="url"
              value={form.join_url}
              onChange={(e) => setForm({ ...form, join_url: e.target.value })}
              placeholder="https://zoom.us/j/..."
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">신청 페이지 링크 (선택)</label>
            <input
              value={form.apply_url}
              onChange={(e) => setForm({ ...form, apply_url: e.target.value })}
              placeholder="/oneday 또는 /apply"
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5C4E42] mb-1">강의 설명 / 준비물 안내</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="수업 주제, 사전 준비물 등을 입력해 주세요."
            className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || migrationPending}
            className="px-5 py-2.5 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold hover:bg-[#b59355] cursor-pointer disabled:opacity-50"
          >
            {saving ? '저장 중...' : editingId ? '일정 수정 저장' : '일정 등록'}
          </button>
        </div>
      </form>

      {/* 등록된 일정 목록 */}
      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#E8DFD3] font-bold text-[#2E2723]">
          등록된 교육 일정 ({schedules.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">유형 / 일정명</th>
                <th className="py-3 px-4">일시 (KST)</th>
                <th className="py-3 px-4">공개 / 링크 권한</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {schedules.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-[#8C7B6E]">등록된 교육 일정이 없습니다.</td></tr>
              ) : (
                schedules.map((row) => {
                  const meta = EVENT_TYPE_META[row.event_type] || EVENT_TYPE_META.regular;
                  return (
                    <tr key={row.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border mr-2 ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        <span className="font-semibold text-[#2E2723]">{row.title}</span>
                        {row.cohort && <div className="text-xs text-[#8E6D38] mt-0.5">{row.cohort.title}</div>}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C4E42] whitespace-nowrap">
                        {formatKstFullDateTime(row.starts_at)} ~ {formatKstTime(row.ends_at)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C4E42]">
                        <div>달력: {row.visibility === 'public' ? '전체 공개' : '기수 전용'}</div>
                        <div className="text-[#8E6D38]">링크: {ACCESS_LABELS[row.join_url_access] || row.join_url_access}</div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#C6A66B]/50 text-[#7A5B26] text-xs font-semibold hover:bg-[#FAF7F2] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" /> 복제
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E0D5C5] text-[#4A3F35] text-xs font-semibold hover:bg-[#FAF7F2] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> 수정
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> 삭제
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
