import type { Metadata } from 'next';
import EducationCalendar from '@/components/schedule/EducationCalendar';
import { getCurrentKstYearMonth } from '@/lib/kst-date';

export const metadata: Metadata = {
  alternates: { canonical: '/schedule' },
  title: '교육 일정 달력 | 자명스쿨',
  description: '자명스쿨의 정규 강의, 무료 특강, 원데이 클래스, 보충 수업 일정을 한국시간(KST) 기준으로 한눈에 확인하세요.',
};

export default function SchedulePage() {
  const { year, month } = getCurrentKstYearMonth();

  return (
    <main className="relative min-h-screen bg-[#F9F6F0] text-[#2E2723] z-10 selection:bg-[#C6A66B]/20">
      <section className="pt-24 pb-10 md:pt-28 md:pb-12 px-6 border-b border-[#E8DFD3]/80 bg-gradient-to-b from-[#FAF7F2] to-[#F5EFE6]">
        <div className="max-w-[1280px] mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C6A66B]/10 border border-[#C6A66B]/25">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C6A66B]" />
            <span className="text-[11px] md:text-xs font-semibold tracking-[0.22em] text-[#8E6D38] uppercase">
              JAMYEONG SCHEDULE
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#2E2723]">
            자명스쿨 교육 일정 달력
          </h1>
          <p className="text-sm md:text-base text-[#6E5C4E] max-w-2xl mx-auto leading-relaxed break-keep">
            정규 강의, 무료 특강, 원데이 클래스, 보충 수업 일정을 월별로 확인하세요.
            로그인한 수강생은 본인 기수 전용 일정과 강의실 접속 링크를 함께 확인하실 수 있습니다.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14 px-4 sm:px-6">
        <div className="max-w-[1280px] mx-auto">
          <EducationCalendar initialYear={year} initialMonth={month} />
        </div>
      </section>
    </main>
  );
}
