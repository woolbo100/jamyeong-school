import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import {
  BOARD_ALLOWED_EXTENSIONS,
  BOARD_MAX_FILE_SIZE_BYTES,
  BOARD_STORAGE_BUCKET,
} from '@/lib/boards/types';
import { PRIVATE_NO_STORE_HEADERS, requireAdminUser } from '@/lib/boards/server';

/**
 * 관리자 전용 비공개 스토리지 서명 업로드 URL 발급 API
 * - Vercel Serverless 요청 본문 크기 제한(4.5MB)을 우회하여 최대 50MB까지 안전하게 직접 업로드
 * - 저장 경로는 반드시 jamyung-resources 버킷의 boards/<boardId>/<kind>/ 하위로 고정
 */
export async function POST(request: Request) {
  const guard = await requireAdminUser(request);
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const boardId = String(body.boardId || '').trim();
    const fileName = String(body.fileName || '').trim();
    const fileSize = Number(body.fileSize || 0);
    const kind = body.kind === 'bg' ? 'bg' : body.kind === 'thumb' ? 'thumb' : 'files';

    if (!boardId || !/^[0-9a-f-]{36}$/i.test(boardId)) {
      return NextResponse.json(
        { ok: false, message: '올바른 보드 ID가 필요합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (!fileName) {
      return NextResponse.json(
        { ok: false, message: '파일명이 필요합니다.' },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const allowedExts =
      kind === 'bg' || kind === 'thumb'
        ? ['png', 'jpg', 'jpeg', 'webp']
        : BOARD_ALLOWED_EXTENSIONS;

    if (!allowedExts.includes(ext)) {
      return NextResponse.json(
        { ok: false, message: `허용되지 않는 파일 형식입니다. (${allowedExts.join(', ')})` },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const maxBytes = kind === 'bg' || kind === 'thumb' ? 10 * 1024 * 1024 : BOARD_MAX_FILE_SIZE_BYTES;
    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > maxBytes) {
      return NextResponse.json(
        {
          ok: false,
          message: `파일 크기는 최대 ${Math.round(maxBytes / (1024 * 1024))}MB 이하만 업로드할 수 있습니다.`,
        },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const uniqueName = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const storagePath = `boards/${boardId}/${kind}/${uniqueName}`;

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.storage
      .from(BOARD_STORAGE_BUCKET)
      .createSignedUploadUrl(storagePath);

    if (error || !data?.signedUrl) {
      throw new Error(error?.message || '업로드 URL 발급 실패');
    }

    return NextResponse.json(
      {
        ok: true,
        bucket: BOARD_STORAGE_BUCKET,
        storagePath,
        signedUrl: data.signedUrl,
        token: data.token,
      },
      { headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '업로드 URL 발급 오류' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
