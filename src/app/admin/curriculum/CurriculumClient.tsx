'use client';

import React, { useEffect, useState } from 'react';
import { PlaySquare, Plus, Eye, EyeOff } from 'lucide-react';

export interface CohortOption {
  id: string;
  cohort_code: string;
  title: string;
}

interface ModuleRow {
  id: string;
  title: string;
  sort_order: number;
  is_published: boolean;
}

interface LessonRow {
  id: string;
  module_id: string;
  title: string;
  video_provider: string;
  video_id: string;
  playback_policy: string;
  sort_order: number;
  is_published: boolean;
}

export default function CurriculumClient({ cohorts }: { cohorts: CohortOption[] }) {
  const [cohortId, setCohortId] = useState(cohorts[0]?.id || '');
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const [modForm, setModForm] = useState({ title: '', sort_order: '10' });
  const [lessonForm, setLessonForm] = useState({
    module_id: '',
    title: '',
    video_provider: 'youtube_unlisted',
    video_id: '',
    playback_policy: 'enrolled_only',
    sort_order: '10',
  });

  const loadCurriculum = async (targetCohortId: string) => {
    if (!targetCohortId) return;
    const res = await fetch(`/api/admin/curriculum?cohortId=${encodeURIComponent(targetCohortId)}`);
    const data = await res.json();
    if (res.ok && data.ok) {
      setModules(data.modules);
      setLessons(data.lessons);
      if (data.modules.length > 0) {
        setLessonForm((prev) => ({ ...prev, module_id: prev.module_id || data.modules[0].id }));
      }
    }
  };

  useEffect(() => {
    if (!cohortId) return;
    let active = true;
    fetch(`/api/admin/curriculum?cohortId=${encodeURIComponent(cohortId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data?.ok) return;
        setModules(data.modules);
        setLessons(data.lessons);
        if (data.modules.length > 0) {
          setLessonForm((prev) => ({ ...prev, module_id: prev.module_id || data.modules[0].id }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [cohortId]);

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/admin/curriculum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'module', cohort_id: cohortId, title: modForm.title, sort_order: Number(modForm.sort_order || 10) }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return setNotice(`오류: ${data.message}`);
    setModForm({ title: '', sort_order: String(Number(modForm.sort_order || 10) + 10) });
    setNotice('새 주차(모듈)가 등록되었습니다.');
    await loadCurriculum(cohortId);
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/admin/curriculum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'lesson', cohort_id: cohortId, ...lessonForm, sort_order: Number(lessonForm.sort_order || 10) }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return setNotice(`오류: ${data.message}`);
    setLessonForm((f) => ({ ...f, title: '', video_id: '', sort_order: String(Number(f.sort_order || 10) + 10) }));
    setNotice('새 차시/VOD가 등록되었습니다.');
    await loadCurriculum(cohortId);
  };

  const togglePublish = async (kind: 'module' | 'lesson', id: string, current: boolean) => {
    const res = await fetch('/api/admin/curriculum', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, id, is_published: !current }),
    });
    if (res.ok) await loadCurriculum(cohortId);
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
            <PlaySquare className="w-6 h-6 text-[#8E6D38]" />
            커리큘럼 · VOD 관리
          </h1>
          <p className="text-sm text-[#7C6656] mt-1">기수별 주차(모듈), VOD 제공자/영상 ID, 공개 상태 및 순서를 코드 수정 없이 관리합니다.</p>
        </div>
        <select
          value={cohortId}
          onChange={(e) => setCohortId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E0D5C5] bg-white text-sm font-semibold text-[#2E2723]"
        >
          {cohorts.length === 0 && <option value="">먼저 기수를 등록하세요</option>}
          {cohorts.map((c) => <option key={c.id} value={c.id}>[{c.cohort_code}] {c.title}</option>)}
        </select>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C6A66B]/40 text-sm text-[#2E2723]">{notice}</div>
      )}

      {cohortId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 주차(모듈) 추가 */}
          <form onSubmit={handleAddModule} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3 shadow-sm">
            <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#8E6D38]" /> 주차(모듈) 생성
            </h2>
            <div className="flex gap-2">
              <input
                required
                value={modForm.title}
                onChange={(e) => setModForm({ ...modForm, title: e.target.value })}
                placeholder="예: 1주차 — 자기이해와 브랜드 기획"
                className="flex-1 px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
              <input
                type="number"
                value={modForm.sort_order}
                onChange={(e) => setModForm({ ...modForm, sort_order: e.target.value })}
                className="w-20 px-2.5 py-2 rounded-lg border border-[#E0D5C5] text-sm"
                title="정렬 순서"
              />
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-[#2E2723] text-[#FAF7F2] text-sm font-bold cursor-pointer">
              주차 추가
            </button>
          </form>

          {/* 차시/VOD 추가 */}
          <form onSubmit={handleAddLesson} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3 shadow-sm">
            <h2 className="text-base font-bold text-[#2E2723] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#8E6D38]" /> 차시 · VOD / 실습 링크 등록
            </h2>
            <select
              required
              value={lessonForm.module_id}
              onChange={(e) => setLessonForm({ ...lessonForm, module_id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
            >
              <option value="">주차(모듈) 선택</option>
              {modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
            <input
              required
              value={lessonForm.title}
              onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              placeholder="차시 제목 (예: 1강 오리엔테이션 녹화본)"
              className="w-full px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={lessonForm.video_provider}
                onChange={(e) => setLessonForm({ ...lessonForm, video_provider: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm bg-white"
              >
                <option value="youtube_unlisted">YouTube (일부공개)</option>
                <option value="vimeo">Vimeo</option>
                <option value="cloudflare_stream">Cloudflare Stream</option>
                <option value="direct_url">직접 영상 URL (테스트 MP4)</option>
                <option value="custom">외부 제작 도구 / 링크</option>
              </select>
              <input
                required
                value={lessonForm.video_id}
                onChange={(e) => setLessonForm({ ...lessonForm, video_id: e.target.value })}
                placeholder="영상 ID 또는 URL"
                className="px-3 py-2 rounded-lg border border-[#E0D5C5] text-sm"
              />
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold cursor-pointer">
              차시 등록
            </button>
          </form>
        </div>
      )}

      {/* 등록된 주차/차시 트리 */}
      <div className="space-y-4">
        {modules.map((m) => (
          <div key={m.id} className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-2.5">
              <div className="font-bold text-[#2E2723]">
                <span className="text-xs text-[#8E6D38] mr-2">#{m.sort_order}</span>
                {m.title}
              </div>
              <button
                type="button"
                onClick={() => togglePublish('module', m.id, m.is_published)}
                className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border border-[#E0D5C5] cursor-pointer"
              >
                {m.is_published ? <><Eye className="w-3.5 h-3.5 text-emerald-600" /> 공개</> : <><EyeOff className="w-3.5 h-3.5 text-stone-400" /> 비공개</>}
              </button>
            </div>
            <div className="space-y-2">
              {lessons.filter((l) => l.module_id === m.id).map((l) => (
                <div key={l.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] text-sm">
                  <div>
                    <span className="text-xs text-[#8E6D38] mr-2">#{l.sort_order}</span>
                    <span className="font-semibold text-[#2E2723]">{l.title}</span>
                    <span className="ml-2 text-xs font-mono text-[#7C6656]">[{l.video_provider}] {l.video_id}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePublish('lesson', l.id, l.is_published)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-[#E0D5C5] bg-white cursor-pointer"
                  >
                    {l.is_published ? '공개중' : '비공개'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
