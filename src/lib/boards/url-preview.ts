import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { extractYoutubeId } from './types';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/boards/url-preview must only be used on the server');
}

const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 4000;
const MAX_BODY_BYTES = 512 * 1024; // 512KB

/**
 * IPv4/IPv6 사설·루프백·링크로컬·메타데이터 주소 차단 (SSRF 방어)
 */
export function isBlockedIp(ip: string): boolean {
  const trimmed = ip.trim().toLowerCase();

  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1)
  if (trimmed.startsWith('::ffff:')) {
    const mapped = trimmed.slice(7);
    if (net.isIPv4(mapped)) return isBlockedIpv4(mapped);
    // Hex form like ::ffff:7f00:1
    const parts = mapped.split(':');
    if (parts.length === 2) {
      const hi = parseInt(parts[0], 16);
      const lo = parseInt(parts[1], 16);
      if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
        const ipv4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
        return isBlockedIpv4(ipv4);
      }
    }
    return true;
  }

  if (net.isIPv4(trimmed)) {
    return isBlockedIpv4(trimmed);
  }

  if (net.isIPv6(trimmed)) {
    if (trimmed === '::' || trimmed === '::1') return true;
    // Unique local (fc00::/7), Link-local (fe80::/10), Multicast (ff00::/8)
    const firstHextet = parseInt(trimmed.split(':')[0] || '0', 16);
    if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7
    if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10
    if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8
    return false;
  }

  return true;
}

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
  if (a >= 224) return true; // multicast & reserved
  return false;
}

async function resolveAndPinSafeUrl(rawUrl: string): Promise<{
  parsed: URL;
  pinnedIp: string;
  pinnedFamily: 4 | 6;
}> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('올바른 URL 형식이 아닙니다.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('http 또는 https 주소만 미리보기를 지원합니다.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('인증 정보가 포함된 URL은 허용되지 않습니다.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('내부 네트워크 주소는 허용되지 않습니다.');
  }

  if (net.isIP(host)) {
    if (isBlockedIp(host)) {
      throw new Error('내부 또는 예약된 IP 주소는 허용되지 않습니다.');
    }
    return { parsed, pinnedIp: host, pinnedFamily: net.isIPv6(host) ? 6 : 4 };
  }

  const resolved = await dns.lookup(host, { all: true, verbatim: true });
  if (!resolved || resolved.length === 0) {
    throw new Error('도메인 DNS를 확인할 수 없습니다.');
  }
  for (const entry of resolved) {
    if (isBlockedIp(entry.address)) {
      throw new Error('사설 또는 내부 IP로 연결되는 도메인은 차단되었습니다.');
    }
  }

  // 검증된 첫 번째 IP로 연결을 고정 (DNS Rebinding 방지)
  const preferred = resolved.find((e) => e.family === 4) || resolved[0];
  return {
    parsed,
    pinnedIp: preferred.address,
    pinnedFamily: preferred.family === 6 ? 6 : 4,
  };
}

/**
 * 검증된 단일 IP로 소켓 연결을 고정하여 HTTP(S) 요청을 수행합니다.
 * - DNS 재조회 없이 사전에 검증된 pinnedIp로만 연결(DNS Rebinding 차단)
 * - HTTPS SNI(servername)와 Host 헤더는 원본 도메인 유지
 */
function pinnedRequest(
  parsed: URL,
  pinnedIp: string,
  pinnedFamily: 4 | 6
): Promise<{ status: number; location: string | null; contentType: string; text: string }> {
  return new Promise((resolve, reject) => {
    const isHttps = parsed.protocol === 'https:';
    const transport = isHttps ? https : http;
    const port = parsed.port ? Number(parsed.port) : isHttps ? 443 : 80;

    const req = transport.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port,
        path: `${parsed.pathname}${parsed.search}`,
        method: 'GET',
        timeout: FETCH_TIMEOUT_MS,
        headers: {
          Host: parsed.host,
          'User-Agent': 'JamyungSchoolBoardPreview/1.0 (+https://www.jmschool.kr)',
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.1',
          Connection: 'close',
        },
        ...(isHttps ? { servername: parsed.hostname } : {}),
        lookup: (_hostname, options, callback) => {
          if (typeof options === 'object' && options !== null && 'all' in options && options.all) {
            callback(null, [{ address: pinnedIp, family: pinnedFamily }]);
          } else {
            callback(null, pinnedIp, pinnedFamily);
          }
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        const location = typeof res.headers.location === 'string' ? res.headers.location : null;
        const contentType =
          typeof res.headers['content-type'] === 'string' ? res.headers['content-type'] : '';

        if (status >= 300 && status < 400) {
          res.resume();
          resolve({ status, location, contentType, text: '' });
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;
        res.on('data', (chunk: Buffer) => {
          total += chunk.byteLength;
          chunks.push(chunk);
          if (total >= MAX_BODY_BYTES) {
            res.destroy();
          }
        });
        res.on('end', () => {
          resolve({ status, location, contentType, text: Buffer.concat(chunks).toString('utf8') });
        });
        res.on('close', () => {
          if (total >= MAX_BODY_BYTES) {
            resolve({ status, location, contentType, text: Buffer.concat(chunks).toString('utf8') });
          }
        });
        res.on('error', reject);
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('외부 페이지 응답 시간이 초과되었습니다.'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function safeFetchWithRedirects(startUrl: string): Promise<{ finalUrl: string; text: string; contentType: string }> {
  let currentUrl = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const { parsed, pinnedIp, pinnedFamily } = await resolveAndPinSafeUrl(currentUrl);
    const res = await pinnedRequest(parsed, pinnedIp, pinnedFamily);

    if (res.status >= 300 && res.status < 400) {
      if (!res.location) throw new Error('리디렉션 대상이 비어 있습니다.');
      if (hop === MAX_REDIRECTS) throw new Error('리디렉션 횟수 제한을 초과했습니다.');
      currentUrl = new URL(res.location, parsed).toString();
      continue;
    }

    if (res.status < 200 || res.status >= 300) {
      throw new Error(`외부 페이지 응답 오류 (HTTP ${res.status})`);
    }

    return {
      finalUrl: parsed.toString(),
      text: res.text,
      contentType: res.contentType,
    };
  }

  throw new Error('미리보기를 불러오지 못했습니다.');
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function extractMeta(html: string, attrName: string, attrVal: string): string | null {
  const escaped = attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re1 = new RegExp(
    `<meta[^>]*${attrName}=["']${escaped}["'][^>]*content=["']([^"']+)["'][^>]*>`,
    'i'
  );
  const m1 = html.match(re1);
  if (m1?.[1]) return decodeHtmlEntities(m1[1]);

  const re2 = new RegExp(
    `<meta[^>]*content=["']([^"']+)["'][^>]*${attrName}=["']${escaped}["'][^>]*>`,
    'i'
  );
  const m2 = html.match(re2);
  if (m2?.[1]) return decodeHtmlEntities(m2[1]);

  return null;
}

export interface UrlPreviewResult {
  title: string | null;
  description: string | null;
  thumbnail_url: string | null;
  detected_type: 'youtube' | 'link';
  final_url: string;
}

export async function fetchSafeUrlPreview(rawUrl: string): Promise<UrlPreviewResult> {
  const ytId = extractYoutubeId(rawUrl);
  if (ytId) {
    const thumb = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${ytId}`
      )}&format=json`;
      const { text } = await safeFetchWithRedirects(oembedUrl);
      const parsed = JSON.parse(text) as { title?: string; author_name?: string; thumbnail_url?: string };
      return {
        title: parsed.title || null,
        description: parsed.author_name ? `YouTube · ${parsed.author_name}` : null,
        thumbnail_url: parsed.thumbnail_url || thumb,
        detected_type: 'youtube',
        final_url: rawUrl.trim(),
      };
    } catch {
      return {
        title: null,
        description: null,
        thumbnail_url: thumb,
        detected_type: 'youtube',
        final_url: rawUrl.trim(),
      };
    }
  }

  const { finalUrl, text, contentType } = await safeFetchWithRedirects(rawUrl);
  if (!contentType.toLowerCase().includes('text/html')) {
    return {
      title: null,
      description: null,
      thumbnail_url: null,
      detected_type: 'link',
      final_url: finalUrl,
    };
  }

  const ogTitle = extractMeta(text, 'property', 'og:title') || extractMeta(text, 'name', 'twitter:title');
  const titleTag = text.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
  const title = ogTitle || (titleTag ? decodeHtmlEntities(titleTag) : null);

  const description =
    extractMeta(text, 'property', 'og:description') ||
    extractMeta(text, 'name', 'description') ||
    extractMeta(text, 'name', 'twitter:description');

  let thumb =
    extractMeta(text, 'property', 'og:image') ||
    extractMeta(text, 'name', 'twitter:image');

  if (thumb) {
    try {
      const resolvedThumb = new URL(thumb, finalUrl);
      thumb =
        resolvedThumb.protocol === 'https:' || resolvedThumb.protocol === 'http:'
          ? resolvedThumb.toString()
          : null;
    } catch {
      thumb = null;
    }
  }

  return {
    title: title ? title.slice(0, 180) : null,
    description: description ? description.slice(0, 300) : null,
    thumbnail_url: thumb,
    detected_type: 'link',
    final_url: finalUrl,
  };
}
