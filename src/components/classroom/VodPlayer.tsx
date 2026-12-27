'use client';

import React from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';

export interface VodPlayerProps {
  provider: 'youtube_unlisted' | 'vimeo' | 'cloudflare_stream' | 'direct_url' | 'custom' | string;
  videoId: string;
  title: string;
}

/**
 * 특정 영상 호스팅 서비스에 종속되지 않는 VOD 플레이어 추상화 컴포넌트.
 * video_provider + video_id 조합만으로 YouTube / Vimeo / Cloudflare Stream / Direct URL / 외부 도구를 전환합니다.
 */
export default function VodPlayer({ provider, videoId, title }: VodPlayerProps) {
  const cleanId = videoId.trim();

  if (provider === 'youtube_unlisted') {
    const idOnly = cleanId.includes('v=')
      ? cleanId.split('v=')[1].split('&')[0]
      : cleanId.includes('youtu.be/')
        ? cleanId.split('youtu.be/')[1].split('?')[0]
        : cleanId;
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(idOnly)}?rel=0&modestbranding=1`}
          title={title}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (provider === 'vimeo') {
    const idOnly = cleanId.replace(/^https?:\/\/(player\.)?vimeo\.com\/(video\/)?/i, '').split('?')[0];
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
        <iframe
          src={`https://player.vimeo.com/video/${encodeURIComponent(idOnly)}?dnt=1`}
          title={title}
          className="w-full h-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (provider === 'cloudflare_stream') {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
        <iframe
          src={`https://iframe.videodelivery.net/${encodeURIComponent(cleanId)}`}
          title={title}
          className="w-full h-full"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (provider === 'direct_url') {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
        <video
          key={cleanId}
          src={cleanId}
          controls
          controlsList="nodownload"
          playsInline
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  // custom: 외부 제작 도구 / 실습 링크
  return (
    <div className="w-full rounded-2xl bg-[#141218] border border-[#C6A66B]/30 p-8 text-center space-y-4">
      <PlayCircle className="w-10 h-10 text-[#C6A66B] mx-auto" />
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="text-xs text-white/60 mt-1">외부 실습 도구 또는 참고 콘텐츠 링크로 연결됩니다.</p>
      </div>
      <a
        href={cleanId}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold"
      >
        콘텐츠 열기 <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}
