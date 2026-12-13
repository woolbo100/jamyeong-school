import { getIndexablePosts } from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = getIndexablePosts();
  const nowRfc = new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const link = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
      const pubDate =
        post.updatedAt || post.date
          ? new Date(post.updatedAt || post.date).toUTCString()
          : nowRfc;
      const description =
        post.excerpt?.trim() ||
        "AI로 마음을 이해하고 콘텐츠로 표현하는 자명스쿨 자명노트입니다.";

      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <description>${escapeXml(description)}</description>`,
        `      <category>${escapeXml(post.category || "자명노트")}</category>`,
        `      <pubDate>${pubDate}</pubDate>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`${SITE_NAME} 자명노트`)}</title>`,
    `    <link>${SITE_URL}/blog</link>`,
    `    <description>${escapeXml("AI로 마음을 이해하고 콘텐츠로 표현하며 삶의 성장과 새로운 가치로 연결하는 자명스쿨 자명노트 공식 피드입니다.")}</description>`,
    "    <language>ko</language>",
    `    <lastBuildDate>${nowRfc}</lastBuildDate>`,
    `    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
  ]
    .filter(Boolean)
    .join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}
