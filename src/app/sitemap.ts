import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getIndexablePosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

const staticPublicRoutes: ReadonlyArray<{
  path: string;
  changeFrequency: NonNullable<
    MetadataRoute.Sitemap[number]["changeFrequency"]
  >;
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.9 },
  { path: "/kdmca", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses", changeFrequency: "weekly", priority: 0.9 },
  { path: "/courses/fire", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/water", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/earth", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/air", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/abundance", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/ai-branding-master", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/ai-emotional-art", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/canva-content-master", changeFrequency: "monthly", priority: 0.8 },
  { path: "/courses/emotional-publishing", changeFrequency: "monthly", priority: 0.8 },
  { path: "/oneday", changeFrequency: "weekly", priority: 0.9 },
  { path: "/lectures", changeFrequency: "weekly", priority: 0.8 },
  { path: "/aidrama", changeFrequency: "monthly", priority: 0.8 },
  { path: "/blog-website", changeFrequency: "monthly", priority: 0.8 },
  { path: "/brand-page", changeFrequency: "monthly", priority: 0.8 },
  { path: "/digital-art-exhibition", changeFrequency: "monthly", priority: 0.7 },
  { path: "/ebook-funnel", changeFrequency: "monthly", priority: 0.8 },
  { path: "/ebooks", changeFrequency: "monthly", priority: 0.8 },
  { path: "/healing-playlist", changeFrequency: "monthly", priority: 0.7 },
  { path: "/miniapp", changeFrequency: "monthly", priority: 0.8 },
  { path: "/motion-graphics", changeFrequency: "monthly", priority: 0.8 },
  { path: "/oracle-goods", changeFrequency: "monthly", priority: 0.7 },
  { path: "/paperbook", changeFrequency: "monthly", priority: 0.8 },
  { path: "/picturebook", changeFrequency: "monthly", priority: 0.8 },
  { path: "/saju", changeFrequency: "monthly", priority: 0.8 },
  { path: "/sales-page", changeFrequency: "monthly", priority: 0.8 },
  { path: "/shop", changeFrequency: "weekly", priority: 0.7 },
  { path: "/tarot", changeFrequency: "monthly", priority: 0.8 },
  { path: "/vision-board-mindmovie", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.9 },
  { path: "/resources", changeFrequency: "weekly", priority: 0.8 },
  { path: "/reviews", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/apply", changeFrequency: "monthly", priority: 0.7 },
];

async function getPublishedResourceRoutes(): Promise<MetadataRoute.Sitemap> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return [];

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase
      .from("jamyung_resources")
      .select("slug, updated_at, created_at")
      .eq("status", "published");

    if (error || !data) return [];

    return data
      .filter((item) => Boolean(item.slug))
      .map((item) => ({
        url: new URL(`/resources/${encodeURIComponent(String(item.slug))}`, SITE_URL).toString(),
        lastModified: new Date(item.updated_at || item.created_at || Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  const pushUnique = (item: MetadataRoute.Sitemap[number]) => {
    if (seen.has(item.url)) return;
    seen.add(item.url);
    entries.push(item);
  };

  for (const route of staticPublicRoutes) {
    pushUnique({
      url: new URL(route.path, SITE_URL).toString(),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const post of getIndexablePosts()) {
    const modDate = post.updatedAt || post.date;
    pushUnique({
      url: new URL(`/blog/${encodeURIComponent(post.slug)}`, SITE_URL).toString(),
      ...(modDate ? { lastModified: new Date(modDate) } : {}),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  const resourceRoutes = await getPublishedResourceRoutes();
  for (const resource of resourceRoutes) {
    pushUnique(resource);
  }

  return entries;
}
