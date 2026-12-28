'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Play,
  Sparkles,
  Download,
  Copy,
  Check,
  Lock,
  X,
  Info,
} from 'lucide-react';
import {
  BOARD_ACCESS_LABELS,
  BOARD_CARD_TYPE_LABELS,
  BOARD_PURPOSE_LABELS,
  extractYoutubeId,
  isDarkHexColor,
  type BoardCardItem,
  type BoardDetailPayload,
} from '@/lib/boards/types';

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

function CardTypeBadge({ type }: { type: BoardCardItem['card_type'] }) {
  const styles: Record<BoardCardItem['card_type'], string> = {
    youtube: 'bg-rose-500/15 text-rose-700 border-rose-300/60',
    pdf: 'bg-amber-500/15 text-amber-800 border-amber-300/60',
    image: 'bg-sky-500/15 text-sky-800 border-sky-300/60',
    prompt: 'bg-purple-500/15 text-purple-800 border-purple-300/60',
    file: 'bg-emerald-500/15 text-emerald-800 border-emerald-300/60',
    link: 'bg-[#B89B6A]/15 text-[#7A5D31] border-[#B89B6A]/40',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${styles[type]}`}>
      {type === 'youtube' && <Play className="w-3 h-3" />}
      {type === 'pdf' && <FileText className="w-3 h-3" />}
      {type === 'image' && <ImageIcon className="w-3 h-3" />}
      {type === 'prompt' && <Sparkles className="w-3 h-3" />}
      {type === 'file' && <Paperclip className="w-3 h-3" />}
      {type === 'link' && <ExternalLink className="w-3 h-3" />}
      {BOARD_CARD_TYPE_LABELS[type]}
    </span>
  );
}

export default function BoardViewer({ slug }: { slug: string }) {
  const [board, setBoard] = useState<BoardDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{ code: string; message: string } | null>(null);
  const [activeMobileColId, setActiveMobileColId] = useState<string>('');
  const [selectedCard, setSelectedCard] = useState<BoardCardItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fileLoadingId, setFileLoadingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/boards/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          setErrorState({
            code: data.code || (res.status === 401 ? 'LOGIN_REQUIRED' : 'ERROR'),
            message: data.message || '보드를 불러올 수 없습니다.',
          });
          setBoard(null);
        } else {
          setBoard(data.board);
          setErrorState(null);
          if (data.board?.columns?.length > 0) {
            setActiveMobileColId(data.board.columns[0].id);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorState({ code: 'NETWORK', message: '네트워크 오류로 보드를 불러오지 못했습니다.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleOpenPrivateFile = async (card: BoardCardItem, mode: 'view' | 'download') => {
    setFileLoadingId(card.id);
    setActionMsg(null);
    try {
      const res = await fetch(
        `/api/boards/${encodeURIComponent(slug)}/cards/${encodeURIComponent(card.id)}/file?mode=${mode}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok || !data.ok || !data.url) {
        setActionMsg(data.message || '파일 열기에 실패했습니다.');
        return;
      }
      window.open(data.url, '_blank', 'noopener,noreferrer');
    } finally {
      setFileLoadingId(null);
    }
  };

  const handleCopyPrompt = async (card: BoardCardItem) => {
    if (!card.prompt_text) return;
    try {
      await navigator.clipboard.writeText(card.prompt_text);
      setCopiedId(card.id);
      setTimeout(() => setCopiedId((cur) => (cur === card.id ? null : cur)), 2000);
    } catch {
      setActionMsg('클립보드 복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.');
    }
  };

  const handleCardClick = (card: BoardCardItem) => {
    if (card.card_type === 'link' && card.external_url) {
      window.open(card.external_url, '_blank', 'noopener,noreferrer');
      return;
    }
    if ((card.card_type === 'pdf' || card.card_type === 'file') && card.has_file && !card.description) {
      void handleOpenPrivateFile(card, card.card_type === 'pdf' ? 'view' : 'download');
      return;
    }
    setSelectedCard(card);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] pt-28 pb-20 px-4 flex items-center justify-center">
        <p className="text-sm text-[#7A6A58]">교육 콘텐츠 보드를 불러오는 중입니다...</p>
      </main>
    );
  }

  if (errorState || !board) {
    const needLogin = errorState?.code === 'LOGIN_REQUIRED';
    return (
      <main className="min-h-screen bg-[#FAF7F2] pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#E5DAC8] rounded-3xl p-8 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E5DAC8] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#9E7C47]" />
          </div>
          <h1 className="text-xl font-bold text-[#221A14]">접근할 수 없는 보드입니다</h1>
          <p className="text-sm text-[#6B5D4D] leading-relaxed">
            {errorState?.message || '교육 콘텐츠 보드를 찾을 수 없습니다.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            {needLogin && (
              <Link
                href={`/login?redirect=${encodeURIComponent(`/boards/${slug}`)}`}
                className="px-5 py-2.5 rounded-xl bg-[#221A14] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3A2D23] transition-colors"
              >
                로그인하고 열람하기
              </Link>
            )}
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl border border-[#DFD2BE] text-sm font-medium text-[#4A3D31] hover:bg-[#FAF7F2] transition-colors"
            >
              홈으로 돌아가기
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isDark = isDarkHexColor(board.bg_color);
  const mobileCol =
    board.columns.find((c) => c.id === activeMobileColId) || board.columns[0] || null;

  const renderCard = (card: BoardCardItem) => (
    <article
      key={card.id}
      onClick={() => handleCardClick(card)}
      className="group bg-white rounded-2xl border border-[#E8DFD1] shadow-sm hover:shadow-md hover:border-[#C6A66B] transition-all cursor-pointer overflow-hidden"
    >
      {card.thumbnail_url && (
        <div className="relative aspect-[16/9] w-full bg-[#F2ECE2] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.thumbnail_url}
            alt={card.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            loading="lazy"
          />
          {card.card_type === 'youtube' && (
            <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
              <span className="w-11 h-11 rounded-full bg-white/90 text-[#221A14] flex items-center justify-center shadow">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
            </div>
          )}
        </div>
      )}

      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <CardTypeBadge type={card.card_type} />
          {!card.is_published && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-700 font-semibold">
              비공개
            </span>
          )}
        </div>

        <h3 className="text-[15px] font-bold text-[#221A14] leading-snug break-keep group-hover:text-[#8A6A3F] transition-colors">
          {card.title}
        </h3>

        {card.description && (
          <p className="text-xs text-[#6B5D4D] leading-relaxed line-clamp-3 whitespace-pre-line">
            {card.description}
          </p>
        )}

        {card.card_type === 'prompt' && card.prompt_text && (
          <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE0CF] text-xs text-[#4A3D31] line-clamp-2 font-mono">
            {card.prompt_text}
          </div>
        )}

        {card.has_file && (
          <div className="pt-1 flex items-center justify-between text-[11px] text-[#7A6A58]">
            <span className="truncate max-w-[75%]">{card.file_name || '첨부파일'}</span>
            {card.file_size ? <span>{formatFileSize(card.file_size)}</span> : null}
          </div>
        )}
      </div>
    </article>
  );

  return (
    <div
      className="min-h-screen pt-20 pb-20 transition-colors"
      style={{
        backgroundColor: board.bg_color,
        backgroundImage: board.bg_image_url
          ? `linear-gradient(${isDark ? 'rgba(15,14,18,0.72)' : 'rgba(250,247,242,0.82)'}, ${
              isDark ? 'rgba(15,14,18,0.84)' : 'rgba(250,247,242,0.92)'
            }), url("${board.bg_image_url}")`
          : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* 상단 보드 헤더 */}
      <header className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6 border-[#C6A66B]/30">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#B89B6A]/20 text-[#9E7C47] border border-[#B89B6A]/35">
                {BOARD_PURPOSE_LABELS[board.purpose_type]}
              </span>
              {board.cohort_title && (
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                    isDark
                      ? 'bg-white/10 text-white/85 border-white/15'
                      : 'bg-white/80 text-[#5B4D3E] border-[#DFD2BE]'
                  }`}
                >
                  {board.cohort_title}
                </span>
              )}
              <span
                className={`px-2.5 py-1 rounded-full text-xs border ${
                  isDark
                    ? 'bg-white/5 text-white/65 border-white/10'
                    : 'bg-white/60 text-[#7A6A58] border-[#E5DAC8]'
                }`}
              >
                {BOARD_ACCESS_LABELS[board.access_level]}
              </span>
            </div>
            <h1
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight break-keep ${
                isDark ? 'text-[#FAF7F2]' : 'text-[#221A14]'
              }`}
            >
              {board.title}
            </h1>
            {board.description && (
              <p
                className={`text-sm sm:text-base max-w-3xl leading-relaxed whitespace-pre-line ${
                  isDark ? 'text-white/75' : 'text-[#5C4E40]'
                }`}
              >
                {board.description}
              </p>
            )}
          </div>
        </div>

        {actionMsg && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900">
            {actionMsg}
          </div>
        )}
      </header>

      {/* 본문 영역 */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {board.columns.length === 0 ? (
          <div className="bg-white/85 border border-[#E5DAC8] rounded-3xl p-12 text-center text-sm text-[#7A6A58]">
            아직 등록된 교육 자료가 없습니다.
          </div>
        ) : (
          <>
            {/* PC: 카테고리별 가로 컬럼 + 카드형 배치 */}
            <div className="hidden md:flex items-start gap-5 overflow-x-auto pb-6">
              {board.columns.map((col) => (
                <section
                  key={col.id}
                  className="w-[320px] lg:w-[340px] shrink-0 rounded-3xl bg-white/75 backdrop-blur-md border border-[#E5DAC8] p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#EAE0CF]">
                    <h2 className="text-sm font-extrabold text-[#221A14] truncate">{col.title}</h2>
                    <span className="text-xs font-semibold text-[#8A6A3F] bg-[#FAF7F2] px-2 py-0.5 rounded-full border border-[#E5DAC8]">
                      {col.cards.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {col.cards.length === 0 ? (
                      <p className="text-xs text-[#8C7B68] py-6 text-center">등록된 자료가 없습니다.</p>
                    ) : (
                      col.cards.map(renderCard)
                    )}
                  </div>
                </section>
              ))}
            </div>

            {/* 모바일: 카테고리 선택 탭 + 세로 카드 목록 */}
            <div className="md:hidden space-y-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {board.columns.map((col) => {
                  const active = mobileCol?.id === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setActiveMobileColId(col.id)}
                      className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-bold transition-colors border ${
                        active
                          ? 'bg-[#221A14] text-[#FAF7F2] border-[#221A14]'
                          : 'bg-white/85 text-[#4A3D31] border-[#DFD2BE]'
                      }`}
                    >
                      {col.title} ({col.cards.length})
                    </button>
                  );
                })}
              </div>

              {mobileCol && (
                <div className="space-y-3">
                  {mobileCol.cards.length === 0 ? (
                    <div className="bg-white/85 border border-[#E5DAC8] rounded-2xl p-8 text-center text-xs text-[#8C7B68]">
                      이 카테고리에 등록된 자료가 없습니다.
                    </div>
                  ) : (
                    mobileCol.cards.map(renderCard)
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* 하단 보안 및 외부 링크 안내 */}
        <footer
          className={`mt-10 pt-5 border-t border-[#C6A66B]/25 text-xs space-y-1 ${
            isDark ? 'text-white/55' : 'text-[#7A6A58]'
          }`}
        >
          <p className="flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B89B6A]" />
            <span>
              외부 링크(유튜브·노션·구글 드라이브 등)의 접근 권한은 해당 외부 서비스의 공유 설정에 따릅니다.
            </span>
          </p>
          {board.access_level === 'public' && (
            <p className="pl-5">
              공개 보드는 검색엔진 색인에서 제외(noindex)되지만, 링크를 아는 누구나 열람할 수 있으며 색인 제외가 보안 접근 제한을 의미하지 않습니다.
            </p>
          )}
        </footer>
      </main>

      {/* 카드 상세 모달 (유튜브 재생 / 프롬프트 복사 / PDF·이미지·첨부파일 열람) */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-[#E5DAC8]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-5 border-b border-[#EFE7DA]">
              <div className="space-y-1.5">
                <CardTypeBadge type={selectedCard.card_type} />
                <h3 className="text-lg font-extrabold text-[#221A14] leading-snug">
                  {selectedCard.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="p-2 rounded-xl hover:bg-[#FAF7F2] text-[#6B5D4D]"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {selectedCard.card_type === 'youtube' && extractYoutubeId(selectedCard.external_url) && (
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${extractYoutubeId(selectedCard.external_url)}`}
                    title={selectedCard.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              {selectedCard.card_type === 'image' && selectedCard.thumbnail_url && (
                <div className="rounded-2xl overflow-hidden border border-[#EAE0CF] bg-[#FAF7F2]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedCard.thumbnail_url}
                    alt={selectedCard.title}
                    className="w-full max-h-[60vh] object-contain mx-auto"
                  />
                </div>
              )}

              {selectedCard.description && (
                <p className="text-sm text-[#4A3D31] leading-relaxed whitespace-pre-line">
                  {selectedCard.description}
                </p>
              )}

              {selectedCard.prompt_text && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#8A6A3F]">프롬프트 원문</span>
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(selectedCard)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#221A14] text-[#FAF7F2] text-xs font-semibold hover:bg-[#3B2E24]"
                    >
                      {copiedId === selectedCard.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> 복사 완료
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> 복사하기
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DAC8] text-xs sm:text-sm text-[#221A14] whitespace-pre-wrap font-mono leading-relaxed">
                    {selectedCard.prompt_text}
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 pt-2">
                {selectedCard.has_file && (
                  <>
                    {(selectedCard.card_type === 'pdf' || selectedCard.card_type === 'image') && (
                      <button
                        type="button"
                        disabled={fileLoadingId === selectedCard.id}
                        onClick={() => handleOpenPrivateFile(selectedCard, 'view')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#221A14] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3A2D23] disabled:opacity-50"
                      >
                        <ExternalLink className="w-4 h-4" /> 새 탭에서 보기
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={fileLoadingId === selectedCard.id}
                      onClick={() => handleOpenPrivateFile(selectedCard, 'download')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#C6A66B] text-[#7A5D31] text-sm font-semibold hover:bg-[#FAF7F2] disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" /> 파일 다운로드
                      {selectedCard.file_size ? ` (${formatFileSize(selectedCard.file_size)})` : ''}
                    </button>
                  </>
                )}

                {selectedCard.external_url && (
                  <a
                    href={selectedCard.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DFD2BE] text-[#4A3D31] text-sm font-semibold hover:bg-[#FAF7F2]"
                  >
                    <ExternalLink className="w-4 h-4" /> 외부 링크 열기
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
