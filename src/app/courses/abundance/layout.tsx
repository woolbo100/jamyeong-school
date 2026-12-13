import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildCourseJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  alternates: { canonical: "/courses/abundance" },
  title: "마음을 빛내다 | Abundance - 자명스쿨",
  description: "리더십 & 마인드 코치 & 협회 강사 양성 - 풍요 마인드 · Abundance Code",
};

export default function AbundanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={buildCourseJsonLd({
          name: "마음을 빛내다 | Abundance - 풍요 마인드 · Abundance Code",
          description: "리더십 & 마인드 코치 & 협회 강사 양성 - 풍요 마인드 · Abundance Code",
          path: "/courses/abundance",
          courseMode: "online",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "홈", path: "/" },
          { name: "교육과정", path: "/courses" },
          { name: "마음을 빛내다 (Abundance)", path: "/courses/abundance" },
        ])}
      />
      {children}
    </>
  );
}
