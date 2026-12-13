import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildCourseJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  alternates: { canonical: "/courses/earth" },
  title: "마음을 심다 | Earth - 자명스쿨",
  description: "나를 이해하고, 나의 이야기를 시작하는 첫 단계 - 아.그.작 6주 프로젝트",
};

export default function EarthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={buildCourseJsonLd({
          name: "마음을 심다 | Earth - 아.그.작 6주 프로젝트",
          description: "나를 이해하고, 나의 이야기를 시작하는 첫 단계 - 아.그.작 6주 프로젝트",
          path: "/courses/earth",
          courseMode: "online",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "홈", path: "/" },
          { name: "교육과정", path: "/courses" },
          { name: "마음을 심다 (Earth)", path: "/courses/earth" },
        ])}
      />
      {children}
    </>
  );
}
