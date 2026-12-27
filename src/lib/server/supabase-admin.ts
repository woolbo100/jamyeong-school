import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/supabase-admin must only be used on the server');
}

function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || url.includes('placeholder')) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not configured');
  }
  return url;
}

function getSupabaseAnonKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key || key.includes('placeholder')) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured');
  }
  return key;
}

function getSupabaseAdminKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured');
  }
  return key;
}

/**
 * RLS를 우회하는 서버 전용 Supabase 관리자 클라이언트.
 * 절대 클라이언트 컴포넌트나 브라우저로 전달하지 않습니다.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  return createClient(getSupabaseUrl(), getSupabaseAdminKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
  });
}

/**
 * 현재 요청의 Bearer 토큰 또는 Next.js 16 비동기 쿠키(@supabase/ssr) 기반으로
 * 인증된 사용자 정보를 안전하게 조회합니다.
 */
export async function getAuthenticatedServerUser(request?: Request): Promise<{
  id: string;
  email?: string;
} | null> {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  const authHeader = request?.headers.get('authorization') || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const tokenClient = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await tokenClient.auth.getUser(token);
      if (!error && data.user) {
        return { id: data.user.id, email: data.user.email };
      }
    }
  }

  const cookieStore = await cookies();
  const ssrClient = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll() {
        // 읽기 전용 컨텍스트(Route Handler 등)에서는 무시
      },
    },
  });

  const { data, error } = await ssrClient.auth.getUser();
  if (error || !data.user) {
    return null;
  }

  return { id: data.user.id, email: data.user.email };
}
