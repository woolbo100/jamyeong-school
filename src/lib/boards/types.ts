export type BoardPurposeType = 'course' | 'free_class' | 'oneday' | 'project' | 'general';
export type BoardAccessLevel = 'public' | 'member' | 'cohort' | 'private';
export type BoardStatus = 'active' | 'archived';
export type BoardCardType = 'link' | 'youtube' | 'pdf' | 'image' | 'prompt' | 'file';
export type BoardCloneGroup = 'common' | 'recording';

export const BOARD_PURPOSE_LABELS: Record<BoardPurposeType, string> = {
  course: '정규 과정',
  free_class: '무료 특강',
  oneday: '원데이 클래스',
  project: '프로젝트',
  general: '자료 공유',
};

export const BOARD_ACCESS_LABELS: Record<BoardAccessLevel, string> = {
  public: '링크 공개 (누구나)',
  member: '회원 전용 (로그인)',
  cohort: '기수 전용 (수강·보충권)',
  private: '비공개 (관리자 전용)',
};

export const BOARD_CARD_TYPE_LABELS: Record<BoardCardType, string> = {
  link: '외부 링크',
  youtube: '유튜브 영상',
  pdf: 'PDF 문서',
  image: '이미지',
  prompt: '프롬프트',
  file: '첨부파일',
};

export const BOARD_BG_PRESETS: Array<{ label: string; color: string }> = [
  { label: '자명 크림베이지 (기본)', color: '#FAF7F2' },
  { label: '웜 아이보리', color: '#F5EFE6' },
  { label: '소프트 샌드', color: '#EFE8DC' },
  { label: '라이트 린넨', color: '#F7F5F0' },
  { label: '딥 에스프레소', color: '#1A1614' },
  { label: '자명 다크 차콜', color: '#0F0E12' },
];

export interface BoardCardItem {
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
  thumbnail_storage_path?: string | null;
  storage_path?: string | null;
  has_file: boolean;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface BoardColumnItem {
  id: string;
  board_id: string;
  title: string;
  sort_order: number;
  cards: BoardCardItem[];
}

export interface BoardDetailPayload {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  purpose_type: BoardPurposeType;
  access_level: BoardAccessLevel;
  cohort_id: string | null;
  cohort_title: string | null;
  status: BoardStatus;
  bg_color: string;
  bg_image_url: string | null;
  bg_image_path?: string | null;
  columns: BoardColumnItem[];
}

export const BOARD_STORAGE_BUCKET = 'jamyung-resources';
export const BOARD_ALLOWED_EXTENSIONS = [
  'pdf',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'docx',
  'pptx',
  'xlsx',
  'zip',
];
export const BOARD_MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB (Signed Direct Upload)

export function extractYoutubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (u.pathname === '/watch') {
        const id = u.searchParams.get('v');
        return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
      }
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([A-Za-z0-9_-]{6,20})/);
      if (m) return m[2];
    }
  } catch {
    return null;
  }
  return null;
}

export function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}
