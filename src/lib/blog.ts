import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import { blogCategories } from "@/constants/blog";

const postsDirectory = path.join(process.cwd(), "content/blog");

export type BlogPostMeta = {
  slug: string;
  title: string;
  date: string;
  updatedAt?: string;
  status: string;
  seoIndexable: boolean;
  category: string;
  excerpt: string;
  coverImage?: string;
  tags?: string[];
  featured?: boolean;
};

export type BlogPost = BlogPostMeta & {
  contentHtml: string;
};

function getMarkdownFiles(): string[] {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs.readdirSync(postsDirectory).filter((file) => file.endsWith(".md"));
}

export function getCategoryByTitle(title: string): string {
  if (title.includes("반복") || title.includes("패턴") || title.includes("이유")) {
    return "mind-structure";
  }
  if (title.includes("표현") || title.includes("그림") || title.includes("스토리")) {
    return "mind-expression";
  }
  if (title.includes("콘텐츠") || title.includes("강의") || title.includes("글쓰기")) {
    return "knowledge-content";
  }
  if (title.includes("수익") || title.includes("돈") || title.includes("자동화")) {
    return "monetization-system";
  }
  if (title.includes("풍요") || title.includes("에너지") || title.includes("성장")) {
    return "abundance-expansion";
  }
  return "mind-structure";
}

function normalizeCategory(category: string, title: string): string {
  const validSlugs = blogCategories.map((c) => c.slug);
  if (validSlugs.includes(category)) {
    return category;
  }
  return getCategoryByTitle(title);
}

function normalizeTags(raw: unknown): string[] {
  const list = Array.isArray(raw)
    ? raw.map((item) => String(item ?? ""))
    : typeof raw === "string"
      ? raw.replace(/^\[|\]$/g, "").split(",")
      : [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const tag = item.trim().replace(/^['"]|['"]$/g, "").trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
    if (result.length >= 10) break;
  }
  return result;
}

export function getAllPosts(): BlogPostMeta[] {
  const fileNames = getMarkdownFiles();

  const posts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.md$/, "");
    const fullPath = path.join(postsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data } = matter(fileContents);

    const status = String(data.status ?? "published").toLowerCase();
    const seoIndexable =
      data.seoIndexable === false ||
      String(data.seoIndexable ?? "").toLowerCase() === "false" ||
      data.noindex === true ||
      String(data.noindex ?? "").toLowerCase() === "true"
        ? false
        : true;

    return {
      slug,
      title: data.title ?? "",
      date: data.date ?? "",
      updatedAt: data.updatedAt ?? undefined,
      status,
      seoIndexable,
      category: normalizeCategory(data.category ?? "", data.title ?? ""),
      excerpt: data.excerpt ?? "",
      coverImage: data.coverImage ?? "",
      tags: normalizeTags(data.tags),
      featured: data.featured ?? false,
    };
  });

  return posts
    .filter((post) => post.status !== "draft")
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getIndexablePosts(): BlogPostMeta[] {
  return getAllPosts().filter((post) => post.seoIndexable !== false);
}

export async function getPostBySlug(slug: string): Promise<BlogPost> {
  const fullPath = path.join(postsDirectory, `${slug}.md`);
  const fileContents = fs.readFileSync(fullPath, "utf8");

  const { data, content } = matter(fileContents);

  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();

  const status = String(data.status ?? "published").toLowerCase();
  const seoIndexable =
    data.seoIndexable === false ||
    String(data.seoIndexable ?? "").toLowerCase() === "false" ||
    data.noindex === true ||
    String(data.noindex ?? "").toLowerCase() === "true"
      ? false
      : true;

  return {
    slug,
    title: data.title ?? "",
    date: data.date ?? "",
    updatedAt: data.updatedAt ?? undefined,
    status,
    seoIndexable,
    category: normalizeCategory(data.category ?? "", data.title ?? ""),
    excerpt: data.excerpt ?? "",
    coverImage: data.coverImage ?? "",
    tags: normalizeTags(data.tags),
    featured: data.featured ?? false,
    contentHtml,
  };
}

export function getAllSlugs(): string[] {
  return getMarkdownFiles().map((fileName) => fileName.replace(/\.md$/, ""));
}

export function getAllCategories(): string[] {
  return ["전체", ...blogCategories.map((c) => c.slug)];
}

export function getPostsByCategory(category: string): BlogPostMeta[] {
  const posts = getAllPosts();
  if (!category || category === "전체") return posts;
  return posts.filter((post) => post.category === category);
}
