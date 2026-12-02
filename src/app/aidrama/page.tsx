import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import CourseRefundPolicySection from "@/components/CourseRefundPolicySection";
import CinematicHero from "@/components/course-detail/CinematicHero";
import ViewerToCreatorSection from "@/components/course-detail/ViewerToCreatorSection";
import CinematicMarquee from "@/components/course-detail/CinematicMarquee";
import PortfolioGallery from "@/components/course-detail/PortfolioGallery";
import ProblemEmpathy from "@/components/course-detail/ProblemEmpathy";
import FeaturedProject from "@/components/course-detail/FeaturedProject";
import CreativeProcess from "@/components/course-detail/CreativeProcess";
import BeforeAfter from "@/components/course-detail/BeforeAfter";
import StorytellingElementsSection from "@/components/course-detail/StorytellingElementsSection";
import SkillDemo from "@/components/course-detail/SkillDemo";
import CurriculumSection from "@/components/course-detail/CurriculumSection";
import DigitalToolkit from "@/components/course-detail/DigitalToolkit";
import UseCaseGallery from "@/components/course-detail/UseCaseGallery";
import CreatorStory from "@/components/course-detail/CreatorStory";
import TestimonialSection from "@/components/course-detail/TestimonialSection";
import CourseOffer from "@/components/course-detail/CourseOffer";
import CourseFAQ from "@/components/course-detail/CourseFAQ";
import {
  SHOW_DRAFT_PLACEHOLDERS,
  AIDRAMA_TOOLKIT_BUNDLE_IMAGE,
  AIDRAMA_CLASS_CONFIG,
  AIDRAMA_VIEWER_TO_CREATOR,
  AIDRAMA_STORYTELLING_ELEMENTS,
  AIDRAMA_STORYTELLING_ROW1_ITEMS,
  AIDRAMA_STORYTELLING_ROW2_ITEMS,
  AIDRAMA_GENRE_GALLERY,
  AIDRAMA_PROBLEMS,
  AIDRAMA_FEATURED_PROJECT,
  AIDRAMA_PROCESS_STEPS,
  AIDRAMA_BEFORE_AFTER,
  AIDRAMA_SKILL_DEMO,
  AIDRAMA_CURRICULUM,
  AIDRAMA_TOOLKIT_ITEMS,
  AIDRAMA_USE_CASES,
  AIDRAMA_CREATOR_STORY,
  AIDRAMA_STUDENT_WORKS,
  AIDRAMA_STUDENT_REVIEWS,
  AIDRAMA_PREPARATION,
  AIDRAMA_FAQS,
} from "@/data/aidramaClassData";

export const metadata: Metadata = {
  title: "AI 숏드라마 제작 실전 원데이 클래스 | 자명스쿨",
  description:
    "배우도, 촬영 장비도, 얼굴 출연도 필요 없습니다. 이야기 기획부터 캐릭터, 장면 연출, 영상 제작까지 자명스쿨 전용 제작 스킬과 템플릿으로 나만의 첫 숏드라마를 만들어보세요.",
  alternates: {
    canonical: "https://www.jmschool.kr/aidrama",
  },
};

export default function AidramaPage() {
  return (
    <main className="min-h-screen bg-[#0D0B0A] text-[#F7F3EB] selection:bg-[#C7A97A]/30 selection:text-white font-sans overflow-x-hidden pb-20 md:pb-0">
      {/* 공통 서브 헤더 네비게이션 */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#161311]/90 border-b border-[#2E2723] py-3.5 transition-all">
        <div className="site-container flex items-center justify-between gap-3">
          <Link
            href="/oneday"
            className="inline-flex items-center gap-2 text-xs md:text-sm text-[#BFB2A3] hover:text-[#C7A97A] transition-colors group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform motion-reduce:transition-none">
              ←
            </span>
            <span>원데이 클래스 목록</span>
          </Link>
          <div className="text-[11px] md:text-xs tracking-wider text-[#C7A97A] font-medium hidden sm:block">
            마음에서 시작하는 AI, 자명스쿨
          </div>
          <a
            href="#apply"
            className="px-4 py-1.5 rounded-full bg-[#C7A97A] hover:bg-[#E6D5B8] text-[#1A1410] text-xs font-bold transition-colors whitespace-nowrap"
          >
            {AIDRAMA_CLASS_CONFIG.ctaLabel}
          </a>
        </div>
      </nav>

      {/* 01. 시네마틱 메인 히어로 */}
      <CinematicHero
        brandLabel={AIDRAMA_CLASS_CONFIG.brandLabel}
        category={AIDRAMA_CLASS_CONFIG.category}
        badge={AIDRAMA_CLASS_CONFIG.badge}
        titleLine1={AIDRAMA_CLASS_CONFIG.heroTitleLine1}
        titleLine2={AIDRAMA_CLASS_CONFIG.heroTitleLine2}
        subTitle={AIDRAMA_CLASS_CONFIG.heroSubTitle}
        lead={AIDRAMA_CLASS_CONFIG.heroLead}
        description={AIDRAMA_CLASS_CONFIG.heroDescription}
        highlights={AIDRAMA_CLASS_CONFIG.coreHighlights}
        price={AIDRAMA_CLASS_CONFIG.price}
        meta={AIDRAMA_CLASS_CONFIG.meta}
        tags={AIDRAMA_CLASS_CONFIG.tags}
        ctaLabel={AIDRAMA_CLASS_CONFIG.ctaLabel}
        ctaHref="#apply"
        posterUrl={AIDRAMA_CLASS_CONFIG.heroPosterUrl}
        videoUrl={AIDRAMA_CLASS_CONFIG.heroVideoUrl}
      />

      {/* 추가 영역 A. 시청자에서 창작자로 (FROM VIEWER TO CREATOR) */}
      <ViewerToCreatorSection
        engLabel="FROM VIEWER TO CREATOR"
        titleLine1="다음 화를 기다리던 당신,"
        titleLine2="이제 다음 이야기를 만들어보세요."
        items={AIDRAMA_VIEWER_TO_CREATOR}
        bottomCopy="이제 당신이 직접 감독이 될 차례입니다."
      />

      {/* 추가 영역 C. 시네마틱 무한 흐름 이미지 갤러리 (2행 · 16:9 · PC 260~300px / 모바일 200px) */}
      <CinematicMarquee
        engLabel="CINEMATIC SHOWCASE"
        title="상상하던 세계가 작품이 되다"
        subtitle="캐릭터부터 장면, 이야기와 연출까지. AI로 펼쳐지는 나만의 시네마틱 세계."
        items={AIDRAMA_STORYTELLING_ROW1_ITEMS}
        secondRowItems={AIDRAMA_STORYTELLING_ROW2_ITEMS}
        mode="double"
        aspectRatio="16/9"
        direction="left"
        secondDirection="right"
        speedSeconds={44}
        secondSpeedSeconds={52}
        gapPx={12}
        itemWidthClass="w-[200px] sm:w-[260px] lg:w-[300px]"
        backgroundColor="#09090B"
        maxWidth="1280px"
        fadeMask
        priority
        className="border-b border-[#26201B]"
      />

      {/* 02. 장르별 작품 갤러리 */}
      <PortfolioGallery
        engLabel="ONE SYSTEM, ENDLESS STORIES"
        title="하나의 제작 시스템, 무한한 이야기"
        subtitle="당신은 어떤 이야기를 만들고 싶으신가요?"
        bottomCopy="제작 방법은 하나, 당신이 만들 수 있는 이야기는 무한합니다."
        items={AIDRAMA_GENRE_GALLERY}
      />

      {/* 03. 고객의 고민과 공감 */}
      <ProblemEmpathy
        engLabel="REAL STRUGGLES"
        title="이야기는 있는데, 어떻게 영상으로 만들어야 할지 막막하셨나요?"
        subtitle="좋은 아이디어가 있어도 막상 혼자 시작하면 부딪히는 현실적인 벽, 여러분만의 문제가 아닙니다."
        problems={AIDRAMA_PROBLEMS}
        transitionQuote="당신에게 부족한 것은 창작 재능이 아니라, 이야기를 작품으로 연결하는 제작 시스템일지도 모릅니다."
        transitionSub="불필요한 시행착오는 줄이고, 사람의 마음을 움직이는 스토리텔링과 연출에 집중할 수 있도록 돕습니다."
      />

      {/* 04. 대표 실습 작품 소개 */}
      <FeaturedProject
        engLabel="YOUR FIRST SHORT DRAMA"
        title="우리가 함께 만들어갈 첫 번째 작품"
        subtitle="이론만 듣다 끝나는 수업이 아니라, 한 편의 대표 작품을 함께 기획하고 완성해 가는 과정으로 진행합니다."
        project={AIDRAMA_FEATURED_PROJECT}
        hideWhenUnconfirmed={!SHOW_DRAFT_PLACEHOLDERS}
      />

      {/* 05. 상상에서 작품으로 — 제작 과정 */}
      <CreativeProcess
        engLabel="FROM IMAGINATION TO SCREEN"
        title="머릿속에만 있던 이야기가 한 편의 드라마가 됩니다."
        subtitle="대본 기획서부터 캐릭터 시트, 스토리보드, 모션 클립, 최종 숏드라마 영상까지 단계별 결과물을 직접 만듭니다."
        steps={AIDRAMA_PROCESS_STEPS}
      />

      {/* 06. 연출 Before & After */}
      <BeforeAfter
        engLabel="DIRECTION MAKES THE DIFFERENCE"
        title="같은 이야기라도 연출에 따라 전혀 다른 작품이 됩니다."
        subtitle="캐릭터 일관성, 카메라 구도, 스토리텔링 구조의 차이를 비교해 보세요."
        items={AIDRAMA_BEFORE_AFTER}
      />

      {/* 추가 영역 B. 드라마를 완성하는 네 가지 요소 (THE ART OF STORYTELLING) */}
      <StorytellingElementsSection
        engLabel="THE ART OF STORYTELLING"
        title="예쁜 영상과 좋은 드라마는 다릅니다."
        elements={AIDRAMA_STORYTELLING_ELEMENTS}
        bottomCopy="AI 도구 사용법을 넘어 이야기와 연출의 원리를 배웁니다."
      />

      {/* 07. 자명스쿨 전용 제작 스킬 시연 */}
      <SkillDemo
        engLabel="JAMYEONG CREATIVE SYSTEM"
        title="프롬프트에 막히지 않고, 이야기에 집중할 수 있도록."
        subtitle="매번 처음부터 프롬프트를 고민하는 대신, 자명스쿨의 전용 제작 스킬과 템플릿을 활용해 체계적으로 작품을 설계해 보세요."
        data={AIDRAMA_SKILL_DEMO}
        showPlaceholder={SHOW_DRAFT_PLACEHOLDERS}
      />

      {/* 08. 5단계 실전 커리큘럼 */}
      <CurriculumSection
        engLabel="1DAY CURRICULUM"
        title="60초 숏드라마 1편 완성을 목표로 하는 5단계 실전 커리큘럼"
        subtitle="무엇을 배우고, 무엇을 실습하며, 어떤 결과물을 손에 쥐는지 단계별로 확인하세요."
        steps={AIDRAMA_CURRICULUM}
      />

      {/* 09. 프리미엄 크리에이터 제작 키트 */}
      <DigitalToolkit
        engLabel="CREATOR'S TOOLKIT"
        title="수업이 끝나도 당신의 창작은 계속됩니다."
        subtitle="한 번의 수업으로 끝나는 것이 아니라, 다음 작품에도 활용할 수 있는 제작 자료를 제공합니다."
        items={AIDRAMA_TOOLKIT_ITEMS}
        bundleImageUrl={AIDRAMA_TOOLKIT_BUNDLE_IMAGE}
        showPlaceholder={SHOW_DRAFT_PLACEHOLDERS}
      />

      {/* 10. 수강 이후 활용 방법 */}
      <UseCaseGallery
        engLabel="BEYOND YOUR FIRST FILM"
        title="첫 번째 작품은 시작일 뿐입니다."
        subtitle="이번 수업에서 익힌 제작 시스템은 개인 창작부터 브랜드 콘텐츠, 출판·교육 영역까지 폭넓게 활용할 수 있습니다."
        items={AIDRAMA_USE_CASES}
      />

      {/* 11. 강사 소개 및 브랜드 스토리 */}
      <CreatorStory
        engLabel={AIDRAMA_CREATOR_STORY.engLabel}
        headline={AIDRAMA_CREATOR_STORY.headline}
        storyParagraphs={AIDRAMA_CREATOR_STORY.storyParagraphs}
        signature={AIDRAMA_CREATOR_STORY.signature}
        credentials={AIDRAMA_CREATOR_STORY.credentials}
        quote={AIDRAMA_CREATOR_STORY.quote}
        artworkUrl={AIDRAMA_CREATOR_STORY.artworkUrl}
      />

      {/* 12. 실제 수강생 작품과 후기 (확보 이후 공개) */}
      <TestimonialSection
        engLabel="STUDENT SHOWCASE & REVIEWS"
        title="수강생 작품과 실제 이야기"
        subtitle="동의를 받은 실제 수강생의 작품과 후기만 투명하게 공개합니다."
        works={AIDRAMA_STUDENT_WORKS}
        reviews={AIDRAMA_STUDENT_REVIEWS}
        hideWhenEmpty
      />

      {/* 13. 최종 신청 및 혜택 요약 */}
      <CourseOffer
        engLabel="START YOUR FIRST DRAMA"
        title="당신의 첫 번째 이야기를 세상에 펼쳐보세요."
        subtitle="완벽한 준비가 되어야 창작을 시작할 수 있는 것은 아닙니다. 한 줄의 이야기에서 시작해, 나만의 첫 숏드라마에 도전해 보세요."
        benefits={[
          "Zoom 실시간 숏드라마 제작 수업 (3~4시간)",
          "5단계 실전 제작 커리큘럼",
          "자명스쿨 전용 제작 스킬 원본 제공",
          "도파민 클리셰 대본 3대 템플릿",
          "타임코드 컷 연출 · 카메라 무빙 가이드",
          "수강생 전용 질의응답 오픈채팅방",
        ]}
        meta={AIDRAMA_CLASS_CONFIG.meta}
        price={AIDRAMA_CLASS_CONFIG.price}
        status={AIDRAMA_CLASS_CONFIG.status}
        applicationUrl={AIDRAMA_CLASS_CONFIG.applicationUrl}
        ctaLabel={AIDRAMA_CLASS_CONFIG.ctaLabel}
      />

      {/* 14. 준비물 · FAQ · 환불 안내 */}
      <CourseFAQ
        prepEngLabel="PREPARATION & NOTICE"
        prepTitle="수업 전 확인사항 및 준비물"
        prepSubtitle="복잡한 프로그램 설치 없이 브라우저 환경에서 바로 참여할 수 있습니다."
        preparations={AIDRAMA_PREPARATION}
        faqEngLabel="FREQUENTLY ASKED QUESTIONS"
        faqTitle="자주 묻는 질문"
        faqSubtitle="수강 전 가장 많이 궁금해하시는 내용을 정리했습니다."
        faqs={AIDRAMA_FAQS}
      />

      <CourseRefundPolicySection />

      {/* 모바일 하단 고정 CTA 바 */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#161311]/95 backdrop-blur-md border-t border-[#342B24] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <span className="text-[11px] text-[#C7A97A] block">
            {AIDRAMA_CLASS_CONFIG.price.badge}
          </span>
          <strong className="text-base font-extrabold text-[#F7F3EB]">
            {AIDRAMA_CLASS_CONFIG.price.current}
            {AIDRAMA_CLASS_CONFIG.price.unit}
          </strong>
        </div>
        <a
          href="#apply"
          className="px-5 py-2.5 rounded-xl bg-[#C7A97A] hover:bg-[#E6D5B8] text-[#1A1410] text-sm font-extrabold transition-colors shrink-0"
        >
          {AIDRAMA_CLASS_CONFIG.ctaLabel}
        </a>
      </div>
    </main>
  );
}
