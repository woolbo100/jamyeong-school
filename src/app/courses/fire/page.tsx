"use client";

import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import HeartArtProjectSection from "@/components/courses/HeartArtProjectSection";
import CourseRefundPolicySection from "@/components/CourseRefundPolicySection";

// ─────────────────────────────────────────────────────────────
// 신규 확장 데이터: 「불(火) — 마음을 그리다」 감성 아트
// ─────────────────────────────────────────────────────────────

// 1. 신규 섹션 A: 마음에서 시작하는 AI 아트
const EMOTIONAL_START_DATA = {
  badge: "HEART & ART",
  title: "한 장의 그림은 내 마음에서 시작됩니다.",
  description: [
    "때로는 말보다 색이, 문장보다 풍경이 내 마음을 더 잘 표현해 주기도 합니다.",
    "불안한 마음을 고요한 호수로 그려보고, 오래된 기억을 따뜻한 햇살이 비치는 정원으로 표현해 보는 시간.",
    "AI는 단순한 이미지 생성 도구를 넘어 나의 감정과 이야기를 창작물로 표현할 수 있도록 돕는 따뜻한 도구가 됩니다.",
  ],
  steps: [
    {
      step: "STEP 01",
      title: "나를 바라보다",
      desc: "감정 기록, 자기 성찰, 내 마음의 색과 이미지 찾기",
      icon: "🪞",
    },
    {
      step: "STEP 02",
      title: "작품으로 표현하다",
      desc: "AI 이미지, 만다라, 오라클 카드, 그림책, 감성 영상 제작",
      icon: "🎨",
    },
    {
      step: "STEP 03",
      title: "세상과 나누다",
      desc: "작품 큐레이션, 온라인 전시, 창작 포트폴리오 완성",
      icon: "✨",
    },
  ],
  quote: "나를 위해 그린 한 장의 그림이 누군가에게는 따뜻한 위로가 될 수 있습니다.",
};

// 2. 신규 섹션 B: 6가지 감성 창작 경험
const SIX_CREATIVE_EXPERIENCES = [
  {
    num: "01",
    title: "감정 시각화 아트워크",
    desc: "나의 감정과 기억, 마음의 풍경을 색과 이미지로 표현한 AI 감성 작품",
    tag: "감정시각화",
    icon: "🖌️",
    mockup: "Fine Art",
  },
  {
    num: "02",
    title: "만다라 & 감성 아트 굿즈",
    desc: "만다라 컬러링 도안, 심리스 패턴, 엽서, 달력, 패브릭 포스터, 스카프 등 일상에 활용할 수 있는 감성 디자인",
    tag: "만다라·굿즈",
    icon: "🏵️",
    mockup: "Pattern & Goods",
  },
  {
    num: "03",
    title: "마음 메시지 오라클 카드",
    desc: "긍정 확언과 감성 이미지를 결합한 나만의 오라클 카드 12종",
    tag: "오라클카드 12종",
    icon: "🃏",
    mockup: "Oracle Cards",
  },
  {
    num: "04",
    title: "감성 그림책 & 명상 에세이",
    desc: "일관된 화풍과 짧은 이야기를 결합한 그림책 또는 명상 에세이 콘텐츠",
    tag: "그림책·에세이",
    icon: "📖",
    mockup: "Art Book",
  },
  {
    num: "05",
    title: "1분 감성 영상 & 명상 콘텐츠",
    desc: "AI 이미지 모션, 자막, 음악을 활용한 감성 영상 에세이와 시각 명상 콘텐츠",
    tag: "숏폼영상·명상",
    icon: "🎬",
    mockup: "Motion Video",
  },
  {
    num: "06",
    title: "나만의 온라인 아트 전시회",
    desc: "대표 작품을 선정하고 작가 노트를 작성하여 온라인 갤러리에서 소개하는 창작 경험",
    tag: "온라인갤러리",
    icon: "🏛️",
    mockup: "Web Gallery",
  },
];

// 3. 신규 6주 커리큘럼 (WEEK 01 ~ 06)
const CURRICULUM_6WEEKS = [
  {
    week: "WEEK 01",
    theme: "마음을 읽다",
    title: "AI 아트 디렉팅 & 감성 무드보드",
    details: [
      "나의 감성과 예술적 취향 발견",
      "아트 키워드와 미학적 스타일 태그",
      "화풍, 색채, 구도, 조명, 질감 설계",
      "AI 이미지 프롬프트 구조와 활용",
      "나만의 감성 무드보드 제작",
    ],
    result: "아트 스타일 도감 및 감성 무드보드",
    icon: "🌿",
  },
  {
    week: "WEEK 02",
    theme: "마음을 창조하다",
    title: "나만의 예술 세계관 & 창작 IP",
    details: [
      "창작 콘셉트와 세계관 기획",
      "시그니처 화풍과 컬러 시스템 구축",
      "캐릭터 설정 및 일관성 유지",
      "감성 패턴, 만다라, 아트 시리즈 창작",
      "나만의 아트 컬렉션 및 IP 기획",
    ],
    result: "시그니처 아트 컬렉션 또는 캐릭터 IP 기획서",
    icon: "✨",
  },
  {
    week: "WEEK 03",
    theme: "마음을 쓰다",
    title: "감성 스토리텔링 & 아트 출판",
    details: [
      "이미지와 감성 글의 결합",
      "비주얼 에세이 및 시화집 기획",
      "감성 스토리보드와 일관된 장면 제작",
      "아트북, 감성 그림책, 명상 에세이",
      "전자책 및 POD 출판 디자인 기초",
    ],
    result: "감성 아트북 또는 비주얼 에세이 시안",
    icon: "📚",
  },
  {
    week: "WEEK 04",
    theme: "마음을 소장하다",
    title: "아트 굿즈 & 감성 브랜드 디자인",
    details: [
      "아트 굿즈 컬렉션 기획",
      "달력, 노트, 다이어리, 엽서 디자인",
      "오라클 카드 및 긍정 확언 카드",
      "반복 패턴과 브랜드 디자인 활용",
      "상품 목업 및 POD 제작 기초",
    ],
    result: "나만의 아트 굿즈 컬렉션 시안",
    icon: "🎴",
  },
  {
    week: "WEEK 05",
    theme: "마음을 흐르게 하다",
    title: "시네마틱 아트 & 트렌드 영상",
    details: [
      "시네마틱 영상 프롬프트 설계",
      "카메라 무빙, 렌즈, 조명, 장면 연출",
      "로맨스 판타지 및 감성 세계관 영상",
      "미니어처, 초현실주의 등 트렌드 영상",
      "감성 음악, 사운드 및 영상 편집",
    ],
    result: "30~60초 시네마틱 아트 영상",
    icon: "🎥",
  },
  {
    week: "WEEK 06",
    theme: "마음을 세상에 펼치다",
    title: "시네마틱 브랜드 광고 & 창작 포트폴리오",
    details: [
      "감성 브랜드 스토리와 광고 콘셉트",
      "시네마틱 광고 스토리보드 제작",
      "상품 이미지와 영상의 브랜드 연출",
      "대표 작품 선정 및 작가 노트 작성",
      "온라인 아트 전시 및 포트폴리오 구성",
    ],
    result: "브랜드 광고 영상 또는 창작 포트폴리오",
    icon: "🕊️",
  },
];

// 3-1. 신규 창작 영역 01~04 (CREATIVE POSSIBILITIES)
const CREATIVE_POSSIBILITIES_AREAS = [
  {
    num: "01",
    eng: "CREATE YOUR OWN WORLD",
    title: "나만의 예술 세계관과 창작 IP",
    desc: "나만의 감성과 철학을 담은 독창적인 예술 세계를 설계합니다. 시그니처 화풍과 캐릭터, 컬러, 스토리를 연결하여 지속적으로 발전시킬 수 있는 창작 자산을 만들어 봅니다.",
    projects: [
      "시그니처 아트 컬렉션",
      "로맨스 판타지 캐릭터",
      "감성 캐릭터 IP",
      "세계관 및 캐릭터 도감",
      "나만의 아트 브랜드",
    ],
    image: "/images/courses/fire/gallery1.png",
    imageAlt: "나만의 예술 세계관과 창작 IP 예시",
  },
  {
    num: "02",
    eng: "ART PUBLISHING & GOODS",
    title: "감성 출판과 아트 굿즈 컬렉션",
    desc: "나의 작품을 감상하는 데서 그치지 않고, 소장하고 싶은 아름다운 출판물과 아트 상품으로 발전시킵니다.",
    projects: [
      "감성 아트북 및 비주얼 에세이",
      "시화집과 감성 전자책",
      "12개월 아트 달력",
      "아트 노트와 다이어리",
      "오라클 카드와 메시지 카드",
      "엽서, 북마크, 포스터",
      "POD 출판 및 굿즈 디자인",
    ],
    image: "/images/about/creative-publishing.webp",
    imageAlt: "감성 출판과 아트 굿즈 컬렉션 예시",
  },
  {
    num: "03",
    eng: "FANTASY & TREND ART FILM",
    title: "로맨스 판타지와 트렌드 영상",
    desc: "상상 속 세계를 살아 움직이는 영상으로 표현합니다. 감성적인 판타지 세계관부터 새로운 영상 트렌드까지 다양한 창작 스타일을 경험합니다.",
    projects: [
      "로맨스 판타지 시네마틱 티저",
      "동양 판타지 세계관 영상",
      "몽환적인 감성 아트 필름",
      "미니어처 세계관 영상",
      "초현실주의 아트 영상",
      "움직이는 명화와 아트 포스터",
      "감성 숏폼 콘텐츠",
    ],
    image: "/images/courses/fire/gallery2.png",
    imageAlt: "로맨스 판타지와 트렌드 영상 예시",
  },
  {
    num: "04",
    eng: "CINEMATIC BRAND STORY",
    title: "시네마틱 브랜드 광고",
    desc: "상품을 단순히 소개하는 영상이 아닌, 브랜드의 감성과 이야기를 전달하는 영화 같은 광고를 제작합니다.",
    projects: [
      "프리미엄 향수 광고",
      "감성 화장품 광고",
      "주얼리 브랜드 필름",
      "차와 라이프스타일 브랜드 광고",
      "아트 굿즈 홍보 영상",
      "가상 브랜드 캠페인",
      "감성적인 출판물 북트레일러",
    ],
    image: "/images/about/creative-branding.webp",
    imageAlt: "시네마틱 브랜드 광고 예시",
  },
];

// 3-2. 신규 창작 영역 05: 창작 프로젝트 갤러리 (THE CREATIVE GALLERY)
const CREATIVE_GALLERY_ITEMS = [
  { title: "아트 달력", category: "ART GOODS", image: "/images/courses/fire/gallery3.png" },
  { title: "아트 노트", category: "STATIONERY", image: "/images/editorial-sample/paperbook-mockup.jpg" },
  { title: "감성 아트북", category: "PUBLISHING", image: "/images/about/creative-ebook.webp" },
  { title: "오라클 카드", category: "ORACLE DECK", image: "/images/about/creative-emotional-art.webp" },
  { title: "로맨스 판타지 캐릭터", category: "CHARACTER IP", image: "/images/courses/fire/hero.png" },
  { title: "시네마틱 광고", category: "BRAND FILM", image: "/images/about/creative-branding.webp" },
  { title: "명상 아트 영상", category: "MEDITATION FILM", image: "/images/about/creative-healing-music.webp" },
  { title: "시그니처 아트 컬렉션", category: "ART COLLECTION", image: "/images/courses/fire/gallery1.png" },
  { title: "브랜드 패키지 디자인", category: "PACKAGE", image: "/images/about/creative-publishing.webp" },
  { title: "디지털 아트 전시", category: "EXHIBITION", image: "/images/courses/fire/gallery2.png" },
];

// 3-3. 교육의 확장성 7대 요소
const EXPANSION_PILLARS = [
  { eng: "ART PUBLISHING", kor: "감성 출판" },
  { eng: "ART GOODS", kor: "아트 굿즈" },
  { eng: "CHARACTER IP", kor: "캐릭터 창작" },
  { eng: "CINEMATIC FILM", kor: "감성 영상" },
  { eng: "BRAND DESIGN", kor: "브랜드 콘텐츠" },
  { eng: "EXHIBITION", kor: "작품 전시" },
  { eng: "EDUCATION", kor: "창작 교육" },
];

// 4. 신규 섹션 D: 온라인 아트 전시회 5단계
const EXHIBITION_STEPS = [
  { step: "01", title: "전시 주제와 제목 정하기", desc: "나만의 감성 테마와 세계관 설정" },
  { step: "02", title: "대표 작품 선정", desc: "6주간 제작한 결과물 중 대표작 큐레이션" },
  { step: "03", title: "작품 해설과 작가 노트 작성", desc: "작품에 담긴 이야기와 감정의 기록" },
  { step: "04", title: "온라인 갤러리 구성", desc: "모바일·PC에서 감상하는 웹 전시관 구축" },
  { step: "05", title: "전시 링크 공유 및 작품 소개", desc: "소중한 사람들과 세상에 작품 선보이기" },
];

// 5. 추천 대상 보강 목록
const RECOMMENDED_AUDIENCE = [
  "AI를 조금 더 편안하고 즐겁게 배우고 싶은 분",
  "AI 그림에 자신의 감정과 이야기를 담고 싶은 분",
  "마음공부와 명상, 심리 분야에 관심 있는 분",
  "그림책, 오라클 카드, 아트 굿즈를 제작하고 싶은 분",
  "자신만의 감성 작품을 온라인 전시회에 소개하고 싶은 분",
  "AI 아트 창작을 향후 교육이나 콘텐츠 활동으로 확장하고 싶은 분",
];

export default function FireCoursePage() {
  const part1 = CURRICULUM_6WEEKS.slice(0, 3);
  const part2 = CURRICULUM_6WEEKS.slice(3, 6);

  const GOLD = "#A68253";
  const ORANGE = "#FF6A3D";

  return (
    <div className="bg-black min-h-screen text-white font-sans selection:bg-[#FF6A3D]/30 overflow-x-hidden">
      
      {/* 1. Hero Section (Super Hybrid: Earth Centered Top + Favored Fire Split) */}
      <section className="relative pt-24 pb-28 md:pt-28 md:pb-32">
        {/* Glow Effects */}
        <div 
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] blur-[150px] opacity-[0.05] pointer-events-none"
          style={{ background: `radial-gradient(circle, ${GOLD}, transparent 70%)` }}
        ></div>
        
        <div className="relative z-10 site-container">
          
          {/* A. Centered Top Section (Earth Structure Clone) */}
          <div className="text-center mb-24 md:mb-28">
            <Reveal>
              {/* Icon Area */}
              <div className="flex justify-center mb-10">
                <div className="relative w-24 h-24 md:w-32 md:h-32 group">
                  <Image 
                    src="/images/icon/fire.png" 
                    alt="Fire Icon" 
                    fill 
                    className="object-contain filter drop-shadow-[0_0_20px_rgba(166,130,83,0.3)] group-hover:scale-110 transition-transform duration-1000" 
                  />
                </div>
              </div>
              
              <div className="course-caption tracking-[0.4rem] mb-4 uppercase font-display opacity-90 font-medium" style={{ color: GOLD }}>
                AI Creative Art &amp; IP Studio • 6 Weeks
              </div>
              
              <h1 className="course-hero-title font-display mb-8 leading-tight tracking-[0.02em] italic">
                마음을 <span style={{ color: GOLD }}>그리다</span>
              </h1>

              <p className="course-hero-sub text-[#BFBFBF] font-light leading-relaxed max-w-3xl mx-auto mb-14">
                AI 감성아트 6주 마스터 클래스 — <span className="text-white font-medium">나만의 예술 세계와 창작 IP를 완성하다</span>
              </p>
            </Reveal>

            {/* Quote Box (Earth Style) */}
            <Reveal delayMs={200}>
              <div className="max-w-2xl mx-auto p-8 md:p-12 rounded-[2.5rem] bg-gradient-to-br from-[#1c1914] to-[#14161A] border border-[rgba(166,130,83,0.15)] mb-12 relative overflow-hidden group shadow-[0_40px_100px_rgba(0,0,0,0.6)]">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" style={{ backgroundColor: `${GOLD}0D` }}></div>
                <p className="relative z-10 course-quote text-[#D9D9D9] leading-[1.6] italic font-light">
                  “마음에서 시작하는 AI.<br />
                  상상이 예술이 되고,<br />
                  <span className="text-white font-semibold">예술이 나만의 세계</span>가 되는 시간.”
                </p>
              </div>
            </Reveal>

            {/* Centered Buttons (Earth Style) */}
            <Reveal delayMs={400}>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-10">
                <a
                  href="https://pf.kakao.com/_IxguMn"
                  target="_blank"
                  className="group relative h-16 w-full sm:w-72 px-10 flex items-center justify-center text-sm font-bold uppercase tracking-widest rounded-full bg-gradient-to-br from-[#A68253] to-[#8B5E3C] text-white shadow-2xl transition-all duration-300 hover:-translate-y-[2px]"
                >
                  <span className="relative z-10 font-bold italic">강의 안내 받기</span>
                  <div className="absolute -inset-2 bg-gradient-to-br from-[#A68253] to-[#8B5E3C] opacity-0 blur-xl group-hover:opacity-45 transition-opacity duration-300 rounded-full" />
                </a>
                <a
                  href="https://pf.kakao.com/_IxguMn"
                  target="_blank"
                  className="flex items-center gap-3 text-white/40 hover:text-white transition-colors text-sm tracking-widest uppercase"
                >
                  <span className="w-5 h-[1px] bg-white/20"></span>
                  강의 안내 PDF 보기
                </a>
              </div>
            </Reveal>
          </div>

          <div className="w-full h-[1px] bg-white/5 mb-24 md:mb-28" />

          {/* B. Split Visual Section (Restored Favored Design + 지침 3번 교육 과정 소개 문구 개선) */}
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <div className="lg:w-1/2 text-left">
              <Reveal delayMs={600} slideFrom="left">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-[1px]" style={{ background: `linear-gradient(to right, transparent, ${GOLD})` }}></div>
                  <span className="course-caption tracking-[0.3rem] uppercase font-display font-medium" style={{ color: GOLD }}>
                    AI CREATIVE ART &amp; IP STUDIO
                  </span>
                </div>
                <h2 className="course-section-title font-display mb-8 leading-tight tracking-tight italic">
                  상상이 <span style={{ color: GOLD }}>예술이 되는 시간</span>
                </h2>
                
                <div className="space-y-6 mb-10">
                  <h3 className="course-mid-title font-light text-white leading-tight break-keep">
                    한 장의 이미지에서 시작해<br />
                    <span className="font-bold underline underline-offset-8" style={{ textDecorationColor: ORANGE }}>나만의 예술 세계와 창작 IP를 완성하다.</span>
                  </h3>
                  <div className="space-y-4 course-body text-[#BFBFBF] font-light leading-relaxed max-w-xl break-keep">
                    <p>
                      아름다운 이미지를 만드는 것을 넘어,<br />
                      나만의 감각으로 하나의 세계를 창조합니다.
                    </p>
                    <p>
                      감성적인 아트북과 출판물,<br />
                      소장하고 싶은 아트 굿즈,<br />
                      영화처럼 아름다운 판타지 영상과 시네마틱 광고까지.
                    </p>
                    <p className="text-white/90">
                      AI라는 새로운 창작 도구를 통해 내 안의 감성과 상상력을 발견하고,<br />
                      세상에 하나뿐인 나만의 작품으로 표현하는 과정입니다.
                    </p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] inline-block mb-8">
                   <p className="course-caption text-[#BFBFBF] italic leading-relaxed">
                    단순한 도구 활용을 넘어 내 안의 감각과 상상력을 발견하고,<br />
                    <span className="text-white font-medium">지속 가능한 나만의 창작 자산을 설계하는 6주 마스터 클래스</span>입니다.
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Visual Masterpiece */}
            <div className="lg:w-1/2 w-full">
              <Reveal delayMs={800} slideFrom="right">
                <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden border border-white/[0.1] shadow-[0_0_120px_rgba(166,130,83,0.2)] group">
                  <Image 
                    src="/images/courses/fire/hero.png" 
                    alt="Fire Masterpiece" 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-[3000ms]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-70"></div>
                  
                  {/* Floating Narrative Box */}
                  <div className="absolute bottom-8 left-8 p-6 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/10 max-w-[280px]">
                    <p className="course-caption font-light text-white/90 italic leading-relaxed">
                      &ldquo;도구를 배우는 단계에서 <br />
                      전문가로 거듭나는 경험&rdquo;
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>

          {/* C. 강의 소개 보강: 마음을 표현하는 AI 아트 (지침 3번) */}
          <div className="mt-20 md:mt-24 pt-16 border-t border-white/5">
            <Reveal delayMs={300}>
              <div className="w-full mx-auto p-8 md:p-14 rounded-[2.5rem] bg-gradient-to-br from-[#1A1815] via-[#14161A] to-black border border-[#A68253]/25 shadow-2xl relative overflow-hidden text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#A68253]/15 border border-[#A68253]/30">
                  <span className="w-2 h-2 rounded-full bg-[#FF6A3D] animate-pulse" />
                  <span className="text-xs font-bold tracking-[0.2em] text-[#A68253] uppercase">
                    Core Philosophy
                  </span>
                </div>

                <div className="space-y-3">
                  <p className="text-sm md:text-base text-[#D9D9D9] font-light tracking-wide italic">
                    &ldquo;기술의 속도를 잠시 내려놓고, 내 안의 감정과 이야기를 한 장의 그림으로 만나보세요.&rdquo;
                  </p>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-white leading-tight">
                    &ldquo;더 빨리, 더 많이 만드는 AI가 아니라, <br className="hidden sm:inline" />
                    <span style={{ color: GOLD }}>나의 마음을 표현하는 AI</span>.&rdquo;
                  </h3>
                </div>

                <div className="space-y-4 text-xs sm:text-sm md:text-base text-[#BFBFBF] font-light leading-relaxed max-w-2xl mx-auto break-keep pt-2">
                  <p>
                    AI로 아름다운 그림을 만드는 방법은 많습니다. <br className="hidden sm:inline" />
                    하지만 그 그림에 나의 감정과 기억, 내면의 이야기를 담는 방법은 조금 다릅니다.
                  </p>
                  <p>
                    <span className="text-white font-medium">「불 — 마음을 그리다」</span>는 AI 이미지 창작 기술에 자기 성찰과 명상적 창작을 결합한 감성 아트 교육입니다.
                    감정을 색과 이미지로 표현하는 것에서 출발해 오라클 카드, 감성 아트 굿즈, 그림책, 영상 콘텐츠로 확장하고, 나만의 작품을 세상에 선보이는 경험까지 이어갑니다.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/10 space-y-2">
                  <p className="text-sm sm:text-base font-bold text-white italic">
                    &ldquo;기술에 나를 맞추지 않고, 기술로 나다운 작품을 만드는 시간.&rdquo;
                  </p>
                  <p className="text-xs text-[#A68253] font-medium tracking-wide">
                    ✦ AI라는 붓으로 마음을 그리고, 나만의 작품으로 세상과 연결되는 시간.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. 문제 제기 - 문제 공감 */}
      <section className="py-24 md:py-28 bg-black relative">
        <div className="site-container">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="course-section-title font-display mb-6 text-white italic">
                혹시 이런 생각을<br />
                <span style={{ color: GOLD }}>하고 있나요?</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              "콘텐츠를 만들고 싶은데 감각이 부족합니다",
              "이미지와 영상이 중요한 건 알지만 시작이 어렵습니다",
              "나만의 스타일과 브랜드를 만들고 싶습니다",
              "평범한 콘텐츠에서 벗어나고 싶습니다"
            ].map((text, i) => (
              <Reveal key={i} delayMs={i * 100}>
                <div className="flex items-center gap-5 p-8 rounded-2xl bg-[#14161A] border border-white/[0.05] group transition-all duration-500 hover:border-[#A68253]/30 hover:-translate-y-1">
                  <div className="w-2 h-2 rounded-full bg-[#A68253]" />
                  <p className="text-[#BFBFBF] course-body font-light group-hover:text-white transition-colors">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delayMs={500}>
            <div className="mt-16 text-center">
              <div className="inline-block p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-[#14161A] to-black border border-white/10 shadow-xl">
                <p className="course-quote italic leading-relaxed text-[#BFBFBF]">
                  지금 필요한 것은<br />
                  <span className="text-white font-bold italic underline underline-offset-8" style={{ textDecorationColor: GOLD }}>기술이 아니라 표현</span>입니다
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. 해결 제안 */}
      <section className="py-24 md:py-28 bg-black">
        <div className="site-container">
          <Reveal>
            <div className="text-center mb-16 md:mb-20">
              <h2 className="course-section-title font-display mb-6 text-white">이 강의는 당신을 이렇게 바꿉니다</h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {[
              { 
                title: "감정을 시각화하는 능력", 
                desc: "보이지 않는 감각을 구체적인 예술로 완성",
                icon: "✨" 
              },
              { 
                title: "나만의 스타일을 만드는 힘", 
                desc: "수많은 콘텐츠 사이에서 독보적인 취향 발견",
                icon: "🎨" 
              },
              { 
                title: "콘텐츠를 작품으로 바꾸는 감각", 
                desc: "단순한 연습을 넘어 프리미엄 브랜드 가치 창출",
                icon: "🔥" 
              }
            ].map((card, i) => (
              <Reveal key={i} delayMs={i * 200}>
                <div className="p-10 md:p-12 rounded-[2.5rem] bg-[#14161A] border border-white/[0.05] h-full flex flex-col items-center text-center group hover:-translate-y-3 transition-all duration-700 hover:border-[#A68253]/20 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#A68253]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="text-5xl mb-8 group-hover:scale-110 transition-transform duration-700">{card.icon}</div>
                  <h3 className="course-card-title font-bold mb-4 text-white leading-tight">{card.title}</h3>
                  <div className="w-10 h-[1px] mb-6 bg-white/10" />
                  <p className="text-[#BFBFBF] leading-relaxed course-caption font-light group-hover:text-white/90 transition-colors">
                    {card.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY Section */}
      <section className="py-24 md:py-28 relative overflow-hidden bg-black">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(166,130,83,0.05),transparent_50%)]" />
        <div className="site-container relative z-10 text-center">
          <Reveal>
            <span style={{ color: GOLD }} className="course-caption tracking-[0.4em] uppercase mb-6 block font-semibold">The Core Philosophy</span>
            <h2 className="course-section-title font-display mb-12 italic text-white">지금은 <span style={{ color: GOLD }}>표현의 시대</span>입니다</h2>
            
            <div className="space-y-10 course-body font-light text-[#BFBFBF] max-w-3xl mx-auto">
              <p>
                이미지 하나, 영상 하나가<br />
                <span className="text-white font-bold course-mid-title">사람의 감정을 움직입니다</span>
              </p>
              <div className="w-[1px] h-12 mx-auto bg-gradient-to-b from-white/20 to-transparent" />
              <p>
                AI는 도구일 뿐입니다<br />
                결국 중요한 것은 <span className="text-white font-medium">당신의 감각</span>입니다
              </p>
              <div className="p-10 rounded-[3rem] bg-gradient-to-br from-[#14161A] to-black border border-white/[0.08] mt-14 relative group">
                <div className="absolute inset-0 bg-[#A68253]/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                <p className="relative z-10 text-white course-mid-title leading-tight">
                  이 강의는<br />
                  그 <span style={{ color: GOLD }} className="font-bold underline underline-offset-8">감각을 깨우는 과정</span>입니다
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 신규 SECTION A. 마음에서 시작하는 AI 아트 (지침 4번) */}
      <section className="py-24 md:py-28 bg-[#080808] border-t border-b border-white/5 relative overflow-hidden">
        {/* 온기 가득한 은은한 불빛 광원 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF6A3D]/5 blur-[160px] rounded-full pointer-events-none" />

        <div className="site-container relative z-10">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20 space-y-4">
              <div className="inline-block px-4 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-widest uppercase">
                {EMOTIONAL_START_DATA.badge}
              </div>
              <h2 className="course-section-title font-display text-white italic">
                {EMOTIONAL_START_DATA.title}
              </h2>
              <div className="space-y-3 pt-2 text-[#BFBFBF] font-light leading-relaxed course-body">
                {EMOTIONAL_START_DATA.description.map((desc, dIdx) => (
                  <p key={dIdx} className="break-keep">{desc}</p>
                ))}
              </div>
            </div>
          </Reveal>

          {/* 3단계 가로 흐름형 다이어그램 카드 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full mx-auto mb-14">
            {EMOTIONAL_START_DATA.steps.map((st, sIdx) => (
              <Reveal key={st.step} delayMs={sIdx * 200} slideFrom="bottom">
                <div className="p-8 md:p-10 rounded-[2.5rem] bg-[#14161A] border border-white/[0.08] hover:border-[#A68253]/40 transition-all duration-500 h-full flex flex-col justify-between space-y-6 shadow-2xl group hover:-translate-y-2">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#A68253]/15 text-[#A68253] border border-[#A68253]/30">
                        {st.step}
                      </span>
                      <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                        {st.icon}
                      </span>
                    </div>

                    <h3 className="course-card-title font-bold text-white leading-tight">
                      {st.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#BFBFBF] font-light leading-relaxed break-keep">
                      {st.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-xs text-[#A68253]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A3D]" />
                    <span className="font-light tracking-wide">핵심 창작 단계 0{sIdx + 1}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* 하단 카피 */}
          <Reveal delayMs={600}>
            <div className="text-center max-w-2xl mx-auto">
              <p className="course-quote font-light italic text-[#D9D9D9] leading-relaxed">
                &ldquo;{EMOTIONAL_START_DATA.quote}&rdquo;
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. 🎨 GALLERY SECTION (CORE) */}
      <section className="py-24 md:py-28 bg-black">
        <div className="site-container">
          <Reveal>
            <div className="text-center mb-16 md:mb-20">
              <div className="inline-block px-5 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-widest uppercase mb-4">Exhibition Space</div>
              <h2 className="course-section-title font-display mb-6 text-white italic">The Gallery</h2>
              <p className="course-hero-sub text-[#BFBFBF] font-light max-w-2xl mx-auto italic mb-8">
                당신의 <span style={{ color: GOLD }} className="font-medium">작품</span>이 전시됩니다
              </p>
              <div className="w-16 h-[1px] bg-white/20 mx-auto mb-8" />
              <p className="course-body text-[#BFBFBF] font-light">
                이 과정에서 만든 결과물은 단순한 연습이 아니라<br />
                실제 작품이 됩니다
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[1, 2, 3].map((num) => (
              <Reveal key={num} delayMs={num * 200}>
                <div className="group relative">
                  {/* Frame Design */}
                  <div className="relative aspect-[3/4] p-5 bg-[#0a0a0a] border border-white/5 shadow-2xl overflow-hidden transition-all duration-700 group-hover:border-[#A68253]/30 rounded-2xl">
                    <div className="absolute inset-0 border-[16px] border-[#14161A]/50 pointer-events-none z-10" />
                    <div className="relative w-full h-full overflow-hidden rounded-lg">
                      <Image 
                        src={`/images/courses/fire/gallery${num}.png`} 
                        alt={`Masterpiece ${num}`} 
                        fill 
                        className="object-cover transition-transform duration-[1500ms] group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                  </div>
                  {/* Caption */}
                  <div className="mt-6 text-center opacity-40 group-hover:opacity-100 transition-opacity duration-500">
                    <p className="course-caption tracking-[0.2em] font-light uppercase text-[#A68253]">Creative Project #0{num}</p>
                    <div className="h-[1px] w-6 bg-[#A68253]/40 mx-auto mt-2" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 신규 SECTION B. 6가지 감성 창작 경험 (지침 5번) */}
      <section className="py-24 md:py-28 bg-[#0a0a0a] border-b border-white/5 relative overflow-hidden">
        <div className="site-container relative z-10">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20 space-y-4">
              <div className="inline-block px-4 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-widest uppercase">
                6 Creative Assets
              </div>
              <h2 className="course-section-title font-display text-white italic">
                마음에서 시작한 이미지가 <br className="hidden sm:inline" />
                <span style={{ color: GOLD }}>나만의 작품</span>이 됩니다.
              </h2>
              <p className="course-hero-sub text-[#BFBFBF] font-light italic">
                &ldquo;감정을 표현하는 한 장의 그림부터, 세상에 선보이는 나만의 아트 컬렉션까지.&rdquo;
              </p>
              <div className="w-16 h-[1px] bg-white/20 mx-auto pt-2" />
            </div>
          </Reveal>

          {/* 6개 창작 경험 그리드 (데스크톱 3열 x 2행, 모바일 1열) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full mx-auto mb-12">
            {SIX_CREATIVE_EXPERIENCES.map((item, idx) => (
              <Reveal key={item.num} delayMs={idx * 150} slideFrom="bottom">
                <div className="p-8 md:p-9 rounded-[2.5rem] bg-[#14161A] border border-white/[0.08] hover:border-[#A68253]/50 transition-all duration-500 flex flex-col justify-between space-y-6 h-full shadow-2xl group hover:-translate-y-2">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#A68253]">
                        PORTFOLIO {item.num}
                      </span>
                      <span className="text-[10px] font-mono tracking-wider text-[#A68253] uppercase px-2.5 py-0.5 rounded-full bg-[#A68253]/15 border border-[#A68253]/25">
                        {item.mockup}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.icon}</span>
                      <h3 className="course-card-title font-bold text-white group-hover:text-[#A68253] transition-colors">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-[#BFBFBF] font-light leading-relaxed break-keep">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-[#A68253] font-light">
                      #{item.tag}
                    </span>
                    <span className="text-xs text-white/30 group-hover:text-white/70 transition-colors">
                      창작 실습 분야 →
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* 투명성 안내 문구 */}
          <Reveal delayMs={400}>
            <div className="w-full mx-auto p-5 rounded-2xl bg-[#121417] border border-white/5 text-center">
              <p className="text-xs text-[#BFBFBF]/80 font-light leading-relaxed break-keep">
                ※ 위 6개 창작 영역은 강의에서 학습하고 실습하는 포트폴리오 범주이며, 개인의 학습 속도와 선택에 따라 중심 결과물이 다를 수 있습니다.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5-2. 신규 창작 영역: CREATIVE POSSIBILITIES (지침 4번) */}
      <section className="py-24 md:py-32 bg-black border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-[#A68253]/5 blur-[160px] rounded-full pointer-events-none" />
        <div className="site-container relative z-10">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto mb-20 md:mb-24 space-y-5">
              <div className="inline-block px-4 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-[0.25em] uppercase">
                CREATIVE POSSIBILITIES
              </div>
              <h2 className="course-section-title font-display text-white italic leading-tight">
                당신의 상상은 <span style={{ color: GOLD }}>어디까지 확장</span>될 수 있을까요?
              </h2>
              <p className="course-body text-[#BFBFBF] font-light leading-relaxed break-keep">
                하나의 감성, 하나의 세계관에서 시작된 작품은 출판, 굿즈, 영상, 캐릭터, 브랜드 등 다양한 창작 콘텐츠로 확장될 수 있습니다.
              </p>
              <div className="w-16 h-[1px] bg-[#A68253]/30 mx-auto pt-2" />
            </div>
          </Reveal>

          {/* 01 ~ 04 에디토리얼 교차 레이아웃 */}
          <div className="space-y-20 md:space-y-28 mb-24 md:mb-32">
            {CREATIVE_POSSIBILITIES_AREAS.map((area, idx) => {
              const isEven = idx % 2 === 1;
              return (
                <Reveal key={area.num} delayMs={100} slideFrom="bottom">
                  <div className={`flex flex-col ${isEven ? "lg:flex-row-reverse" : "lg:flex-row"} items-center gap-10 lg:gap-16`}>
                    {/* 대표 이미지 */}
                    <div className="lg:w-1/2 w-full">
                      <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10 bg-[#14161A] shadow-[0_30px_80px_rgba(0,0,0,0.7)] group">
                        <Image
                          src={area.image}
                          alt={area.imageAlt}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-[2000ms]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <div className="absolute top-5 left-5 px-3.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-[#A68253]/40 text-[11px] font-mono text-[#A68253]">
                          교육용 창작 예시 · {area.num}
                        </div>
                      </div>
                    </div>

                    {/* 에디토리얼 텍스트 & 대표 프로젝트 */}
                    <div className="lg:w-1/2 w-full space-y-6 text-left">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-[#A68253]">{area.num}</span>
                        <span className="w-8 h-[1px] bg-[#A68253]/40" />
                        <span className="text-xs tracking-[0.2em] uppercase text-[#A68253]/90 font-medium">
                          {area.eng}
                        </span>
                      </div>

                      <h3 className="course-mid-title font-display font-bold text-white leading-tight">
                        {area.title}
                      </h3>

                      <p className="course-body text-[#BFBFBF] font-light leading-relaxed break-keep">
                        {area.desc}
                      </p>

                      <div className="pt-4 border-t border-white/10 space-y-3">
                        <p className="text-xs uppercase tracking-[0.18em] text-white/50 font-medium">
                          대표 창작 프로젝트
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {area.projects.map((proj) => (
                            <span
                              key={proj}
                              className="px-3.5 py-1.5 rounded-full bg-[#14161A] border border-white/10 text-xs text-[#D9D9D9] hover:border-[#A68253]/50 transition-colors"
                            >
                              {proj}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* 05. 창작 프로젝트 갤러리 (THE CREATIVE GALLERY) */}
          <Reveal delayMs={150}>
            <div className="p-8 md:p-14 rounded-[3rem] bg-[#080808] border border-white/10 shadow-2xl space-y-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-[#A68253]">05</span>
                    <span className="w-8 h-[1px] bg-[#A68253]/40" />
                    <span className="text-xs tracking-[0.2em] uppercase text-[#A68253] font-medium">
                      THE CREATIVE GALLERY
                    </span>
                  </div>
                  <h3 className="course-mid-title font-display font-bold text-white">
                    창작 프로젝트 갤러리
                  </h3>
                  <p className="text-xs sm:text-sm text-[#BFBFBF] font-light leading-relaxed max-w-xl break-keep">
                    다양한 창작 프로젝트를 시각적으로 경험할 수 있는 프리미엄 갤러리입니다.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#A68253]/10 border border-[#A68253]/30 shrink-0 self-start md:self-auto">
                  <span className="w-2 h-2 rounded-full bg-[#A68253]" />
                  <span className="text-[11px] text-[#A68253] font-medium">
                    교육용 제작 예시 · Curriculum Showcase
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
                {CREATIVE_GALLERY_ITEMS.map((item, gIdx) => (
                  <div
                    key={item.title}
                    className="group relative rounded-2xl overflow-hidden bg-[#14161A] border border-white/10 hover:border-[#A68253]/50 transition-all duration-500"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image
                        src={item.image}
                        alt={`${item.title} 교육용 창작 예시`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-1000"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-85" />
                      <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/70 border border-white/15 text-[10px] font-mono text-white/70">
                        {String(gIdx + 1).padStart(2, "0")}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-left space-y-1">
                        <p className="text-[10px] font-mono tracking-wider text-[#A68253] uppercase">
                          {item.category}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-white leading-snug break-keep">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-center text-xs text-[#BFBFBF]/70 font-light break-keep">
                ※ 위 갤러리는 교육 과정 중 제작 가능한 프로젝트 방향을 보여주는 교육용 제작 예시이며, 실제 수강생 작품과 구분하여 안내합니다.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. 신규 6주 커리큘럼 (지침 6번) */}
      <section className="py-24 md:py-28 bg-[#050505]">
        <div className="site-container">
          <Reveal>
            <div className="relative p-8 md:p-16 rounded-[3rem] border border-white/[0.05] shadow-[0_40px_120px_rgba(0,0,0,0.8)] overflow-hidden bg-[#0a0a0a]">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#A68253]/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
              
              <div className="relative z-10 text-center mb-16 md:mb-20">
                <div className="inline-block px-4 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-widest uppercase mb-4">
                  6-Week Master Class
                </div>
                <h2 className="course-section-title font-display mb-6 tracking-tight italic text-white">Curriculum</h2>
                <div className="w-24 h-[1px] mx-auto mb-8 bg-[#A68253]/30" />
                
                <p className="course-hero-sub text-white font-light max-w-3xl mx-auto leading-relaxed mb-10 italic break-keep">
                  이 6주 과정은<br />
                  <span className="text-white font-bold">감성 디렉팅 → 세계관 &amp; IP → 출판 &amp; 굿즈 → 시네마틱 영상 &amp; 포트폴리오</span>까지<br />
                  <span style={{ color: GOLD }}>나만의 예술 세계를 단계적으로 완성</span>하는 과정입니다
                </p>

                <div className="inline-flex items-center px-8 py-3 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md">
                  <span className="text-[#BFBFBF] course-caption tracking-widest font-light">
                     AI 아트 디렉팅 • 창작 IP • 감성 출판 &amp; 굿즈 • 시네마틱 영상 &amp; 전시
                  </span>
                </div>
              </div>

              {/* Phase 1: WEEK 01 ~ 03 */}
              <div className="mb-20 md:mb-24">
                <div className="flex items-center gap-6 mb-12">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#A68253]/20" />
                  <h3 className="course-mid-title font-display tracking-[0.2em] px-4 italic text-[#A68253] text-center">
                    Phase 1. <span className="text-white font-normal uppercase">World &amp; Story</span>
                  </h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#A68253]/20" />
                </div>

                <div className="grid md:grid-cols-3 gap-6 md:gap-8">
                  {part1.map((item, i) => (
                    <Reveal key={item.week} delayMs={i * 150} slideFrom="bottom">
                      <div className="group relative p-8 md:p-10 rounded-[2.5rem] border border-white/[0.06] transition-all duration-700 h-full bg-[#14161A] hover:bg-[#1a1c22] hover:border-[#A68253]/40 hover:-translate-y-2 shadow-2xl flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#A68253]/15 text-[#A68253] border border-[#A68253]/30">
                              {item.week}
                            </span>
                            <span className="text-xs text-[#D9D9D9] font-light flex items-center gap-1.5">
                              <span>{item.theme}</span>
                              <span>{item.icon}</span>
                            </span>
                          </div>
                          <h4 className="course-card-title font-bold mb-6 text-white leading-tight break-keep">
                            {item.title}
                          </h4>
                          
                          <ul className="space-y-3.5 mb-8">
                            {item.details.map((detail, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-[#BFBFBF] group-hover:text-white transition-colors course-caption">
                                <span style={{ color: GOLD }} className="text-xs mt-1 opacity-70">■</span>
                                <span className="font-light break-keep">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-5 border-t border-white/5 space-y-1.5">
                          <span className="text-[11px] text-white/40 uppercase tracking-wider block">대표 결과물</span>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm italic tracking-wide break-keep" style={{ color: GOLD }}>
                              {item.result}
                            </span>
                            <span className="text-lg group-hover:translate-x-1.5 transition-transform duration-500 opacity-40 shrink-0">→</span>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* Phase 2: WEEK 04 ~ 06 */}
              <div>
                <div className="flex items-center gap-6 mb-12">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#A68253]/20" />
                  <h3 className="course-mid-title font-display tracking-[0.2em] px-4 italic text-[#FF6A3D] text-center">
                    Phase 2. <span className="text-white font-normal uppercase">Goods &amp; Cinema</span>
                  </h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#A68253]/20" />
                </div>

                <div className="grid md:grid-cols-3 gap-6 md:gap-8">
                  {part2.map((item, i) => (
                    <Reveal key={item.week} delayMs={i * 150} slideFrom="bottom">
                      <div className="group relative p-8 md:p-10 rounded-[2.5rem] border border-white/[0.06] transition-all duration-700 h-full bg-[#14161A] hover:bg-[#1a1c22] hover:border-[#FF6A3D]/40 hover:-translate-y-2 shadow-2xl flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#FF6A3D]/15 text-[#FF6A3D] border border-[#FF6A3D]/30">
                              {item.week}
                            </span>
                            <span className="text-xs text-[#D9D9D9] font-light flex items-center gap-1.5">
                              <span>{item.theme}</span>
                              <span>{item.icon}</span>
                            </span>
                          </div>
                          <h4 className="course-card-title font-bold mb-6 text-white leading-tight break-keep">
                            {item.title}
                          </h4>
                          
                          <ul className="space-y-3.5 mb-8">
                            {item.details.map((detail, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-[#BFBFBF] group-hover:text-white transition-colors course-caption">
                                <span style={{ color: ORANGE }} className="text-xs mt-1 opacity-70">■</span>
                                <span className="font-light break-keep">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-5 border-t border-white/5 space-y-1.5">
                          <span className="text-[11px] text-white/40 uppercase tracking-wider block">대표 결과물</span>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm italic tracking-wide break-keep" style={{ color: ORANGE }}>
                              {item.result}
                            </span>
                            <span className="text-lg group-hover:translate-x-1.5 transition-transform duration-500 opacity-40 shrink-0">→</span>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          {/* 6-2. 선택형 창작 프로젝트 안내 (지침 7번) */}
          <Reveal delayMs={200}>
            <div className="mt-10 p-8 md:p-12 rounded-[2.5rem] bg-gradient-to-br from-[#171512] via-[#14161A] to-black border border-[#A68253]/25 text-center space-y-5 shadow-2xl">
              <div className="inline-block px-4 py-1 rounded-full bg-[#A68253]/15 border border-[#A68253]/30 text-[11px] tracking-[0.2em] text-[#A68253] uppercase">
                Personal Creative Path
              </div>
              <h3 className="course-mid-title font-display font-bold text-white italic">
                모든 사람의 예술 세계는 다릅니다.
              </h3>
              <div className="space-y-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base text-[#BFBFBF] font-light leading-relaxed break-keep">
                <p className="text-white/90 font-medium">
                  정해진 하나의 작품을 따라 만드는 교육이 아닙니다.
                </p>
                <p>
                  나의 취향과 관심 분야에 따라 감성 출판, 캐릭터 IP, 아트 굿즈, 판타지 영상, 시네마틱 광고 등 다양한 창작 프로젝트를 선택하고 발전시킬 수 있습니다.
                </p>
                <p>
                  6주 동안 공통 창작 역량을 배우고, 자신만의 작품 세계를 완성해 나갑니다.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 신규 SECTION D. 온라인 아트 전시회 (지침 7번) */}
      <section className="py-24 md:py-32 bg-[#050505] border-b border-white/5 relative overflow-hidden">
        {/* 잔잔한 앰비언트 조명 */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#A68253]/8 blur-[180px] rounded-full pointer-events-none" />

        <div className="site-container relative z-10 space-y-16">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-block px-4 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-widest uppercase">
                Online Exhibition
              </div>
              <h2 className="course-section-title font-display text-white italic">
                내 마음의 그림이 <br className="hidden sm:inline" />
                <span style={{ color: GOLD }}>처음으로 갤러리에 걸리는 순간</span>
              </h2>
              <div className="space-y-3 pt-2 text-[#BFBFBF] font-light leading-relaxed course-body max-w-2xl mx-auto">
                <p>
                  처음에는 작은 감정 하나에서 시작한 그림이었습니다. <br className="hidden sm:inline" />
                  하지만 작품이 하나씩 쌓이면서 나만의 색과 이야기가 생겨납니다.
                </p>
                <p>
                  6주 동안 제작한 작품 가운데 대표작을 선정하고, 작가 노트를 작성해 온라인 전시 공간에 소개합니다.
                </p>
              </div>
            </div>
          </Reveal>

          {/* 대형 16:9 가상 갤러리 프리뷰 프레임 */}
          <Reveal delayMs={300}>
            <div className="w-full mx-auto rounded-[3rem] bg-gradient-to-b from-[#181614] to-[#0D0E10] border border-[#A68253]/30 p-6 sm:p-10 shadow-[0_40px_100px_rgba(0,0,0,0.8)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF6A3D] animate-pulse" />
                  <span className="text-xs font-mono font-bold tracking-wider text-[#A68253] uppercase">
                    VIRTUAL ART GALLERY • 온라인 전시 예시
                  </span>
                </div>
                <span className="text-xs text-white/40 font-light">
                  모바일 & PC 반응형 디지털 갤러리
                </span>
              </div>

              <div className="relative aspect-[16/9] rounded-2xl bg-black/80 border border-white/10 flex flex-col items-center justify-center p-6 text-center space-y-4 overflow-hidden group">
                <div className="w-20 h-20 rounded-full bg-[#A68253]/15 border border-[#A68253]/30 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-500">
                  🏛️
                </div>
                <div className="space-y-2 max-w-lg">
                  <h3 className="course-card-title font-bold text-white leading-tight">
                    나만의 대표작과 작가 노트가 걸리는 전시 공간
                  </h3>
                  <p className="text-xs sm:text-sm text-[#BFBFBF] font-light leading-relaxed break-keep">
                    링크 하나로 누구나 감상할 수 있는 나만의 웹 갤러리를 완성하고, 소중한 사람들과 세상에 따뜻한 감동을 공유합니다.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* 5단계 전시 과정 카드 */}
          <div className="w-full mx-auto space-y-6">
            <h3 className="text-center text-xs font-bold tracking-[0.25em] text-[#A68253] uppercase">
              5 Steps To Virtual Exhibition
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              {EXHIBITION_STEPS.map((st, idx) => (
                <Reveal key={st.step} delayMs={idx * 150} slideFrom="bottom">
                  <div className="p-6 rounded-2xl bg-[#14161A] border border-white/[0.08] flex flex-col justify-between space-y-2 text-center h-full hover:border-[#A68253]/30 transition-colors">
                    <span className="text-[11px] font-mono font-bold text-[#A68253]">
                      STEP {st.step}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white break-keep">
                      {st.title}
                    </h4>
                    <p className="text-[11px] text-[#BFBFBF]/80 font-light leading-relaxed break-keep">
                      {st.desc}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* 강조 문구 배너 */}
          <Reveal delayMs={500}>
            <div className="w-full mx-auto p-8 rounded-3xl bg-gradient-to-r from-[#171512] via-[#1F1B16] to-[#171512] border border-[#A68253]/30 text-center space-y-3">
              <p className="text-base sm:text-lg md:text-xl font-display italic text-white break-keep leading-relaxed">
                &ldquo;그림을 만드는 경험에서, <span style={{ color: GOLD }} className="font-bold">내 이름으로 작품을 선보이는 경험</span>까지.&rdquo;
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. 결과 섹션 */}
      <section className="py-24 md:py-28 bg-black">
        <div className="site-container">
          <Reveal>
            <div className="shadow-[0_0_100px_rgba(166,130,83,0.05)] rounded-[3rem] p-8 md:p-16 border border-white/5 bg-[#0a0a0a]">
              <div className="text-center mb-16">
                <h2 className="course-section-title font-display mb-6 text-white italic">이 과정을 끝내면</h2>
                <div className="w-16 h-[1px] bg-[#A68253]/30 mx-auto" />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                {[
                  "디지털 아트 크리에이터",
                  "굿즈 브랜드 디렉터",
                  "미디어 아트 크리에이터",
                  "영상 콘텐츠 전문가",
                  "AI 콘텐츠 강사"
                ].map((text, i) => (
                  <Reveal key={i} delayMs={i * 100}>
                    <div className="p-6 rounded-2xl bg-[#14161A] border border-white/5 text-center group transition-all duration-300 hover:border-[#A68253]/40">
                      <p className="course-card-title text-[#BFBFBF] font-light group-hover:text-white transition-colors">
                        ✔ {text}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
              
              <div className="text-center">
                <p className="course-quote font-display italic text-white leading-tight">
                  당신의 감정이<br />
                  <span style={{ color: GOLD }} className="font-bold underline underline-offset-8">하나의 작품으로 완성</span>됩니다
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 신규: 이런 분께 추천합니다 (지침 8번 보강) */}
      <section className="py-24 md:py-28 bg-[#090909] border-t border-b border-white/5 relative overflow-hidden">
        <div className="site-container relative z-10">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
              <div className="inline-block px-4 py-1.5 rounded-full border border-[#A68253]/30 text-[#A68253] text-[11px] tracking-widest uppercase">
                Recommended For
              </div>
              <h2 className="course-section-title font-display text-white italic">
                이런 분들께 <span style={{ color: GOLD }}>이 강의를 추천합니다</span>
              </h2>
              <p className="course-hero-sub text-[#BFBFBF] font-light italic">
                감각적인 예술 창작부터 나만의 브랜드 구축까지, 마음을 표현하고 싶은 모든 분을 환영합니다.
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full mx-auto">
            {RECOMMENDED_AUDIENCE.map((text, idx) => (
              <Reveal key={idx} delayMs={idx * 100} slideFrom="bottom">
                <div className="p-7 rounded-[2rem] bg-[#14161A] border border-white/[0.08] hover:border-[#A68253]/40 transition-all duration-300 flex items-start gap-4 h-full shadow-lg group hover:-translate-y-1">
                  <span className="w-2 h-2 rounded-full bg-[#FF6A3D] mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                  <p className="course-card-title text-[#BFBFBF] font-light leading-relaxed group-hover:text-white transition-colors break-keep">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. 확장 섹션 (지침 8번: MY CREATIVE WORLD & 7대 확장 요소) */}
      <section className="py-24 md:py-28 bg-black border-t border-white/5 relative overflow-hidden">
        <div className="absolute left-0 bottom-0 w-1/2 h-1/2 bg-[#FF6A3D]/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="site-container flex flex-col lg:flex-row items-center gap-16 md:gap-20">
          <div className="lg:w-1/2 space-y-8">
            <Reveal>
              <div className="space-y-4">
                <h2 className="course-section-title font-display leading-tight italic text-white uppercase tracking-tight">
                  Unlimited<br />
                  <span style={{ color: GOLD }}>Expansion</span>
                </h2>
                <p className="course-hero-sub font-light text-[#BFBFBF] leading-relaxed break-keep">
                  하나의 세계관에서 시작되는 무한한 창작 가능성
                </p>
              </div>

              {/* 중심 요소: MY CREATIVE WORLD */}
              <div className="p-6 md:p-8 rounded-[2rem] bg-gradient-to-br from-[#1A1815] to-[#14161A] border border-[#A68253]/35 shadow-xl my-8 space-y-2">
                <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#A68253] font-bold block">
                  CORE WORLD
                </span>
                <h3 className="course-mid-title font-display font-bold text-white tracking-wide">
                  MY CREATIVE WORLD
                </h3>
                <p className="text-xs sm:text-sm text-[#D9D9D9] font-light">
                  나만의 세계관 · 화풍 · 캐릭터 · 창작 IP
                </p>
              </div>

              {/* 7대 확장 요소 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                {EXPANSION_PILLARS.map((pillar) => (
                  <div
                    key={pillar.eng}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#14161A] border border-white/[0.06] hover:border-[#A68253]/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A3D] shrink-0" />
                      <span className="text-[11px] font-mono tracking-wider text-[#A68253] font-semibold">
                        {pillar.eng}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm text-white font-medium shrink-0">
                      {pillar.kor}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-7 rounded-[2rem] bg-[#14161A] border border-white/10">
                <p className="course-body text-white font-light italic leading-relaxed break-keep">
                  하나의 세계관이 출판, 굿즈, 영상, 전시, 교육 그리고{" "}
                  <span className="font-semibold" style={{ color: GOLD }}>
                    지속 가능한 창작 자산과 다양한 확장 기회
                  </span>
                  로 이어집니다.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:w-1/2 w-full grid grid-cols-2 gap-6">
            <Reveal delayMs={400} slideFrom="bottom">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden relative border border-white/10 group">
                <Image src="/images/courses/fire/gallery1.png" alt="Expansion 1" fill className="object-cover group-hover:scale-110 transition-transform duration-1000" />
              </div>
            </Reveal>
            <Reveal delayMs={600} slideFrom="bottom">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden relative border border-white/10 mt-8 group">
                <Image src="/images/courses/fire/gallery2.png" alt="Expansion 2" fill className="object-cover group-hover:scale-110 transition-transform duration-1000" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8-2. HEART ART PROJECT (BRAND ART CONTENT 10) */}
      <HeartArtProjectSection />

      {/* 신규: 지도사 과정과의 연결 배너 (지침 9번) */}
      <section className="py-16 md:py-20 bg-gradient-to-b from-[#0a0a0a] via-[#14161A] to-black border-t border-b border-white/5 relative overflow-hidden">
        <div className="site-container relative z-10 w-full">
          <Reveal>
            <div className="w-full p-8 md:p-12 rounded-[2.5rem] bg-gradient-to-r from-[#171512] via-[#1F1B16] to-[#171512] border border-[#A68253]/35 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#A68253]/15 border border-[#A68253]/25">
                  <span className="text-[11px] font-bold tracking-wider text-[#A68253] uppercase">
                    Certification Pathway
                  </span>
                </div>
                <h3 className="course-card-title text-xl md:text-2xl font-bold text-white leading-tight">
                  나만의 창작 경험을 누군가와 나누고 싶다면?
                </h3>
                <p className="text-xs sm:text-sm text-[#BFBFBF] font-light leading-relaxed break-keep">
                  감성 아트 창작을 넘어 교육 프로그램을 기획하고 지도사 활동을 준비하고 싶다면, 자명스쿨의 AI 감성 아트 지도사 과정을 살펴보세요.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/courses/ai-emotional-art"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-gradient-to-r from-[#A68253] to-[#8B5E3C] text-white font-bold text-xs sm:text-sm tracking-wider hover:brightness-110 transition-all shadow-xl group"
                >
                  <span>AI 감성 아트 지도사 과정 자세히 보기</span>
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. CTA */}
      <section className="py-28 md:py-36 text-center bg-black relative overflow-hidden">
        {/* Cinematic Particles Backdrop (CSS Placeholder) */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(#A68253 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        
        <div className="site-container relative z-10 text-center">
          <Reveal>
            <div className="flex justify-center mb-10">
              <div className="w-16 h-16 relative">
                <Image src="/images/icon/fire.png" alt="Fire Icon" fill className="object-contain filter drop-shadow-[0_0_20px_rgba(166,130,83,0.5)] animate-pulse" />
              </div>
            </div>
            <h2 className="course-section-title font-display mb-10 tracking-tight italic text-white">
              지금, 당신의 작품을<br />
              <span style={{ color: GOLD }}>시작하세요</span>
            </h2>
          </Reveal>

          <Reveal delayMs={300}>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-8 mt-12">
              <a
                href="https://pf.kakao.com/_IxguMn"
                target="_blank"
                className="group relative h-16 w-full sm:w-80 px-8 flex items-center justify-center course-card-title font-bold tracking-[0.15em] rounded-full bg-gradient-to-br from-[#A68253] to-[#FF6A3D] text-black shadow-[0_20px_60px_rgba(255,106,61,0.3)] transition-all duration-300 hover:-translate-y-1"
              >
                <span className="relative z-10 font-bold italic">강의 안내 받기</span>
                <span className="absolute -inset-2 bg-gradient-to-br from-[#A68253] to-[#FF6A3D] opacity-0 blur-3xl group-hover:opacity-40 transition-opacity duration-300 rounded-full" />
              </a>
              <a
                href="https://pf.kakao.com/_IxguMn"
                target="_blank"
                className="group flex flex-col items-center"
              >
                <span className="text-white/40 group-hover:text-[#A68253] transition-all duration-300 course-caption tracking-[0.3em] uppercase border-b border-white/5 pb-1 mb-2">
                  문의하기
                </span>
                <span className="text-[10px] text-white/20 uppercase tracking-[0.5em]">REACH OUT</span>
              </a>
            </div>
          </Reveal>

          <Reveal delayMs={800}>
            <Link
              href="/courses"
              className="inline-block mt-24 text-white/20 hover:text-[#A68253] transition-all duration-500 course-caption tracking-[0.5em] uppercase font-light"
            >
              ← Return To Collection
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 수강 취소 및 환불 안내 공통 섹션 */}
      <CourseRefundPolicySection />

      {/* Global CSS Overrides for this page */}
      <style jsx global>{`
        @keyframes pulse-subtle {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
}
