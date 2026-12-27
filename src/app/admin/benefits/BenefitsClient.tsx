'use client';

import React, { useState } from 'react';
import { Sparkles, Check, RotateCcw, Plus } from 'lucide-react';

export interface OnedayBenefitRow {
  id: string;
  user_id: string;
  total_credits: number;
  used_credits: number;
  remaining_credits: number;
  status: string;
  profile?: { name: string | null; email: string | null };
}

export interface MakeupGrantRow {
  id: string;
  user_id: string;
  status: string;
  valid_until: string;
  reason: string | null;
  target_cohort?: { id: string; cohort_code: string; title: string } | null;
  profile?: { name: string | null; email: string | null };
}

export default function BenefitsClient({
  initialBenefits,
  initialGrants,
  enrollmentOptions,
  cohortOptions,
}: {
  initialBenefits: OnedayBenefitRow[];
  initialGrants: MakeupGrantRow[];
  enrollmentOptions: Array<{ id: string; label: string }>;
  cohortOptions: Array<{ id: string; label: string }>;
}) {
  const [benefits, setBenefits] = useState<OnedayBenefitRow[]>(initialBenefits);
  const [grants, setGrants] = useState<MakeupGrantRow[]>(initialGrants);
  const [notice, setNotice] = useState<string | null>(null);

  const [onedayForm, setOnedayForm] = useState({ email: '', total_credits: '2', reason: '정규과정 수강생 혜택' });
  const [makeupForm, setMakeupForm] = useState({
    source_enrollment_id: enrollmentOptions[0]?.id || '',
    target_cohort_id: cohortOptions[0]?.id || '',
    valid_until: '',
    reason: '보충 수강 승인',
  });

  const refreshBenefits = async () => {
    const res = await fetch('/api/admin/benefits/oneday');
    const data = await res.json();
    if (res.ok && data.ok) setBenefits(data.benefits);
  };

  const refreshGrants = async () => {
    const res = await fetch('/api/admin/benefits/makeup');
    const data = await res.json();
    if (res.ok && data.ok) setGrants(data.grants);
  };

  const handleGrantOneday = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/admin/benefits/oneday', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...onedayForm, total_credits: Number(onedayForm.total_credits || 2) }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return setNotice(`오류: ${data.message}`);
    setOnedayForm({ email: '', total_credits: '2', reason: '정규과정 수강생 혜택' });
    setNotice('원데이 참석 혜택이 부여되었습니다.');
    await refreshBenefits();
  };

  const handleOnedayAction = async (b: OnedayBenefitRow, action: 'use' | 'restore') => {
    const titleOrReason = prompt(
      action === 'use' ? '참석한 원데이 클래스명을 입력해 주세요:' : '차감 취소 및 복구 사유를 입력해 주세요:'
    );
    if (!titleOrReason) return;
    setNotice(null);
    const res = await fetch('/api/admin/benefits/oneday', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        action === 'use'
          ? { id: b.id, action: 'use', oneday_title: titleOrReason, reason: '관리자 참석 차감' }
          : { id: b.id, action: 'restore', reason: titleOrReason }
      ),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return setNotice(`오류: ${data.message}`);
    setNotice(action === 'use' ? '원데이 참석 1회가 차감되었습니다.' : '원데이 참석권 1회가 복구되었습니다.');
    await refreshBenefits();
  };

  const handleGrantMakeup = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/admin/benefits/makeup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(makeupForm),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return setNotice(`오류: ${data.message}`);
    setNotice('보충 수강 권한이 부여되었습니다.');
    await refreshGrants();
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#8E6D38]" />
          보충 수강 · 원데이 2회 혜택 관리
        </h1>
        <p className="text-sm text-[#7C6656] mt-1">정규 수강생의 원데이 클래스 2회 참석권 차감·복구 및 기수별 보충 수강 권한을 관리합니다.</p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C6A66B]/40 text-sm text-[#2E2723]">{notice}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleGrantOneday} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#8E6D38]" /> 원데이 참석 혜택 수동 부여
          </h2>
          <input
            required
            type="email"
            value={onedayForm.email}
            onChange={(e) => setOnedayForm({ ...onedayForm, email: e.target.value })}
            placeholder="회원 이메일"
            className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              min={1}
              value={onedayForm.total_credits}
              onChange={(e) => setOnedayForm({ ...onedayForm, total_credits: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
            <input
              required
              value={onedayForm.reason}
              onChange={(e) => setOnedayForm({ ...onedayForm, reason: e.target.value })}
              placeholder="부여 사유"
              className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <button type="submit" className="w-full py-2 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold cursor-pointer">
            원데이 혜택 부여
          </button>
        </form>

        <form onSubmit={handleGrantMakeup} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#8E6D38]" /> 보충 수강 권한 부여
          </h2>
          <select
            required
            value={makeupForm.source_enrollment_id}
            onChange={(e) => setMakeupForm({ ...makeupForm, source_enrollment_id: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
          >
            <option value="">원본 수강권 선택</option>
            {enrollmentOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          <select
            required
            value={makeupForm.target_cohort_id}
            onChange={(e) => setMakeupForm({ ...makeupForm, target_cohort_id: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
          >
            <option value="">허용 보충 기수 선택</option>
            {cohortOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="date"
              value={makeupForm.valid_until}
              onChange={(e) => setMakeupForm({ ...makeupForm, valid_until: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
            <input
              required
              value={makeupForm.reason}
              onChange={(e) => setMakeupForm({ ...makeupForm, reason: e.target.value })}
              placeholder="사유"
              className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
          </div>
          <button type="submit" className="w-full py-2 rounded-xl bg-[#2E2723] text-[#FAF7F2] text-sm font-bold cursor-pointer">
            보충 수강 부여
          </button>
        </form>
      </div>

      {/* 원데이 혜택 목록 */}
      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E8DFD3] font-bold text-[#2E2723]">원데이 참석 혜택 현황 ({benefits.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">회원</th>
                <th className="py-3 px-4">사용 / 총 횟수 (잔여)</th>
                <th className="py-3 px-4">상태</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {benefits.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-[#8C7B6E]">부여된 원데이 혜택이 없습니다.</td></tr>
              ) : (
                benefits.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#2E2723]">{b.profile?.name || '회원'}</div>
                      <div className="text-xs text-[#8C7B6E]">{b.profile?.email || b.user_id}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#2E2723]">
                      {b.used_credits} / {b.total_credits}회 <span className="text-[#8E6D38]">(잔여 {b.remaining_credits}회)</span>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">{b.status}</td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        type="button"
                        disabled={b.remaining_credits <= 0 || b.status !== 'active'}
                        onClick={() => handleOnedayAction(b, 'use')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                      >
                        <Check className="w-3.5 h-3.5" /> 1회 차감
                      </button>
                      <button
                        type="button"
                        disabled={b.used_credits <= 0}
                        onClick={() => handleOnedayAction(b, 'restore')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E0D5C5] text-xs font-semibold text-[#4A3F35] cursor-pointer disabled:opacity-40"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> 1회 복구
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 보충 수강 목록 */}
      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E8DFD3] font-bold text-[#2E2723]">보충 수강 부여 이력 ({grants.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">회원</th>
                <th className="py-3 px-4">보충 허용 기수</th>
                <th className="py-3 px-4">만료일</th>
                <th className="py-3 px-4">사유 / 상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {grants.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-[#8C7B6E]">부여된 보충 수강 이력이 없습니다.</td></tr>
              ) : (
                grants.map((g) => (
                  <tr key={g.id}>
                    <td className="py-3 px-4 text-xs">{g.profile?.email || g.user_id}</td>
                    <td className="py-3 px-4 font-semibold text-[#2E2723]">{g.target_cohort?.title || '-'}</td>
                    <td className="py-3 px-4 text-xs text-[#5C4E42]">{new Date(g.valid_until).toLocaleDateString('ko-KR')}</td>
                    <td className="py-3 px-4 text-xs">{g.reason || '-'} ({g.status})</td>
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
