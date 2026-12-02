import React from "react";
import { Clapperboard, Play, Users, Clock } from "lucide-react";
import type { AidramaFeaturedProject } from "@/data/aidramaClassData";

export interface FeaturedProjectProps {
  engLabel: string;
  title: string;
  subtitle: string;
  project: AidramaFeaturedProject;
  hideWhenUnconfirmed?: boolean;
}

/**
 * 대표 실습 작품 소개 컴포넌트
 * - 실제 수업에서 함께 제작할 대표 작품을 영화 소개 페이지처럼 구성
 * - 작품 정보(제목, 줄거리, 포스터, 스틸컷, 영상)가 미확정일 때도 교체 가능한 구조로 명확히 표시
 */
export default function FeaturedProject({
  engLabel,
  title,
  subtitle,
  project,
  hideWhenUnconfirmed = false,
}: FeaturedProjectProps) {
  if (!project.isConfirmed && hideWhenUnconfirmed) {
    return null;
  }
  const hasPoster = Boolean(project.posterUrl && project.posterUrl.trim().length > 0);
  const hasTrailer = Boolean(project.trailerUrl && project.trailerUrl.trim().length > 0);

  return (
    <section className="w-full bg-[#F7F3EB] text-[#24211F] py-16 md:py-24 border-b border-[#E8DFD2]">
      <div className="site-container">
        <div className="max-w-2xl mb-12 space-y-3">
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#5C493B]">
            {engLabel}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#24211F] leading-tight break-keep">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#5C493B] break-keep">
            {subtitle}
          </p>
        </div>

        {/* 영화 소개 메인 레이아웃: 좌측 포스터 + 우측 작품 정보/인물/영상 슬롯 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-10">
          {/* 대표 작품 포스터 (2:3) */}
          <div className="lg:col-span-4">
            <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-[#24211F] border border-[#D4C8B8] shadow-md relative">
              {hasPoster ? (
                <img
                  src={project.posterUrl}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full p-6 flex flex-col justify-between text-[#F7F3EB] bg-gradient-to-b from-[#2E2824] to-[#171412]">
                  <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-[#C7A97A]">
                    <span>FEATURED FILM</span>
                    <Clapperboard className="w-4 h-4" />
                  </div>
                  <div className="my-auto space-y-3 text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#C7A97A]/15 border border-[#C7A97A]/35 text-[11px] font-semibold text-[#E6D5B8]">
                      대표 실습 작품 포스터 슬롯
                    </span>
                    <p className="text-sm text-[#D4C8B8] leading-relaxed break-keep">
                      수업 대표 실습 작품 확정 후
                      <br />
                      2:3 공식 포스터가 등록됩니다.
                    </p>
                  </div>
                  <div className="text-[11px] text-[#A8988B] text-center border-t border-[#362D26] pt-3">
                    {project.runtime} · {project.format}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 우측: 작품 메타, 시놉시스, 등장인물, 예고편/완성작 영역 */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E8DFD2] space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F7F3EB] border border-[#D9CEBE] text-xs font-bold text-[#5C493B]">
                  {project.genre}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F3EB] border border-[#D9CEBE] text-xs font-semibold text-[#5C493B]">
                  <Clock className="w-3.5 h-3.5 text-[#8E6D38]" />
                  {project.runtime}
                </span>
                {!project.isConfirmed && (
                  <span className="px-2.5 py-1 rounded-full bg-[#FFF6E5] border border-[#E6D5B8] text-[11px] font-semibold text-[#8E6D38]">
                    작품 세부 정보 확정 후 교체 예정
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#24211F] break-keep">
                  {project.title}
                </h3>
                <p className="text-sm sm:text-base text-[#4A3F35] leading-relaxed break-keep">
                  {project.synopsis}
                </p>
              </div>

              {/* 주요 등장인물 */}
              <div className="pt-4 border-t border-[#EFE8DC] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#5C493B]">
                  <Users className="w-3.5 h-3.5 text-[#8E6D38]" />
                  <span>주요 등장인물</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.characters.map((char) => (
                    <div
                      key={char.name}
                      className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD2] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm font-bold text-[#24211F]">
                          {char.name}
                        </strong>
                        <span className="text-[11px] font-semibold text-[#8E6D38]">
                          {char.role}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C493B] break-keep">
                        {char.trait}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 완성 영상 또는 예고편 재생 영역 */}
            <div className="rounded-2xl bg-[#24211F] text-[#F7F3EB] border border-[#3B332D] p-5 sm:p-6">
              {hasTrailer ? (
                <video
                  src={project.trailerUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full rounded-xl aspect-video bg-black"
                />
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#C7A97A]/20 border border-[#C7A97A]/50 flex items-center justify-center text-[#E6D5B8] shrink-0">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold tracking-wider text-[#C7A97A] uppercase block">
                        TRAILER & FULL FILM SLOT
                      </span>
                      <p className="text-sm sm:text-base font-bold text-[#F7F3EB]">
                        대표 실습 작품 완성 영상 / 예고편 재생 영역
                      </p>
                      <p className="text-xs text-[#B5A798]">
                        완성 영상(MP4) 등록 시 이 영역에서 바로 재생할 수 있습니다.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 핵심 장면 스틸컷 4컷 */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-bold text-[#24211F]">
              핵심 장면 스틸컷 (4컷 구성)
            </h3>
            <span className="text-xs text-[#5C493B]">
              후킹 · 갈등 · 반전 · 엔딩
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {project.stills.map((still) => {
              const hasStill = Boolean(still.imageUrl && still.imageUrl.trim().length > 0);
              return (
                <div
                  key={still.id}
                  className="rounded-xl overflow-hidden bg-white border border-[#E8DFD2] flex flex-col"
                >
                  <div className="aspect-video bg-[#24211F] relative flex items-center justify-center p-4 text-center">
                    {hasStill ? (
                      <img
                        src={still.imageUrl}
                        alt={still.sceneLabel}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-medium text-[#C7A97A]">
                        스틸컷 이미지 슬롯
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-[#8E6D38] block">
                      {still.sceneLabel}
                    </span>
                    <p className="text-xs text-[#4A3F35] leading-relaxed break-keep">
                      {still.caption}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
