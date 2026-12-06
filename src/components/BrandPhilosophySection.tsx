import React from "react";
import Image from "next/image";
import Reveal from "@/components/Reveal";

interface CorePhilosophyItem {
  number: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  icon: React.ReactNode;
}

const CORE_PHILOSOPHIES: CorePhilosophyItem[] = [
  {
    number: "01",
    eyebrow: "SELF-DISCOVERY",
    title: "나를 이해하는 뿌리 (自明)",
    paragraphs: [
      "모든 치유와 성장의 시작은 나 자신을 있는 그대로 이해하고 밝히는 것에서 출발합니다.",
      "자신의 내면을 깊이 이해하고 마음을 돌보며, 세상의 변화 속에서도 자신만의 빛과 방향을 찾아갑니다.",
    ],
    icon: (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 md:w-9 md:h-9"
        aria-hidden="true"
      >
        <circle cx="16" cy="16" r="10.5" stroke="#C7A97A" strokeWidth="1.2" strokeOpacity="0.65" />
        <circle cx="16" cy="16" r="3" stroke="#C7A97A" strokeWidth="1.35" />
        <path
          d="M16 2.5V5.5M16 26.5V29.5M2.5 16H5.5M26.5 16H29.5"
          stroke="#C7A97A"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    number: "02",
    eyebrow: "HUMANITIES & AI",
    title: "마음 인문학과 AI의 결합",
    paragraphs: [
      "기술이 발전할수록 인간의 본질적인 철학과 정신적 가치, 마음의 온기는 더욱 소중해집니다.",
      "자명스쿨은 심리·명상·철학이라는 깊은 마음 인문학에 AI라는 현대적 도구를 더하여, 보이지 않는 내면의 가치를 발견하고 표현하며 새로운 가능성으로 확장합니다.",
    ],
    icon: (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 md:w-9 md:h-9"
        aria-hidden="true"
      >
        <circle cx="12" cy="16" r="7.5" stroke="#C7A97A" strokeWidth="1.2" strokeOpacity="0.85" />
        <circle cx="20" cy="16" r="7.5" stroke="#C7A97A" strokeWidth="1.2" strokeOpacity="0.85" />
        <path
          d="M16 11.2V20.8"
          stroke="#C7A97A"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
      </svg>
    ),
  },
  {
    number: "03",
    eyebrow: "HEALING & VALUE CREATION",
    title: "치유에서 가치 창조로",
    paragraphs: [
      "나로부터 시작된 치유와 성장은 타인의 마음을 어루만지고 세상에 선한 영향을 전하는 힘으로 확장됩니다.",
      "자신의 경험과 깨달음을 세상에 이로운 콘텐츠와 교육 자산으로 나누며, 함께 풍요로워지는 시대의 리더를 길러냅니다.",
    ],
    icon: (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 md:w-9 md:h-9"
        aria-hidden="true"
      >
        <path
          d="M16 5L18.4 13.6L27 16L18.4 18.4L16 27L13.6 18.4L5 16L13.6 13.6L16 5Z"
          stroke="#C7A97A"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="1.8" fill="#C7A97A" />
      </svg>
    ),
  },
];

/**
 * 자명스쿨 메인페이지 통합 브랜드 철학 섹션
 * - 구성: 1) 브랜드 철학 선언 -> 2) 자명스쿨의 세 가지 철학(오픈형 3열) -> 3) 미래 비전(디지털 마인드 코치 양성)
 * - 히어로 바로 아래, 5원소 세계관 소개 바로 위에 배치
 */
export default function BrandPhilosophySection() {
  return (
    <section
      aria-labelledby="brand-philosophy-heading"
      className="relative w-full py-20 md:py-28 lg:py-32 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        {/* ───────────────────────────────────────────────
            1. 브랜드 철학 선언 영역 (중앙 정렬, 박스·테두리·버튼 없음)
           ─────────────────────────────────────────────── */}
        <Reveal>
          <div className="max-w-3xl mx-auto text-center">
            <span className="block text-xs md:text-sm font-medium tracking-[0.22em] uppercase text-[#C7A97A]">
              JAMYEONG SCHOOL · BRAND PHILOSOPHY
            </span>

            <h2
              id="brand-philosophy-heading"
              className="mt-4 md:mt-5 text-4xl md:text-5xl font-bold tracking-tight text-[#FAF7F2] leading-[1.2] break-keep"
            >
              마음에서 시작하는 AI
            </h2>

            <p className="mt-6 md:mt-8 text-[17px] md:text-lg text-[#D8C9AD] leading-[1.85] break-keep">
              나를 이해하고, 타인의 마음을 어루만지며,
              <br className="hidden sm:inline" /> 세상에 가치를 더하는 삶.
            </p>

            <p className="mt-5 md:mt-6 text-xl md:text-2xl font-semibold tracking-tight text-[#C7A97A] break-keep">
              스스로 밝아져 세상을 비추다.
            </p>

            <p className="mt-4 text-sm md:text-base tracking-wide text-[#D8C9AD]/85 break-keep">
              마음 인문학과 AI의 만남, 자명스쿨
            </p>
          </div>
        </Reveal>

        {/* ───────────────────────────────────────────────
            1-1. 브랜드 철학 시그니처 이미지 (16:9, 1280px, 테두리/오버레이 없음)
           ─────────────────────────────────────────────── */}
        <Reveal delayMs={120}>
          <div className="mt-10 w-full max-w-[1280px] mx-auto rounded-2xl overflow-hidden">
            <Image
              src="/images/main/jamyeong-philosophy.webp"
              alt="한옥 서재에서 시작된 금빛이 세상으로 퍼져 나가는 모습, 자명스쿨의 마음 인문학과 AI 교육 철학"
              width={1672}
              height={941}
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="w-full h-auto aspect-video object-contain block rounded-2xl"
            />
          </div>
        </Reveal>

        {/* ───────────────────────────────────────────────
            2. 자명스쿨의 세 가지 철학 (PC: 오픈형 가로 3열 / 모바일: 세로 1열)
           ─────────────────────────────────────────────── */}
        <div className="mt-16 md:mt-20">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto">
              <span className="block text-xs md:text-sm font-medium tracking-[0.22em] uppercase text-[#C7A97A]">
                OUR CORE PHILOSOPHY
              </span>
              <h3 className="mt-3 md:mt-4 text-[28px] sm:text-[32px] md:text-4xl font-bold tracking-tight text-[#FAF7F2] leading-[1.3] break-keep">
                자명스쿨의 세 가지 철학
              </h3>
            </div>
          </Reveal>

          <div className="mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-3 divide-y divide-[#C7A97A]/20 lg:divide-y-0 lg:divide-x">
            {CORE_PHILOSOPHIES.map((item, idx) => (
              <div
                key={item.number}
                className="py-10 first:pt-0 last:pb-0 lg:py-0 lg:px-7 xl:px-8"
              >
                <Reveal delayMs={idx * 100}>
                  <article className="flex flex-col h-full">
                    {/* 상단 번호·아이콘·영문·한글 제목: 중앙 정렬로 높이·위치 통일 */}
                    <div className="flex flex-col items-center text-center">
                      <span className="text-xs font-mono tracking-[0.24em] text-[#C7A97A]">
                        {item.number}
                      </span>

                      <div className="mt-4">{item.icon}</div>

                      <span className="mt-4 text-xs tracking-[0.2em] uppercase text-[#C7A97A] font-medium">
                        {item.eyebrow}
                      </span>

                      <h4 className="mt-2.5 text-[22px] md:text-2xl font-bold tracking-tight text-[#FAF7F2] leading-[1.35] break-keep">
                        {item.title}
                      </h4>
                    </div>

                    {/* 본문: 편안한 가독성을 위한 좌측 정렬, 줄간격 1.8, 문단 간격 20~24px */}
                    <div className="mt-7 space-y-5 md:space-y-6 text-left text-[17px] leading-[1.8] text-[#E4D7BE] font-normal break-keep">
                      {item.paragraphs.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  </article>
                </Reveal>
              </div>
            ))}
          </div>
        </div>

        {/* ───────────────────────────────────────────────
            3. 자명스쿨의 미래 비전 (얇은 골드 구분선 + 중앙 정렬)
           ─────────────────────────────────────────────── */}
        <Reveal>
          <div className="mt-20 md:mt-24 pt-14 md:pt-16 border-t border-[#C7A97A]/25 max-w-3xl mx-auto text-center">
            <span className="block text-xs md:text-sm font-medium tracking-[0.22em] uppercase text-[#C7A97A]">
              OUR VISION
            </span>

            <h3 className="mt-3 md:mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#FAF7F2] leading-[1.35] break-keep">
              새로운 시대를 이끌어갈 디지털 마인드 코치 양성
            </h3>

            <p className="mt-6 text-[17px] md:text-lg text-[#D8C9AD] leading-[1.85] font-light break-keep">
              자명스쿨은 나를 이해하는 것을 뿌리로 삼아 마음 인문학과 AI 기술을 결합하고, 타인의 마음을 어루만지며 세상에 이로운 가치를 전하는 디지털 마인드 코치를 양성하는 교육기관으로 나아가고자 합니다.
            </p>

            <p className="mt-6 text-base md:text-lg font-medium text-[#C7A97A] leading-[1.8] break-keep">
              자기이해를 뿌리로, 치유를 마음으로,
              <br className="hidden sm:inline" /> AI를 도구로 삼아 세상에 가치를 전하는 사람.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
