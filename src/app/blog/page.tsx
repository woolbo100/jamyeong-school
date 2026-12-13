import type { Metadata } from "next";
import { getAllCategories, getAllPosts } from "@/lib/blog";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import BlogListClient from "./BlogListClient";

export const metadata: Metadata = {
  title: "자명노트 | 자명스쿨",
  description:
    "AI 창작, 감성 콘텐츠, 마음의 구조와 성장 인사이트를 기록하는 자명스쿨 공식 블로그 자명노트입니다.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "자명노트 | 자명스쿨",
    description:
      "AI 창작, 감성 콘텐츠, 마음의 구조와 성장 인사이트를 기록하는 자명스쿨 공식 블로그 자명노트입니다.",
    url: `${SITE_URL}/blog`,
    siteName: SITE_NAME,
    type: "website",
    locale: "ko_KR",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "자명노트 | 자명스쿨" }],
  },
};

export default function BlogPage() {
  const posts = getAllPosts();
  const categories = getAllCategories();

  return <BlogListClient initialPosts={posts} categories={categories} />;
}
