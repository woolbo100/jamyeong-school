'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ExternalLink, Lock, Clock } from 'lucide-react';
import type { PublicScheduleItem } from '@/app/api/schedules/route';
import { formatKstFullDateTime, formatKstTime, getCurrentKstYearMonth, toKstDateKey } from '@/lib/kst-date';

export const EVENT_TYPE_META: Record<
  PublicScheduleItem['event_type'],
  { label: string; badgeClass: string; dotClass: string }
> = {
  regular: {
    label: '정규 강의',
    badgeClass: 'bg-[#C6A66B]/20 text-[#7A5B26] border-[#C6A66B]/40',
    dotClass: 'bg-[#B58B4A]',
  },
  free_class: {
    label: '무료 특강',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
  oneday: {
    label: '원데이 클래스',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  makeup: {
    label: '보충 수업',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-600',
  },
};

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function EducationCalendar({
  initialYear,
  initialMonth,
}: {
  initialYear?: number;
  initialMonth?: number;
}) {
  const nowKst = getCurrentKstYearMonth();
  const [year, setYear] = useState(initialYear || nowKst.year);
  const [month, setMonth] = useState(initialMonth || nowKst.month);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [schedules, setSchedules] = useState<PublicScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PublicScheduleItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/schedules?year=${year}&month=${month}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSchedules(Array.isArray(data?.schedules) ? data.schedules : []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [year, month]);

  const moveMonth = (delta: number) => {
    setLoading(true);
    let nextM = month + delta;
    let nextY = year;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    } else if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    setYear(nextY);
    setMonth(nextM);
  };

  const filtered = typeFilter === 'all' ? schedules : schedules.filter((s) => s.event_type === typeFilter);

  // KST 기준 월간 달력 셀 계산
  const firstDayOfWeek = new Date(`${year}-${String(month).padStart(2, '0')}-01T00:00:00+09:00`).getUTCDay();
  // getUTCDay on 00:00+09:00 is previous UTC day; compute KST weekday cleanly using noon UTC
  const kstFirstWeekday = new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)).getUTCDay();
  void firstDayOfWeek;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells: Array<{ day: number | null; dateKey: string | null }> = [];
  for (let i = 0; i < kstFirstWeekday; i++) cells.push({ day: null, dateKey: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, dateKey: key });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, dateKey: null });

  const byDate = new Map<string, PublicScheduleItem[]>();
  for (const item of filtered) {
    const key = toKstDateKey(item.starts_at);
    const list = byDate.get(key) || [];
    list.push(item);
    byDate.set(key, list);
  }

  return (
    <div className="space-y-6">
      {/* 상단 월 이동 + 유형 필터 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E8DFD3] rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between md:justify-start gap-3">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            aria-label="이전 달"
            className="p-2 rounded-xl border border-[#E0D5C5] hover:bg-[#FAF7F2] text-[#2E2723] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-lg sm:text-xl font-extrabold text-[#2E2723] min-w-[140px] text-center">
            {year}년 {month}월
          </div>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            aria-label="다음 달"
            className="p-2 rounded-xl border border-[#E0D5C5] hover:bg-[#FAF7F2] text-[#2E2723] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline-block text-[11px] text-[#8C7B6E] ml-2">기준: 한국시간 (KST)</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              typeFilter === 'all'
                ? 'bg-[#2E2723] text-[#FAF7F2]'
                : 'bg-[#FAF7F2] text-[#5C4E42] border border-[#E8DFD3]'
            }`}
          >
            전체
          </button>
          {(Object.entries(EVENT_TYPE_META) as Array<[PublicScheduleItem['event_type'], (typeof EVENT_TYPE_META)['regular']]>).map(
            ([key, meta]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                  typeFilter === key
                    ? 'bg-[#2E2723] text-[#FAF7F2] border-[#2E2723]'
                    : 'bg-white text-[#5C4E42] border-[#E8DFD3] hover:bg-[#FAF7F2]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                {meta.label}
              </button>
            )
          )}
        </div>
      </div>

      {/* PC 월간 달력 그리드 */}
      <div className="hidden md:block bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-7 bg-[#FAF7F2] border-b border-[#E8DFD3]">
          {WEEKDAYS.map((w, idx) => (
            <div
              key={w}
              className={`py-2.5 text-center text-xs font-bold ${
                idx === 0 ? 'text-rose-600' : idx === 6 ? 'text-sky-700' : 'text-[#5C4E42]'
              }`}
            >
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-[#F0E8DC]">
          {cells.map((cell, idx) => {
            const items = cell.dateKey ? byDate.get(cell.dateKey) || [] : [];
            const dayOfWeek = idx % 7;
            return (
              <div
                key={idx}
                className={`min-h-[116px] p-2 ${cell.day ? 'bg-white' : 'bg-[#FAF7F2]/40'}`}
              >
                {cell.day && (
                  <>
                    <div
                      className={`text-xs font-bold mb-1.5 ${
                        dayOfWeek === 0 ? 'text-rose-600' : dayOfWeek === 6 ? 'text-sky-700' : 'text-[#4A3F35]'
                      }`}
                    >
                      {cell.day}
                    </div>
                    <div className="space-y-1">
                      {items.map((ev) => {
                        const meta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.regular;
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setSelected(ev)}
                            className={`w-full text-left px-2 py-1 rounded-lg border text-[11px] leading-tight cursor-pointer hover:opacity-90 transition-opacity ${meta.badgeClass}`}
                          >
                            <div className="font-bold truncate">
                              {formatKstTime(ev.starts_at)} {ev.title}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 모바일 리스트형 달력 */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#8C7B6E] bg-white rounded-2xl border border-[#E8DFD3]">
            일정을 불러오는 중입니다...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8C7B6E] bg-white rounded-2xl border border-[#E8DFD3]">
            {year}년 {month}월에 등록된 일정이 없습니다.
          </div>
        ) : (
          filtered.map((ev) => {
            const meta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.regular;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelected(ev)}
                className="w-full text-left bg-white border border-[#E8DFD3] rounded-2xl p-4 space-y-2 shadow-sm cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                  <span className="text-xs text-[#7C6656]">{formatKstFullDateTime(ev.starts_at)}</span>
                </div>
                <div className="font-bold text-[#2E2723] text-base">{ev.title}</div>
                {ev.cohort_title && (
                  <div className="text-xs text-[#8E6D38] font-medium">대상: {ev.cohort_title}</div>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* 일정 상세 모달 */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-[#E8DFD3] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F0E8DC] pb-3">
              <div className="space-y-1">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    (EVENT_TYPE_META[selected.event_type] || EVENT_TYPE_META.regular).badgeClass
                  }`}
                >
                  {(EVENT_TYPE_META[selected.event_type] || EVENT_TYPE_META.regular).label}
                </span>
                <h3 className="text-lg font-bold text-[#2E2723]">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-semibold text-[#8C7B6E] hover:text-[#2E2723] cursor-pointer"
              >
                닫기
              </button>
            </div>

            <div className="text-xs text-[#5C4E42] space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8E6D38]" />
                <span>
                  {formatKstFullDateTime(selected.starts_at)} ~ {formatKstTime(selected.ends_at)} (KST)
                </span>
              </div>
              {selected.cohort_title && (
                <div className="flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#8E6D38]" />
                  <span>대상 기수: {selected.cohort_title}</span>
                </div>
              )}
            </div>

            {selected.description && (
              <p className="text-sm text-[#4A3F35] whitespace-pre-line leading-relaxed bg-[#FAF7F2] p-3.5 rounded-xl">
                {selected.description}
              </p>
            )}

            {/* 접속 링크 영역: 서버/DB 권한 분리 검증 결과에 따라 노출 또는 잠금 안내 */}
            <div className="pt-2 space-y-2">
              {selected.join_url ? (
                <a
                  href={selected.join_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#2E2723] text-[#FAF7F2] text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#433830]"
                >
                  실시간 강의실 접속 <ExternalLink className="w-4 h-4 text-[#C6A66B]" />
                </a>
              ) : selected.join_url_restricted ? (
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E0D5C5] text-xs text-[#6E5C4E] flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#8E6D38]" />
                    접속 링크는 권한이 있는 회원/수강생에게만 공개됩니다.
                  </span>
                  <Link href="/login?redirect=/schedule" className="text-[#8E6D38] font-bold shrink-0 underline">
                    로그인
                  </Link>
                </div>
              ) : null}

              {selected.apply_url && (
                <Link
                  href={selected.apply_url}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#C6A66B] text-[#141210] text-sm font-bold flex items-center justify-center"
                >
                  신청 / 자세히 보기
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
