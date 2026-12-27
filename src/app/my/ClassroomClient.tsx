'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Circle, Download, Sparkles } from 'lucide-react';
import VodPlayer from '@/components/classroom/VodPlayer';

export interface ClassroomLesson {
  id: string;
  title: string;
  summary: string | null;
  videoProvider: string;
  videoId: string;
  isCompleted: boolean;
}

export interface ClassroomModule {
  id: string;
  title: string;
  description: string | null;
  lessons: ClassroomLesson[];
}

export interface ClassroomCohort {
  id: string;
  cohortCode: string;
  title: string;
  accessType: 'regular' | 'makeup';
  validUntil: string | null;
  assets: Array<{ id: string; display_name: string; asset_kind: string }>;
  modules: ClassroomModule[];
}

export default function ClassroomClient({ cohorts: initialCohorts }: { cohorts: ClassroomCohort[] }) {
  const [cohorts, setCohorts] = useState<ClassroomCohort[]>(initialCohorts);
  const [selectedCohortId, setSelectedCohortId] = useState(initialCohorts[0]?.id || '');

  const currentCohort = cohorts.find((c) => c.id === selectedCohortId) || cohorts[0] || null;
  const allLessons = currentCohort ? currentCohort.modules.flatMap((m) => m.lessons) : [];
  const [selectedLessonId, setSelectedLessonId] = useState(allLessons[0]?.id || '');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const currentLesson = allLessons.find((l) => l.id === selectedLessonId) || allLessons[0] || null;
  const completedCount = allLessons.filter((l) => l.isCompleted).length;
  const progressPercent = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  const toggleLessonComplete = async (lesson: ClassroomLesson) => {
    const nextState = !lesson.isCompleted;
    const res = await fetch('/api/my/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId: lesson.id, isCompleted: nextState }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setStatusMsg(data.message || '진도 저장 실패');
      return;
    }
    setCohorts((prev) =>
      prev.map((c) => ({
        ...c,
        modules: c.modules.map((m) => ({
          ...m,
          lessons: m.lessons.map((l) => (l.id === lesson.id ? { ...l, isCompleted: nextState } : l)),
        })),
      }))
    );
  };

  const handleDownloadAsset = async (assetId: string) => {
    setDownloadingId(assetId);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/downloads/asset/${assetId}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.url) {
        setStatusMsg(data.message || '자료 다운로드 링크 발급에 실패했습니다.');
        return;
      }
      window.open(data.url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingId(null);
    }
  };

  if (cohorts.length === 0) {
    return (
      <main className="min-h-screen bg-[#0B0B10] text-white pt-28 pb-20 px-4">
        <div className="max-w-xl mx-auto bg-[#141218] border border-[#8A6A3F]/30 rounded-2xl p-8 text-center space-y-4">
          <BookOpen className="w-10 h-10 text-[#C6A66B] mx-auto" />
          <h1 className="text-2xl font-bold text-[#FAF7F2]">수강 중인 강의실이 없습니다</h1>
          <p className="text-sm text-white/65 leading-relaxed">
            정규과정 또는 보충 수강 권한이 부여되면 이곳에서 VOD 강의와 수업 자료를 바로 이용하실 수 있습니다.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/apply" className="px-5 py-2.5 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold">정규과정 둘러보기</Link>
            <Link href="/mypage" className="px-5 py-2.5 rounded-xl border border-white/15 text-sm font-semibold">마이페이지</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B0B10] text-white pt-24 pb-20 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 상단 기수 선택 + 진도율 */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="text-xs tracking-[0.2em] text-[#C6A66B] uppercase">MY CLASSROOM</span>
            <h1 className="text-2xl md:text-3xl font-bold text-[#FAF7F2] mt-1">내강의실</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {cohorts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCohortId(c.id);
                  const first = c.modules.flatMap((m) => m.lessons)[0];
                  setSelectedLessonId(first?.id || '');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                  c.id === currentCohort?.id
                    ? 'bg-[#C6A66B] text-[#0B0B10] border-[#C6A66B]'
                    : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10'
                }`}
              >
                {c.title} {c.accessType === 'makeup' ? '(보충수강)' : ''}
              </button>
            ))}
          </div>
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-sm text-amber-200">{statusMsg}</div>
        )}

        {currentCohort && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 좌측/메인: VOD 플레이어 & 수업 자료 */}
            <div className="lg:col-span-2 space-y-5">
              {currentLesson ? (
                <>
                  <VodPlayer
                    provider={currentLesson.videoProvider}
                    videoId={currentLesson.videoId}
                    title={currentLesson.title}
                  />
                  <div className="bg-[#141218] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-white">{currentLesson.title}</h2>
                      {currentLesson.summary && (
                        <p className="text-sm text-white/65 mt-1">{currentLesson.summary}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleLessonComplete(currentLesson)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        currentLesson.isCompleted
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-[#C6A66B] text-[#0B0B10]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {currentLesson.isCompleted ? '수강 완료됨' : '수강 완료 체크'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="bg-[#141218] border border-white/10 rounded-2xl p-10 text-center text-sm text-white/60">
                  아직 등록된 차시 영상이 없습니다. 관리자가 커리큘럼을 등록하면 이곳에 표시됩니다.
                </div>
              )}

              {/* 강의 자료 및 제작 도구 다운로드 */}
              {currentCohort.assets.length > 0 && (
                <div className="bg-[#141218] border border-[#8A6A3F]/25 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#D6C6A8] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C6A66B]" /> 강의 자료 · 제작 도구 다운로드 (서명 링크 60초 유효)
                  </h3>
                  <div className="space-y-2">
                    {currentCohort.assets.map((asset) => (
                      <div key={asset.id} className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10">
                        <span className="text-sm text-white/90">{asset.display_name}</span>
                        <button
                          type="button"
                          disabled={downloadingId === asset.id}
                          onClick={() => handleDownloadAsset(asset.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {downloadingId === asset.id ? '발급중' : '다운로드'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 우측: 진도율 + 주차별 커리큘럼 목록 */}
            <div className="bg-[#141218] border border-white/10 rounded-2xl p-5 space-y-5 h-fit">
              <div>
                <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                  <span>학습 진도율</span>
                  <span className="font-bold text-[#C6A66B]">{completedCount} / {allLessons.length}강 ({progressPercent}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[#C6A66B] transition-all" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              <div className="space-y-4">
                {currentCohort.modules.map((mod) => (
                  <div key={mod.id} className="space-y-2">
                    <div className="text-xs font-bold text-[#D6C6A8] tracking-wide">{mod.title}</div>
                    <div className="space-y-1.5">
                      {mod.lessons.map((lesson) => {
                        const active = lesson.id === currentLesson?.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setSelectedLessonId(lesson.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#C6A66B]/20 text-[#FAF7F2] border border-[#C6A66B]/40 font-semibold'
                                : 'bg-white/[0.03] text-white/75 hover:bg-white/[0.07]'
                            }`}
                          >
                            {lesson.isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-white/30 shrink-0" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {currentCohort.modules.length === 0 && (
                  <p className="text-xs text-white/50">등록된 주차(모듈)가 없습니다.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
