import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./editorial.module.css";

export const metadata: Metadata = {
  title: "에디토리얼 디자인 테스트 샘플 — 빛이 머무는 문장들 | 자명스쿨",
  description:
    "명조체 타이포그래피, 종이 질감, 자연광, 잡지형 비대칭 레이아웃을 검증하기 위한 독립 아트 디렉팅 상세페이지 샘플입니다.",
};

const CHAPTER_CURRICULUM = [
  {
    chapter: "Chapter 01",
    title: "흩어진 문장에서 한 권의 목차 찾기",
    detail: "일기, 메모, 오래된 생각을 한 권의 책으로 묶는 주제의식과 목차 설계",
    meta: "40 min · 기획 워크시트",
  },
  {
    chapter: "Chapter 02",
    title: "AI와 나누는 조용한 퇴고의 시간",
    detail: "내 문체의 결을 해치지 않으면서 문장의 호흡과 여운을 다듬는 대화법",
    meta: "50 min · 문체 가이드",
  },
  {
    chapter: "Chapter 03",
    title: "종이책의 온도를 결정하는 판형과 여백",
    detail: "신국판·국판 비율, 명조체 행간, 장(Chapter) 도비라와 내지 조판 원리",
    meta: "60 min · 인디자인/캔바 템플릿",
  },
  {
    chapter: "Chapter 04",
    title: "표지 아트 디렉팅과 실물 1권 인쇄하기",
    detail: "자연광과 종이 질감을 살린 표지 완성 및 소량 인쇄(POD) 발주 실습",
    meta: "50 min · 표지 목업 & 인쇄 가이드",
  },
];

const CHECKLIST_ITEMS = [
  {
    num: "01",
    title: "오래전부터 나만의 책 한 권을 갖고 싶었던 분",
    note: "거창한 등단이 아니라, 내 이름으로 된 첫 번째 종이책을 소장하고 싶은 마음",
  },
  {
    num: "02",
    title: "자극적인 마케팅 문구보다 진정성 있는 기록을 남기고 싶은 분",
    note: "독자의 마음을 조용히 두드리는 에세이, 브랜드 북, 독립출판물을 꿈꾸는 분",
  },
  {
    num: "03",
    title: "AI를 사용하되, AI 티가 나지 않는 따뜻한 결과물을 원하는 분",
    note: "기계적인 요약이 아닌 사람의 체온이 남은 문장과 디자인을 지향하는 창작자",
  },
];

export default function EditorialSamplePage() {
  return (
    <main className={`${styles.editorialRoot} min-h-screen overflow-x-hidden`}>
      {/* 미세 종이 질감 고정 레이어 */}
      <div
        aria-hidden="true"
        className={`${styles.paperGrain} fixed inset-0 pointer-events-none z-0`}
      />

      {/* ───────────────────────────────────────────────
          매거진 상단 마스트헤드 (테스트 샘플 안내)
         ─────────────────────────────────────────────── */}
      <header className="relative z-10 border-b border-[rgba(36,31,27,0.12)] bg-[#FAF6EF]/90 backdrop-blur-xs">
        <div className="site-container py-3.5 flex items-center justify-between gap-4 text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#665C52]">
          <span>VOL. 01 · EDITORIAL DESIGN LAB</span>
          <span className="hidden sm:inline text-[#9E6246] font-semibold">
            DESIGN SYSTEM TEST SAMPLE (비판매 테스트 페이지)
          </span>
          <Link
            href="/oneday"
            className="hover:text-[#241F1B] underline underline-offset-4 transition-colors"
          >
            기존 목록으로
          </Link>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════
          01. 비대칭 매거진 히어로 (자연광 · 종이 질감 · 명조체)
         ═══════════════════════════════════════════════ */}
      <section className="relative z-10 overflow-hidden border-b border-[rgba(36,31,27,0.12)]">
        <div
          aria-hidden="true"
          className={`${styles.sunlightOverlay} absolute inset-0 pointer-events-none`}
        />

        <div className="site-container relative pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* 좌측 5컬럼: 에디토리얼 타이틀 & 펀딩형 CTA */}
            <div className="lg:col-span-5 space-y-7">
              <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-[#9E6246] font-semibold">
                <span className="w-6 h-px bg-[#9E6246]" />
                <span>INDEPENDENT PUBLISHING EDITION</span>
              </div>

              <h1
                className={`${styles.serifDisplay} text-3xl sm:text-4xl lg:text-[46px] leading-[1.28] tracking-[-0.02em] text-[#241F1B] break-keep`}
              >
                나의 계절이
                <br />
                한 권의 종이책으로
                <br />
                남겨지는 오후
              </h1>

              <p className="text-sm sm:text-base text-[#5E544A] leading-[1.85] break-keep max-w-md">
                화려한 수식어 없이도 오래 읽히는 문장들이 있습니다.
                AI와 함께 원고의 결을 다듬고, 종이의 질감과 여백을 직접 설계해
                세상에 단 하나뿐인 당신의 첫 종이책을 완성합니다.
              </p>

              {/* 감성 메타 정보 (인덱스 라인) */}
              <div className="grid grid-cols-3 gap-3 py-4 border-y border-[rgba(36,31,27,0.14)] text-xs">
                <div>
                  <span className="block text-[10px] tracking-[0.15em] uppercase text-[#8C8073] mb-1">
                    FORMAT
                  </span>
                  <strong className="text-[#241F1B] font-semibold">
                    신국판 종이책
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] tracking-[0.15em] uppercase text-[#8C8073] mb-1">
                    DURATION
                  </span>
                  <strong className="text-[#241F1B] font-semibold">
                    4주 완성 과정
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] tracking-[0.15em] uppercase text-[#8C8073] mb-1">
                    EDITION
                  </span>
                  <strong className="text-[#9E6246] font-semibold">
                    소량 출간 실습
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#funding-offer"
                  className="px-7 py-3.5 rounded-full bg-[#241F1B] hover:bg-[#3A322C] text-[#FAF6EF] text-sm font-medium tracking-wide transition-colors"
                >
                  에디션 구성 살펴보기
                </a>
                <span className="text-xs text-[#665C52] italic">
                  * 디자인 범용성 검증용 샘플
                </span>
              </div>
            </div>

            {/* 우측 7컬럼: 대형 감성 광고 사진(종이책 스튜디오 목업 + 한지 텍스처 레이어) */}
            <div className="lg:col-span-7 relative">
              <div
                className={`${styles.bookShadow} relative aspect-[4/3] rounded-sm overflow-hidden bg-[#E7DDD0]`}
              >
                <Image
                  src="/jamyeong-philosophy/hanji-background.webp"
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover opacity-55"
                />
                <div className="absolute inset-4 sm:inset-8 rounded-sm overflow-hidden">
                  <Image
                    src="/images/editorial-sample/paperbook-mockup.jpg"
                    alt="트래버틴 석재 위에 세워진 미니멀 크림 양장 종이책 목업"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                </div>
              </div>

              {/* 잡지형 겹침 캡션 카드 */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 max-w-xs bg-[#FAF6EF]/95 backdrop-blur-xs border border-[rgba(36,31,27,0.14)] p-4 sm:p-5 space-y-1.5">
                <span className="text-[10px] tracking-[0.2em] uppercase text-[#9E6246] font-semibold block">
                  FIG. 01 — MORNING LIGHT
                </span>
                <p
                  className={`${styles.serifDisplay} text-sm text-[#241F1B] leading-relaxed`}
                >
                  “스크린을 끄고 책장을 넘길 때 비로소 완성되는 문장의 온도.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          02. 이미지가 없는 순수 텍스트 에디토리얼 섹션
          - 드롭캡, 2단 매거진 칼럼, 풀쿼트, 여백만으로 완성도 구현
         ═══════════════════════════════════════════════ */}
      <section className="relative z-10 bg-[#F3ECE1] py-20 md:py-28 border-b border-[rgba(36,31,27,0.12)]">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* 좌측 4컬럼: 사이드 인덱스 & 풀쿼트 */}
            <div className="lg:col-span-4 space-y-6">
              <span className="text-[11px] tracking-[0.22em] uppercase text-[#6B7463] font-semibold block">
                ESSAY · WHY PAPERBOOK
              </span>
              <blockquote
                className={`${styles.serifDisplay} text-2xl sm:text-3xl leading-[1.42] text-[#241F1B] break-keep`}
              >
                좋은 글은 속도가 아니라
                <span className="text-[#9E6246]"> 머무름</span>에서 태어납니다.
              </blockquote>
              <div className="w-12 h-px bg-[rgba(36,31,27,0.25)]" />
              <p className="text-xs text-[#665C52] leading-relaxed">
                자명스쿨 에디토리얼 랩은 빠르게 소비되는 피드 대신,
                책상 위에서 오래 곁에 두는 물성과 문장을 탐구합니다.
              </p>
            </div>

            {/* 우측 8컬럼: 드롭캡 + 2단 매거진 본문 */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8 text-sm sm:text-[15px] text-[#3E3730] leading-[1.95] break-keep">
              <p className={styles.dropCap}>
                우리가 매일 써 내려가는 메모와 생각들은 대부분 화면 어딘가에
                흩어진 채 사라지곤 합니다. 하지만 그 문장들을 종이 위에 옮기고,
                알맞은 여백과 명조체의 호흡을 입히는 순간, 평범했던 일상은
                누군가에게 건넬 수 있는 한 권의 작품이 됩니다.
              </p>
              <div className="space-y-4">
                <p>
                  AI를 글쓰기와 출판에 활용한다는 것은 생각을 대신 맡기는 일이
                  아닙니다. 오히려 내가 하고 싶은 이야기의 뼈대를 더 선명하게
                  세우고, 초보자가 가장 두려워하는 편집과 조판의 문턱을
                  부드럽게 낮추는 일에 가깝습니다.
                </p>
                <p className="text-[#665C52] text-xs pt-2 border-t border-[rgba(36,31,27,0.12)]">
                  — Editorial Note, 2026 Autumn Issue
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          03. 잡지형 비대칭 체크리스트 + 와이드 감성 사진
         ═══════════════════════════════════════════════ */}
      <section className="relative z-10 py-20 md:py-28 border-b border-[rgba(36,31,27,0.12)]">
        <div className="site-container space-y-16">
          {/* 와이드 감성 사진 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div
                className={`${styles.bookShadow} relative aspect-[16/9] rounded-sm overflow-hidden bg-[#E7DDD0]`}
              >
                <Image
                  src="/images/about/creative-publishing.webp"
                  alt="감성 출판 에디토리얼 아트워크"
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover sepia-[0.12] brightness-[0.98]"
                />
              </div>
            </div>
            <div className="lg:col-span-4 space-y-3 pb-2">
              <span className="text-[11px] tracking-[0.2em] uppercase text-[#9E6246] font-semibold block">
                02 · FOR WHOM
              </span>
              <h2
                className={`${styles.serifDisplay} text-2xl sm:text-3xl leading-[1.35] text-[#241F1B] break-keep`}
              >
                이런 마음으로 책상 앞에 앉는 분들을 위해
              </h2>
            </div>
          </div>

          {/* 감성적 체크리스트 변주 (박스 대신 헤어라인 & 세리프 넘버) */}
          <div className="divide-y divide-[rgba(36,31,27,0.14)] border-y border-[rgba(36,31,27,0.14)]">
            {CHECKLIST_ITEMS.map((item) => (
              <div
                key={item.num}
                className="py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <span
                  className={`${styles.serifDisplay} md:col-span-2 text-2xl sm:text-3xl italic text-[#9E6246]`}
                >
                  No. {item.num}
                </span>
                <h3 className="md:col-span-5 text-base sm:text-lg font-bold text-[#241F1B] break-keep">
                  {item.title}
                </h3>
                <p className="md:col-span-5 text-sm text-[#665C52] leading-relaxed break-keep">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          04. 종이책 실물 목업 & 목차(Table of Contents) 스타일 커리큘럼
         ═══════════════════════════════════════════════ */}
      <section className="relative z-10 bg-[#F3ECE1] py-20 md:py-28 border-b border-[rgba(36,31,27,0.12)]">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* 좌측 5컬럼: 스튜디오 종이책 목업 */}
            <div className="lg:col-span-5">
              <div
                className={`${styles.bookShadow} relative aspect-[3/4] max-w-sm mx-auto rounded-sm overflow-hidden bg-[#E7DDD0]`}
              >
                <Image
                  src="/images/editorial-sample/paperbook-mockup.jpg"
                  alt="트래버틴 석재 위에 세워진 미니멀 크림 종이책 목업"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>

            {/* 우측 7컬럼: 책 목차(Table of Contents) 스타일 커리큘럼 */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <span className="text-[11px] tracking-[0.22em] uppercase text-[#6B7463] font-semibold block">
                  TABLE OF CONTENTS
                </span>
                <h2
                  className={`${styles.serifDisplay} text-2xl sm:text-3xl md:text-4xl text-[#241F1B] leading-tight break-keep`}
                >
                  한 권의 책이 완성되는 네 개의 장
                </h2>
              </div>

              <div className="space-y-6">
                {CHAPTER_CURRICULUM.map((ch) => (
                  <article
                    key={ch.chapter}
                    className="pb-6 border-b border-[rgba(36,31,27,0.14)] space-y-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`${styles.serifDisplay} italic text-sm text-[#9E6246]`}
                        >
                          {ch.chapter}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-[#241F1B] break-keep">
                          {ch.title}
                        </h3>
                      </div>
                      <span className="text-xs text-[#8C8073] font-mono">
                        {ch.meta}
                      </span>
                    </div>
                    <p className="text-sm text-[#5E544A] leading-relaxed break-keep">
                      {ch.detail}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          05. 프리미엄 펀딩 리워드 스타일 오퍼 (테스트 안내)
         ═══════════════════════════════════════════════ */}
      <section id="funding-offer" className="relative z-10 py-20 md:py-28">
        <div className="site-container">
          <div className="max-w-3xl mx-auto rounded-sm bg-[#FAF6EF] border border-[rgba(36,31,27,0.2)] p-8 sm:p-12 space-y-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(36,31,27,0.14)] pb-5">
              <div>
                <span className="text-[11px] tracking-[0.2em] uppercase text-[#9E6246] font-semibold block mb-1">
                  EDITION REWARD · TEST SAMPLE
                </span>
                <h2
                  className={`${styles.serifDisplay} text-2xl sm:text-3xl text-[#241F1B]`}
                >
                  첫 번째 종이책 출간 에디션
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#6B7463]/15 text-[#4E5647] text-xs font-semibold">
                아트 디렉팅 검증용
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-[#3E3730]">
              <ul className="space-y-2.5">
                <li>· 4주 에세이·조판 실전 가이드</li>
                <li>· 명조체 종이책 내지 템플릿 2종</li>
                <li>· 감성 표지 아트 디렉팅 프롬프트</li>
              </ul>
              <ul className="space-y-2.5">
                <li>· 소량 인쇄(POD) 발주 체크리스트</li>
                <li>· 창작자 퇴고 워크시트 PDF</li>
                <li>· (실제 판매 상품이 아닌 디자인 테스트입니다)</li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[rgba(36,31,27,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#665C52] leading-relaxed break-keep">
                이 페이지는 기존 자명스쿨 다크 디자인과 차별화된 밝은 출판 매거진형
                디자인 스킬의 범용성을 테스트하기 위해 제작되었습니다.
              </p>
              <Link
                href="/oneday"
                className="px-6 py-3 rounded-full bg-[#241F1B] hover:bg-[#3A322C] text-[#FAF6EF] text-xs sm:text-sm font-medium shrink-0 text-center transition-colors"
              >
                자명스쿨 클래스 보기
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
