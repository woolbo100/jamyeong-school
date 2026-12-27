'use client';

import React, { useState } from 'react';
import { BookOpen, Plus, UserPlus, Ban, RotateCcw } from 'lucide-react';

export interface SimpleProduct {
  id: string;
  name: string;
  product_type: string;
}

export interface AdminCohort {
  id: string;
  product_id: string;
  cohort_code: string;
  title: string;
  status: string;
  max_capacity: number | null;
  is_makeup_eligible: boolean;
  product?: { id: string; name: string } | null;
}

export interface AdminEnrollment {
  id: string;
  user_id: string;
  cohort_id: string;
  status: string;
  valid_from: string;
  valid_until: string | null;
  revoke_reason: string | null;
  cohort?: { id: string; cohort_code: string; title: string } | null;
  profile?: { name: string | null; email: string | null };
}

const COHORT_STATUS: Record<string, string> = {
  upcoming: '모집예정',
  recruiting: '모집중',
  in_progress: '진행중',
  closed: '종강',
  archived: '보관',
};

export default function CohortsClient({
  initialCohorts,
  courseProducts,
  initialEnrollments,
}: {
  initialCohorts: AdminCohort[];
  courseProducts: SimpleProduct[];
  initialEnrollments: AdminEnrollment[];
}) {
  const [cohorts, setCohorts] = useState<AdminCohort[]>(initialCohorts);
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>(initialEnrollments);
  const [cohortForm, setCohortForm] = useState({
    product_id: courseProducts[0]?.id || '',
    cohort_code: '',
    title: '',
    max_capacity: '',
  });
  const [grantForm, setGrantForm] = useState({
    cohort_id: initialCohorts[0]?.id || '',
    emailsText: '',
    grant_oneday_benefit: true,
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/cohorts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...cohortForm,
          max_capacity: cohortForm.max_capacity ? Number(cohortForm.max_capacity) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(`오류: ${data.message}`);
        return;
      }
      setCohorts((prev) => [data.cohort, ...prev]);
      if (!grantForm.cohort_id) setGrantForm((g) => ({ ...g, cohort_id: data.cohort.id }));
      setCohortForm((f) => ({ ...f, cohort_code: '', title: '', max_capacity: '' }));
      setNotice('새 기수가 등록되었습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleBatchGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const emails = grantForm.emailsText
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cohort_id: grantForm.cohort_id,
          emails,
          grant_oneday_benefit: grantForm.grant_oneday_benefit,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(`오류: ${data.message}`);
        return;
      }
      const listRes = await fetch('/api/admin/enrollments');
      const listData = await listRes.json();
      if (listRes.ok && listData.ok) {
        setEnrollments(listData.enrollments);
      }
      setGrantForm((g) => ({ ...g, emailsText: '' }));
      setNotice(
        `수강권 부여 완료: ${data.grantedCount}명 성공` +
          (data.notFound?.length ? ` / 미가입 이메일 ${data.notFound.length}건(${data.notFound.join(', ')})` : '')
      );
    } finally {
      setSaving(false);
    }
  };

  const updateEnrollmentStatus = async (id: string, status: 'active' | 'revoked') => {
    const res = await fetch('/api/admin/enrollments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, reason: status === 'revoked' ? '관리자 수동 회수' : null }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setEnrollments((prev) => prev.map((e) => (e.id === id ? { ...e, status: data.enrollment.status } : e)));
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#8E6D38]" />
          기수 · 수강권 관리
        </h1>
        <p className="text-sm text-[#7C6656] mt-1">기수 생성, 수강권 수동 부여/회수 및 기존 수강생 일괄 권한 부여를 관리합니다.</p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C6A66B]/40 text-sm text-[#2E2723]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. 기수 등록 */}
        <form onSubmit={handleCreateCohort} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3.5 shadow-sm">
          <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#8E6D38]" /> 새 기수 등록
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">연결 강의 상품</label>
            <select
              required
              value={cohortForm.product_id}
              onChange={(e) => setCohortForm({ ...cohortForm, product_id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="">상품을 먼저 등록/선택하세요</option>
              {courseProducts.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">기수 코드</label>
              <input
                required
                value={cohortForm.cohort_code}
                onChange={(e) => setCohortForm({ ...cohortForm, cohort_code: e.target.value })}
                placeholder="AI-BRAND-01"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C4E42] mb-1">정원 (선택)</label>
              <input
                type="number"
                min={1}
                value={cohortForm.max_capacity}
                onChange={(e) => setCohortForm({ ...cohortForm, max_capacity: e.target.value })}
                placeholder="30"
                className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">기수명</label>
            <input
              required
              value={cohortForm.title}
              onChange={(e) => setCohortForm({ ...cohortForm, title: e.target.value })}
              placeholder="AI 브랜딩 마스터 1기"
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-[#2E2723] text-[#FAF7F2] text-sm font-bold hover:bg-[#433830] cursor-pointer"
          >
            기수 추가
          </button>
        </form>

        {/* 2. 수강권 단건·일괄 부여 */}
        <form onSubmit={handleBatchGrant} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3.5 shadow-sm">
          <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#8E6D38]" /> 기존 수강생 일괄 / 수동 수강권 부여
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">대상 기수</label>
            <select
              required
              value={grantForm.cohort_id}
              onChange={(e) => setGrantForm({ ...grantForm, cohort_id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="">기수를 선택하세요</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>[{c.cohort_code}] {c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4E42] mb-1">회원 이메일 (줄바꿈 또는 쉼표로 여러 명 일괄 입력)</label>
            <textarea
              required
              rows={3}
              value={grantForm.emailsText}
              onChange={(e) => setGrantForm({ ...grantForm, emailsText: e.target.value })}
              placeholder={"student1@example.com\nstudent2@example.com"}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#4A3F35] cursor-pointer">
            <input
              type="checkbox"
              checked={grantForm.grant_oneday_benefit}
              onChange={(e) => setGrantForm({ ...grantForm, grant_oneday_benefit: e.target.checked })}
            />
            원데이 클래스 2회 참석 혜택 함께 부여
          </label>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold hover:bg-[#b59355] cursor-pointer"
          >
            수강권 일괄 부여 실행
          </button>
        </form>
      </div>

      {/* 기수 목록 */}
      <div className="bg-white border border-[#E8DFD3] rounded-2xl p-5 shadow-sm">
        <h2 className="text-base font-bold text-[#2E2723] mb-3">등록된 기수 ({cohorts.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {cohorts.map((c) => (
            <div key={c.id} className="p-4 rounded-xl border border-[#E8DFD3] bg-[#FAF7F2]/60">
              <div className="flex items-center justify-between text-xs text-[#8E6D38] font-bold">
                <span>{c.cohort_code}</span>
                <span>{COHORT_STATUS[c.status] || c.status}</span>
              </div>
              <div className="font-bold text-[#2E2723] mt-1">{c.title}</div>
              <div className="text-xs text-[#7C6656] mt-1">{c.product?.name || '-'}</div>
            </div>
          ))}
          {cohorts.length === 0 && <p className="text-sm text-[#8C7B6E]">등록된 기수가 없습니다.</p>}
        </div>
      </div>

      {/* 수강권 목록 */}
      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#E8DFD3] font-bold text-[#2E2723]">
          발급된 수강권 ({enrollments.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">수강생</th>
                <th className="py-3 px-4">기수</th>
                <th className="py-3 px-4">상태</th>
                <th className="py-3 px-4 text-right">권한 관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {enrollments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#8C7B6E]">발급된 수강권이 없습니다.</td>
                </tr>
              ) : (
                enrollments.map((enr) => (
                  <tr key={enr.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#2E2723]">{enr.profile?.name || '회원'}</div>
                      <div className="text-xs text-[#8C7B6E]">{enr.profile?.email || enr.user_id}</div>
                    </td>
                    <td className="py-3 px-4 text-[#4A3F35]">
                      {enr.cohort?.title || enr.cohort_id}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        enr.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {enr.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {enr.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => updateEnrollmentStatus(enr.id, 'revoked')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" /> 회수
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateEnrollmentStatus(enr.id, 'active')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> 복구
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
