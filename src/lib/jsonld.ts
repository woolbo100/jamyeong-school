import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { BlogPostMeta } from "@/lib/blog";

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${SITE_URL}${DEFAULT_OG_IMAGE}`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export function buildBrandGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": ORG_ID,
        name: SITE_NAME,
        url: SITE_URL,
        description:
          "AI로 마음을 이해하고 콘텐츠로 표현하며 삶의 성장과 새로운 가치로 연결하는 혁신 교육 플랫폼입니다.",
        logo: {
          "@type": "ImageObject",
          url: toAbsoluteUrl(DEFAULT_OG_IMAGE),
        },
        email: "buzasun@naver.com",
        sameAs: ["https://pf.kakao.com/_IxguMn"],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: "ko-KR",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildCourseJsonLd(params: {
  name: string;
  description: string;
  path: string;
  courseMode?: string;
}) {
  const url = toAbsoluteUrl(params.path);
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${url}#course`,
    name: params.name,
    description: params.description,
    url,
    inLanguage: "ko-KR",
    provider: { "@id": ORG_ID },
    ...(params.courseMode
      ? {
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: params.courseMode,
          },
        }
      : {}),
  };
}

export function buildBlogPostingJsonLd(post: BlogPostMeta) {
  const url = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description:
      post.excerpt?.trim() ||
      "AI로 마음을 이해하고 콘텐츠로 표현하는 자명스쿨 공식 아티클입니다.",
    image: [toAbsoluteUrl(post.coverImage || DEFAULT_OG_IMAGE)],
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    inLanguage: "ko-KR",
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags } : {}),
    ...(post.date ? { datePublished: post.date } : {}),
    ...(post.updatedAt || post.date
      ? { dateModified: post.updatedAt || post.date }
      : {}),
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}

export function buildResourceCreativeWorkJsonLd(params: {
  title: string;
  description: string;
  slug: string;
  category?: string;
  createdAt?: string;
}) {
  const url = `${SITE_URL}/resources/${encodeURIComponent(params.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#resource`,
    name: params.title,
    description: params.description,
    url,
    inLanguage: "ko-KR",
    ...(params.category ? { about: params.category } : {}),
    ...(params.createdAt ? { datePublished: params.createdAt } : {}),
    publisher: { "@id": ORG_ID },
  };
}
