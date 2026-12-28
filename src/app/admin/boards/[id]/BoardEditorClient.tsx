'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  Copy,
  Check,
  Wand2,
  Upload,
  Eye,
  EyeOff,
  Save,
  Image as ImageIcon,
} from 'lucide-react';
import {
  BOARD_ACCESS_LABELS,
  BOARD_BG_PRESETS,
  BOARD_CARD_TYPE_LABELS,
  type BoardAccessLevel,
  type BoardCardType,
  type BoardCloneGroup,
  type BoardPurposeType,
  type BoardStatus,
} from '@/lib/boards/types';

interface AdminCard {
  id: string;
  board_id: string;
  column_id: string;
  title: string;
  description: string | null;
  card_type: BoardCardType;
  clone_group: BoardCloneGroup;
  external_url: string | null;
  prompt_text: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path: string | null;
  preview_thumbnail_url: string | null;
  storage_path: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  is_published: boolean;
  sort_order: number;
}

interface AdminColumn {
  id: string;
  board_id: string;
  title: string;
  sort_order: number;
  cards: AdminCard[];
}

interface AdminBoardDetail {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  purpose_type: BoardPurposeType;
  access_level: BoardAccessLevel;
  cohort_id: string | null;
  status: BoardStatus;
  bg_color: string;
  bg_image_path: string | null;
  bg_image_url: string | null;
  columns: AdminColumn[];
}

interface CohortOption {
  id: string;
  title: string;
  cohort_code: string;
}

export default function BoardEditorClient({ boardId }: { boardId: string }) {
  const [board, setBoard] = useState<AdminBoardDetail | null>(null);
  const [cohorts, setCohorts] = useState<CohortOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // 보드 설정 패널
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPurpose, setEditPurpose] = useState<BoardPurposeType>('course');
  const [editAccess, setEditAccess] = useState<BoardAccessLevel>('public');
  const [editCohortId, setEditCohortId] = useState('');
  const [editStatus, setEditStatus] = useState<BoardStatus>('active');
  const [editBgColor, setEditBgColor] = useState('#FAF7F2');
  const [editBgImagePath, setEditBgImagePath] = useState<string | null>(null);
  const [uploadingBg, setUploadingBg] = useState(false);

  // 새 카테고리 입력
  const [newColTitle, setNewColTitle] = useState('');

  // 카드 생성/수정 모달
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [cardColId, setCardColId] = useState('');
  const [cardTitle, setCardTitle] = useState('');
  const [cardDesc, setCardDesc] = useState('');
  const [cardType, setCardType] = useState<BoardCardType>('link');
  const [cardCloneGroup, setCardCloneGroup] = useState<BoardCloneGroup>('common');
  const [cardUrl, setCardUrl] = useState('');
  const [cardPrompt, setCardPrompt] = useState('');
  const [cardThumbUrl, setCardThumbUrl] = useState('');
  const [cardThumbPath, setCardThumbPath] = useState<string | null>(null);
  const [cardStoragePath, setCardStoragePath] = useState<string | null>(null);
  const [cardFileName, setCardFileName] = useState<string | null>(null);
  const [cardFileSize, setCardFileSize] = useState<number | null>(null);
  const [cardMimeType, setCardMimeType] = useState<string | null>(null);
  const [cardPublished, setCardPublished] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [savingCard, setSavingCard] = useState(false);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/boards/${boardId}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '보드 정보를 불러오지 못했습니다.');
        return;
      }
      const b: AdminBoardDetail = data.board;
      setBoard(b);
      setCohorts(data.cohorts || []);
      setEditTitle(b.title);
      setEditSlug(b.slug);
      setEditDesc(b.description || '');
      setEditPurpose(b.purpose_type);
      setEditAccess(b.access_level);
      setEditCohortId(b.cohort_id || '');
      setEditStatus(b.status);
      setEditBgColor(b.bg_color || '#FAF7F2');
      setEditBgImagePath(b.bg_image_path || null);
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/boards/${boardId}`, { cache: 'no-store' })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok || !data.ok) {
          setNotice(data.message || '보드 정보를 불러오지 못했습니다.');
          return;
        }
        const b: AdminBoardDetail = data.board;
        setBoard(b);
        setCohorts(data.cohorts || []);
        setEditTitle(b.title);
        setEditSlug(b.slug);
        setEditDesc(b.description || '');
        setEditPurpose(b.purpose_type);
        setEditAccess(b.access_level);
        setEditCohortId(b.cohort_id || '');
        setEditStatus(b.status);
        setEditBgColor(b.bg_color || '#FAF7F2');
        setEditBgImagePath(b.bg_image_path || null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [boardId]);

  // Signed Direct Upload 공통 헬퍼 (최대 50MB, Vercel 4.5MB 제한 우회)
  const uploadPrivateFile = async (
    file: File,
    kind: 'files' | 'thumb' | 'bg'
  ): Promise<{ storagePath: string; fileName: string; fileSize: number; mimeType: string } | null> => {
    const res = await fetch('/api/admin/boards/upload-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boardId,
        fileName: file.name,
        fileSize: file.size,
        kind,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok || !data.signedUrl) {
      setNotice(data.message || '업로드 URL 발급 실패');
      return null;
    }

    const putRes = await fetch(data.signedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });
    if (!putRes.ok) {
      setNotice('파일 스토리지 업로드에 실패했습니다.');
      return null;
    }

    return {
      storagePath: data.storagePath,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'application/octet-stream',
    };
  };

  const handleSaveBoardSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch(`/api/admin/boards/${boardId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editTitle,
        slug: editSlug,
        description: editDesc || null,
        purpose_type: editPurpose,
        access_level: editAccess,
        cohort_id: editAccess === 'cohort' ? editCohortId : editCohortId || null,
        status: editStatus,
        bg_color: editBgColor,
        bg_image_path: editBgImagePath,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setNotice(data.message || '보드 설정 저장 실패');
      return;
    }
    setNotice('보드 설정이 저장되었습니다.');
    setSettingsOpen(false);
    await loadBoard();
  };

  const handleBgImageUpload = async (file: File) => {
    setUploadingBg(true);
    setNotice(null);
    try {
      const uploaded = await uploadPrivateFile(file, 'bg');
      if (uploaded) {
        setEditBgImagePath(uploaded.storagePath);
        setNotice('배경 이미지가 업로드되었습니다. 설정 저장을 눌러 반영해 주세요.');
      }
    } finally {
      setUploadingBg(false);
    }
  };

  const handleAddColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    const res = await fetch(`/api/admin/boards/${boardId}/columns`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newColTitle.trim() }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setNotice(data.message || '카테고리 추가 실패');
      return;
    }
    setNewColTitle('');
    await loadBoard();
  };

  const handleRenameColumn = async (col: AdminColumn) => {
    const nextTitle = prompt('새 카테고리 이름을 입력해 주세요:', col.title);
    if (!nextTitle || nextTitle.trim() === col.title) return;
    const res = await fetch(`/api/admin/boards/${boardId}/columns`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columnId: col.id, title: nextTitle.trim() }),
    });
    if (res.ok) await loadBoard();
  };

  const handleMoveColumn = async (index: number, dir: -1 | 1) => {
    if (!board) return;
    const target = index + dir;
    if (target < 0 || target >= board.columns.length) return;
    const ordered = [...board.columns];
    const [moved] = ordered.splice(index, 1);
    ordered.splice(target, 0, moved);
    await fetch(`/api/admin/boards/${boardId}/columns`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: ordered.map((c) => c.id) }),
    });
    await loadBoard();
  };

  const handleDeleteColumn = async (col: AdminColumn) => {
    if (!confirm(`"${col.title}" 카테고리와 포함된 카드 ${col.cards.length}개를 삭제할까요?`)) return;
    await fetch(`/api/admin/boards/${boardId}/columns?columnId=${col.id}`, { method: 'DELETE' });
    await loadBoard();
  };

  const openQuickAddCard = (columnId: string) => {
    setEditingCardId(null);
    setCardColId(columnId);
    setCardTitle('');
    setCardDesc('');
    setCardType('link');
    setCardCloneGroup('common');
    setCardUrl('');
    setCardPrompt('');
    setCardThumbUrl('');
    setCardThumbPath(null);
    setCardStoragePath(null);
    setCardFileName(null);
    setCardFileSize(null);
    setCardMimeType(null);
    setCardPublished(true);
    setCardModalOpen(true);
  };

  const openEditCard = (card: AdminCard) => {
    setEditingCardId(card.id);
    setCardColId(card.column_id);
    setCardTitle(card.title);
    setCardDesc(card.description || '');
    setCardType(card.card_type);
    setCardCloneGroup(card.clone_group);
    setCardUrl(card.external_url || '');
    setCardPrompt(card.prompt_text || '');
    setCardThumbUrl(card.thumbnail_url || '');
    setCardThumbPath(card.thumbnail_storage_path || null);
    setCardStoragePath(card.storage_path || null);
    setCardFileName(card.file_name || null);
    setCardFileSize(card.file_size || null);
    setCardMimeType(card.mime_type || null);
    setCardPublished(card.is_published);
    setCardModalOpen(true);
  };

  const handleAutoPreview = async () => {
    if (!cardUrl.trim()) return;
    setPreviewLoading(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/boards/preview-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: cardUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '자동 미리보기에 실패했습니다. 제목과 썸네일을 직접 입력해 주세요.');
        return;
      }
      if (data.preview.title && !cardTitle.trim()) setCardTitle(data.preview.title);
      if (data.preview.description && !cardDesc.trim()) setCardDesc(data.preview.description);
      if (data.preview.thumbnail_url) setCardThumbUrl(data.preview.thumbnail_url);
      if (data.preview.detected_type === 'youtube') setCardType('youtube');
      setNotice('URL 미리보기 정보를 불러왔습니다.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCardFileChange = async (file: File) => {
    setUploadingFile(true);
    setNotice(null);
    try {
      const uploaded = await uploadPrivateFile(file, 'files');
      if (uploaded) {
        setCardStoragePath(uploaded.storagePath);
        setCardFileName(uploaded.fileName);
        setCardFileSize(uploaded.fileSize);
        setCardMimeType(uploaded.mimeType);
        if (!cardTitle.trim()) {
          setCardTitle(uploaded.fileName.replace(/\.[^.]+$/, ''));
        }
        const ext = uploaded.fileName.split('.').pop()?.toLowerCase() || '';
        if (ext === 'pdf') setCardType('pdf');
        else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) setCardType('image');
        else setCardType('file');
      }
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCard(true);
    setNotice(null);
    try {
      const payload = {
        cardId: editingCardId || undefined,
        column_id: cardColId,
        title: cardTitle.trim(),
        description: cardDesc.trim() || null,
        card_type: cardType,
        clone_group: cardCloneGroup,
        external_url: cardUrl.trim() || null,
        prompt_text: cardPrompt || null,
        thumbnail_url: cardThumbUrl.trim() || null,
        thumbnail_storage_path: cardThumbPath,
        storage_path: cardStoragePath,
        file_name: cardFileName,
        file_size: cardFileSize,
        mime_type: cardMimeType,
        is_published: cardPublished,
      };
      const res = await fetch(`/api/admin/boards/${boardId}/cards`, {
        method: editingCardId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.message || '자료 카드 저장 실패');
        return;
      }
      setCardModalOpen(false);
      await loadBoard();
    } finally {
      setSavingCard(false);
    }
  };

  const handleMoveCard = async (col: AdminColumn, idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= col.cards.length) return;
    const ordered = [...col.cards];
    const [moved] = ordered.splice(idx, 1);
    ordered.splice(target, 0, moved);
    await fetch(`/api/admin/boards/${boardId}/cards`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columnId: col.id, orderedIds: ordered.map((c) => c.id) }),
    });
    await loadBoard();
  };

  const handleToggleCardPublished = async (card: AdminCard) => {
    await fetch(`/api/admin/boards/${boardId}/cards`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId: card.id, is_published: !card.is_published }),
    });
    await loadBoard();
  };

  const handleDeleteCard = async (card: AdminCard) => {
    if (!confirm(`"${card.title}" 카드를 삭제할까요?`)) return;
    await fetch(`/api/admin/boards/${boardId}/cards?cardId=${card.id}`, { method: 'DELETE' });
    await loadBoard();
  };

  const handleCopyShareUrl = async () => {
    if (!board) return;
    const url = `${window.location.origin}/boards/${board.slug}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (loading || !board) {
    return (
      <div className="py-12 text-center text-sm text-zinc-400">
        {loading ? '보드 편집기를 불러오는 중...' : '보드를 찾을 수 없습니다.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 상단 툴바 */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link href="/admin/boards" className="hover:text-[#C6A66B] inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> 보드 목록
            </Link>
            <span>/</span>
            <span className="font-mono text-zinc-300">/boards/{board.slug}</span>
          </div>
          <h1 className="text-xl font-extrabold text-white">{board.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700 cursor-pointer"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            공유 URL 복사
          </button>
          <Link
            href={`/boards/${board.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700"
          >
            <ExternalLink className="w-3.5 h-3.5" /> 수강생 화면 보기
          </Link>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-xs font-bold hover:bg-[#D6B87E] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> {settingsOpen ? '설정 닫기' : '보드·배경 설정'}
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-[#C6A66B]/15 border border-[#C6A66B]/40 text-xs text-[#FAF7F2]">
          {notice}
        </div>
      )}

      {/* 보드 기본 설정 + 배경색/배경이미지 패널 */}
      {settingsOpen && (
        <form
          onSubmit={handleSaveBoardSettings}
          className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">보드 제목</label>
              <input
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">고유 주소 (slug)</label>
              <input
                required
                value={editSlug}
                onChange={(e) => setEditSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">접근 권한</label>
              <select
                value={editAccess}
                onChange={(e) => setEditAccess(e.target.value as BoardAccessLevel)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              >
                {Object.entries(BOARD_ACCESS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">운영 상태</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as BoardStatus)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              >
                <option value="active">운영중</option>
                <option value="archived">보관됨 (수강생 접근 차단)</option>
              </select>
            </div>
            {editAccess === 'cohort' && (
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs text-zinc-300 font-semibold">연결 기수 *</label>
                <select
                  required
                  value={editCohortId}
                  onChange={(e) => setEditCohortId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  <option value="">기수를 선택해 주세요</option>
                  {cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.cohort_code})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs text-zinc-300 font-semibold">보드 설명</label>
            <textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-zinc-800">
            <div className="space-y-2">
              <label className="text-xs text-zinc-300 font-semibold">배경색</label>
              <div className="flex flex-wrap items-center gap-2">
                {BOARD_BG_PRESETS.map((p) => (
                  <button
                    key={p.color}
                    type="button"
                    onClick={() => setEditBgColor(p.color)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                      editBgColor === p.color ? 'border-[#C6A66B] scale-110' : 'border-zinc-600'
                    }`}
                    style={{ backgroundColor: p.color }}
                    title={p.label}
                  />
                ))}
                <input
                  type="color"
                  value={editBgColor}
                  onChange={(e) => setEditBgColor(e.target.value)}
                  className="w-8 h-7 rounded bg-transparent cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-zinc-300 font-semibold">선택적 배경 이미지 (최대 10MB)</label>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700 cursor-pointer">
                  <ImageIcon className="w-3.5 h-3.5" />
                  {uploadingBg ? '업로드 중...' : '배경 이미지 선택'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleBgImageUpload(f);
                    }}
                  />
                </label>
                {editBgImagePath && (
                  <button
                    type="button"
                    onClick={() => setEditBgImagePath(null)}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 text-xs hover:bg-rose-500/25 cursor-pointer"
                  >
                    이미지 제거
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] cursor-pointer"
            >
              보드 설정 저장
            </button>
          </div>
        </form>
      )}

      {/* 새 카테고리 추가 폼 */}
      <form onSubmit={handleAddColumn} className="flex items-center gap-2 max-w-md">
        <input
          value={newColTitle}
          onChange={(e) => setNewColTitle(e.target.value)}
          placeholder="새 카테고리 이름 (예: 2주차 실습 자료)"
          className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-sm text-white"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-800 text-sm text-white font-semibold hover:bg-zinc-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 카테고리 추가
        </button>
      </form>

      {/* 패들렛형 가로 컬럼 편집 보드 */}
      <div className="flex items-start gap-4 overflow-x-auto pb-6">
        {board.columns.map((col, colIdx) => (
          <section
            key={col.id}
            className="w-[330px] shrink-0 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3.5 flex flex-col gap-3"
          >
            {/* 카테고리 헤더 */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-800">
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-white truncate">{col.title}</h2>
                <span className="text-[11px] text-zinc-500">{col.cards.length}개 자료</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={colIdx === 0}
                  onClick={() => handleMoveColumn(colIdx, -1)}
                  className="p-1 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-25 cursor-pointer"
                  title="왼쪽으로 이동"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={colIdx === board.columns.length - 1}
                  onClick={() => handleMoveColumn(colIdx, 1)}
                  className="p-1 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-25 cursor-pointer"
                  title="오른쪽으로 이동"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRenameColumn(col)}
                  className="p-1 rounded hover:bg-zinc-800 text-zinc-400 cursor-pointer"
                  title="이름 수정"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteColumn(col)}
                  className="p-1 rounded hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                  title="카테고리 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 카드 목록 */}
            <div className="space-y-2.5">
              {col.cards.map((card, cardIdx) => (
                <div
                  key={card.id}
                  className={`p-3 rounded-xl bg-zinc-950 border space-y-2 ${
                    card.is_published ? 'border-zinc-800' : 'border-zinc-700/60 opacity-65'
                  }`}
                >
                  {card.preview_thumbnail_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={card.preview_thumbnail_url}
                      alt={card.title}
                      className="w-full aspect-[16/9] object-cover rounded-lg"
                    />
                  )}
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-[#E5D3B3] font-semibold">
                      {BOARD_CARD_TYPE_LABELS[card.card_type]}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        card.clone_group === 'recording'
                          ? 'bg-rose-500/15 text-rose-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {card.clone_group === 'recording' ? '강의 녹화본' : '공통 자료'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white leading-snug">{card.title}</p>
                  {card.file_name && (
                    <p className="text-[11px] text-zinc-400 truncate">📎 {card.file_name}</p>
                  )}

                  <div className="pt-1.5 border-t border-zinc-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={cardIdx === 0}
                        onClick={() => handleMoveCard(col, cardIdx, -1)}
                        className="p-1 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-25 cursor-pointer"
                        title="위로 이동"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={cardIdx === col.cards.length - 1}
                        onClick={() => handleMoveCard(col, cardIdx, 1)}
                        className="p-1 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-25 cursor-pointer"
                        title="아래로 이동"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCardPublished(card)}
                        className="p-1 rounded hover:bg-zinc-800 text-zinc-400 cursor-pointer"
                        title={card.is_published ? '비공개로 전환' : '공개로 전환'}
                      >
                        {card.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-400" />}
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCard(card)}
                        className="px-2 py-1 rounded bg-zinc-800 text-[11px] text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCard(card)}
                        className="p-1 rounded hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                        title="삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 각 카테고리 하단 빠른 자료 추가 버튼 */}
            <button
              type="button"
              onClick={() => openQuickAddCard(col.id)}
              className="w-full py-2.5 rounded-xl border border-dashed border-[#C6A66B]/45 text-xs font-bold text-[#E5D3B3] hover:bg-[#C6A66B]/15 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> 이 카테고리에 자료 추가
            </button>
          </section>
        ))}
      </div>

      {/* 카드 등록/수정 모달 */}
      {cardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCard}
            className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-lg font-bold text-white">
              {editingCardId ? '자료 카드 수정' : '새 자료 카드 등록'}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">카테고리</label>
                <select
                  value={cardColId}
                  onChange={(e) => setCardColId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  {board.columns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">자료 유형</label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value as BoardCardType)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  {Object.entries(BOARD_CARD_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* URL 입력 + 자동 미리보기 */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">
                외부 링크 / 유튜브 URL (선택)
              </label>
              <div className="flex gap-2">
                <input
                  value={cardUrl}
                  onChange={(e) => setCardUrl(e.target.value)}
                  placeholder="https://youtu.be/... 또는 참고 페이지 주소"
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                />
                <button
                  type="button"
                  disabled={previewLoading || !cardUrl.trim()}
                  onClick={handleAutoPreview}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-800 text-xs text-[#E5D3B3] font-semibold hover:bg-zinc-700 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  {previewLoading ? '조회 중...' : '자동 미리보기'}
                </button>
              </div>
              <p className="text-[11px] text-zinc-500">
                ※ 외부 링크의 접근 권한은 해당 외부 서비스(유튜브·노션·구글 드라이브 등)의 공유 설정에 따릅니다.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">자료 제목 *</label>
              <input
                required
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                placeholder="수강생에게 보여줄 자료 제목"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">설명 (선택)</label>
              <textarea
                rows={2}
                value={cardDesc}
                onChange={(e) => setCardDesc(e.target.value)}
                placeholder="자료 활용 방법이나 간단한 안내"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            {cardType === 'prompt' && (
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">프롬프트 본문 (원클릭 복사 지원)</label>
                <textarea
                  rows={5}
                  value={cardPrompt}
                  onChange={(e) => setCardPrompt(e.target.value)}
                  placeholder="수강생이 바로 복사해 사용할 프롬프트 내용을 입력하세요."
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-mono text-white"
                />
              </div>
            )}

            {/* 비공개 파일 직접 업로드 (Signed Upload) */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-300 font-semibold">
                파일 업로드 (PDF, 이미지, Office, ZIP · 최대 50MB 비공개 저장)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 text-xs text-zinc-200 hover:bg-zinc-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingFile ? '업로드 중...' : '파일 선택'}
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx,.xlsx,.zip"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleCardFileChange(f);
                    }}
                  />
                </label>
                {cardFileName && (
                  <span className="text-xs text-emerald-300 truncate max-w-[260px]">
                    ✓ {cardFileName}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-300 font-semibold">썸네일 이미지 URL (수동 입력 가능)</label>
              <input
                value={cardThumbUrl}
                onChange={(e) => setCardThumbUrl(e.target.value)}
                placeholder="https://... (자동 미리보기 실패 시 직접 입력 가능)"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">기수 복제 구분</label>
                <select
                  value={cardCloneGroup}
                  onChange={(e) => setCardCloneGroup(e.target.value as BoardCloneGroup)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                >
                  <option value="common">공통 자료 (기수 복제 시 포함)</option>
                  <option value="recording">강의 녹화본 (기수 복제 시 기본 제외)</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardPublished}
                    onChange={(e) => setCardPublished(e.target.checked)}
                    className="accent-[#C6A66B]"
                  />
                  수강생에게 공개
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-sm text-zinc-300 hover:bg-zinc-700 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={savingCard || uploadingFile}
                className="px-4 py-2 rounded-lg bg-[#C6A66B] text-[#0B0B10] text-sm font-bold hover:bg-[#D6B87E] disabled:opacity-50 cursor-pointer"
              >
                {savingCard ? '저장 중...' : '카드 저장'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
