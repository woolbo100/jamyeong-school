'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Lock,
  Trophy,
  Calendar,
  Sparkles,
  Clock,
  AlertCircle,
} from 'lucide-react';
import type { ChallengeDayItem, StudentChallengePayload } from '@/lib/challenges/types';

export default function ChallengeViewer({ slug }: { slug: string }) {
  const [challenge, setChallenge] = useState<StudentChallengePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    code: string;
    message: string;
    title?: string;
  } | null>(null);
  const [joining, setJoining] = useState(false);
  const [togglingDate, setTogglingDate] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchChallenge = useCallback(async () => {
    const res = await fetch(`/api/challenges/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErrorState({
        code: data.code || (res.status === 401 ? 'LOGIN_REQUIRED' : 'ERROR'),
        message: data.message || '챌린지를 불러올 수 없습니다.',
        title: data.challengeTitle,
      });
      setChallenge(null);
    } else {
      setChallenge(data.challenge);
      setErrorState(null);
    }
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/challenges/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          setErrorState({
            code: data.code || (res.status === 401 ? 'LOGIN_REQUIRED' : 'ERROR'),
            message: data.message || '챌린지를 불러올 수 없습니다.',
            title: data.challengeTitle,
          });
          setChallenge(null);
        } else {
          setChallenge(data.challenge);
          setErrorState(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorState({ code: 'NETWORK', message: '네트워크 오류로 챌린지를 불러오지 못했습니다.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleJoin = async () => {
    setJoining(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/challenges/${encodeURIComponent(slug)}/join`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '챌린지 참여 처리에 실패했습니다.');
        return;
      }
      setNotice('챌린지 참여가 완료되었습니다. 오늘의 미션을 체크해 보세요!');
      await fetchChallenge();
    } finally {
      setJoining(false);
    }
  };

  const handleToggleDay = async (day: ChallengeDayItem) => {
    if (!day.canToggle || togglingDate) return;
    setTogglingDate(day.date);
    setNotice(null);
    try {
      const res = day.checked
        ? await fetch(
            `/api/challenges/${encodeURIComponent(slug)}/checkin?mission_date=${encodeURIComponent(day.date)}`,
            { method: 'DELETE' }
          )
        : await fetch(`/api/challenges/${encodeURIComponent(slug)}/checkin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mission_date: day.date }),
          });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '체크 처리에 실패했습니다.');
        return;
      }
      await fetchChallenge();
    } finally {
      setTogglingDate(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] pt-28 pb-20 px-4 flex items-center justify-center">
        <p className="text-sm text-[#7A6A58]">챌린지 정보를 불러오는 중입니다...</p>
      </main>
    );
  }

  if (errorState || !challenge) {
    const needLogin = errorState?.code === 'LOGIN_REQUIRED';
    return (
      <main className="min-h-screen bg-[#FAF7F2] pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#E5DAC8] rounded-3xl p-8 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E5DAC8] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#9E7C47]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#221A14]">
            {errorState?.title || '챌린지 접근 안내'}
          </h1>
          <p className="text-sm text-[#6B5D4D] leading-relaxed">
            {errorState?.message || '챌린지를 찾을 수 없습니다.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            {needLogin && (
              <Link
                href={`/login?redirect=${encodeURIComponent(`/challenges/${slug}`)}`}
                className="px-5 py-2.5 rounded-xl bg-[#221A14] text-[#FAF7F2] text-sm font-bold hover:bg-[#3A2D23] transition-colors"
              >
                자명스쿨 로그인하기
              </Link>
            )}
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl border border-[#DFD2BE] text-sm font-medium text-[#4A3D31] hover:bg-[#FAF7F2]"
            >
              홈으로 돌아가기
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const todayMission = challenge.days.find((d) => d.isToday) || null;

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#221A14] pt-24 pb-20 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* 상단 헤더 카드 */}
        <section className="bg-white border border-[#E5DAC8] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#B89B6A]/15 text-[#8A6A3F] border border-[#B89B6A]/35">
              <Sparkles className="w-3.5 h-3.5" /> 자명스쿨 챌린지
            </span>
            {challenge.cohort_title && (
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FAF7F2] text-[#5C4E40] border border-[#E5DAC8]">
                {challenge.cohort_title}
              </span>
            )}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                challenge.is_effectively_ended
                  ? 'bg-zinc-200 text-zinc-700'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {challenge.is_effectively_ended ? '종료됨 (기록 보존)' : '진행중'}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#221A14] tracking-tight break-keep">
              {challenge.title}
            </h1>
            {challenge.description && (
              <p className="text-sm text-[#5C4E40] mt-2 leading-relaxed whitespace-pre-line">
                {challenge.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#7A6A58] pt-1 border-t border-[#F0E8DC]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#B89B6A]" />
              {challenge.start_date} ~ {challenge.end_date} (총 {challenge.total_days}일)
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#B89B6A]" />
              기준: 한국시간(KST) {challenge.kst_today}
            </span>
            <span>
              {challenge.allow_past_checkin
                ? '지난 날짜 체크 허용'
                : '당일(오늘) 미션만 체크 가능'}
            </span>
          </div>
        </section>

        {notice && (
          <div className="p-3.5 rounded-2xl bg-[#FFF9ED] border border-[#DFC798] text-xs sm:text-sm text-[#6E5225] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#9E7C47]" />
            <span>{notice}</span>
          </div>
        )}

        {/* 미참여 상태: 참여하기 카드 */}
        {!challenge.joined ? (
          <section className="bg-white border border-[#E5DAC8] rounded-3xl p-6 text-center shadow-sm space-y-4">
            <Trophy className="w-9 h-9 text-[#B89B6A] mx-auto" />
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#221A14]">
                {challenge.is_effectively_ended
                  ? '종료된 챌린지입니다'
                  : '챌린지에 참여하고 매일 완료 체크를 남겨보세요'}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B5D4D]">
                {challenge.is_effectively_ended
                  ? '진행 기간이 종료되어 신규 참여는 마감되었습니다.'
                  : `완주 기준은 전체 ${challenge.total_days}일 중 ${challenge.completion_threshold_percent}% 이상 달성입니다.`}
              </p>
            </div>
            {!challenge.is_effectively_ended && (
              <button
                type="button"
                disabled={joining}
                onClick={handleJoin}
                className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-[#221A14] text-[#FAF7F2] text-sm font-bold hover:bg-[#3A2D23] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {joining ? '참여 등록 중...' : '챌린지 참여하기'}
              </button>
            )}
          </section>
        ) : (
          /* 참여 중: 진행률 & 완주 카드 */
          <section className="bg-[#221A14] text-[#FAF7F2] rounded-3xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#D6C6A8]">나의 챌린지 진행률</p>
                <p className="text-3xl font-black text-[#E5D3B3] mt-0.5">
                  {challenge.progress_percent}%
                  <span className="text-sm font-semibold text-white/70 ml-2">
                    ({challenge.completed_days} / {challenge.total_days}일 완료)
                  </span>
                </p>
              </div>
              {challenge.is_completed ? (
                <div className="px-3.5 py-2 rounded-2xl bg-[#C6A66B] text-[#0B0B10] text-xs font-extrabold flex items-center gap-1.5 shrink-0">
                  <Trophy className="w-4 h-4" /> 완주 달성!
                </div>
              ) : (
                <div className="px-3 py-1.5 rounded-2xl bg-white/10 text-xs text-[#E5D3B3] shrink-0">
                  완주 기준 {challenge.completion_threshold_percent}%
                </div>
              )}
            </div>

            <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C6A66B] to-[#E8D2A6] transition-all duration-300"
                style={{ width: `${challenge.progress_percent}%` }}
              />
            </div>

            {challenge.is_effectively_ended && (
              <p className="text-xs text-[#D6C6A8]/90">
                종료된 챌린지입니다. 나의 완료 기록과 완주 여부는 그대로 보존됩니다.
              </p>
            )}
          </section>
        )}

        {/* 오늘의 미션 강조 (참여 중 + 진행 중 + 오늘이 기간 내일 때) */}
        {challenge.joined && !challenge.is_effectively_ended && todayMission && (
          <section className="bg-[#FFFDF8] border-2 border-[#C6A66B] rounded-3xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#9E7C47]">
                오늘의 미션 · {todayMission.dayNumber}일차 ({todayMission.date})
              </span>
              {todayMission.checked && (
                <span className="text-xs font-bold text-emerald-700">완료됨 ✓</span>
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#221A14]">
                {todayMission.title}
              </h2>
              {todayMission.description && (
                <p className="text-xs sm:text-sm text-[#5C4E40] mt-1 whitespace-pre-line">
                  {todayMission.description}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={!todayMission.canToggle || togglingDate === todayMission.date}
              onClick={() => handleToggleDay(todayMission)}
              className={`w-full py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${
                todayMission.checked
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-[#C6A66B] text-[#0B0B10] hover:bg-[#D6B87E]'
              }`}
            >
              {todayMission.checked ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> 오늘 미션 완료! (누르면 체크 취소)
                </>
              ) : (
                <>
                  <Circle className="w-4 h-4" /> 오늘 미션 완료 체크하기
                </>
              )}
            </button>
          </section>
        )}

        {/* 전체 일별 미션 체크 리스트 */}
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#4A3D31] px-1">
            전체 미션 일정 ({challenge.total_days}일)
          </h2>

          <div className="space-y-2.5">
            {challenge.days.map((day) => {
              const busy = togglingDate === day.date;
              return (
                <div
                  key={day.date}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                    day.checked
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : day.isToday
                      ? 'bg-white border-[#C6A66B]'
                      : day.isFuture
                      ? 'bg-white/55 border-[#EAE0CF] opacity-65'
                      : 'bg-white border-[#E5DAC8]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#8A6A3F]">
                        {day.dayNumber}일차
                      </span>
                      <span className="text-xs text-[#7A6A58]">{day.date}</span>
                      {day.isToday && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C6A66B] text-[#0B0B10]">
                          TODAY
                        </span>
                      )}
                      {day.isFuture && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-200 text-zinc-600">
                          예정
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#221A14] break-keep">{day.title}</p>
                    {day.description && (
                      <p className="text-xs text-[#6B5D4D] whitespace-pre-line">{day.description}</p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {day.isFuture ? (
                      <span
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-100 text-zinc-400"
                        title="미래 날짜는 체크할 수 없습니다"
                      >
                        <Lock className="w-4 h-4" />
                      </span>
                    ) : day.canToggle ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleDay(day)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                          day.checked
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-[#FAF7F2] border border-[#C6A66B] text-[#7A5D31] hover:bg-[#C6A66B]/15'
                        }`}
                      >
                        {day.checked ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> 완료
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4" /> 체크
                          </>
                        )}
                      </button>
                    ) : (
                      <span
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${
                          day.checked
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {day.checked ? '완료 ✓' : '미완료'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
