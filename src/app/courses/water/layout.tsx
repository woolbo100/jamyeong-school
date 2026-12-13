import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildCourseJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  alternates: { canonical: "/courses/water" },
  title: "마음을 채우다 | Water - 자명스쿨",
  description: "1인 비즈니스 창업 & 서비스 개발 - 바이브 코딩 & 감성 자동화",
};

export default function WaterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={buildCourseJsonLd({
          name: "마음을 채우다 | Water - 1인 비즈니스 창업 & 서비스 개발",
          description: "1인 비즈니스 창업 & 서비스 개발 - 바이브 코딩 & 감성 자동화",
          path: "/courses/water",
          courseMode: "online",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "홈", path: "/" },
          { name: "교육과정", path: "/courses" },
          { name: "마음을 채우다 (Water)", path: "/courses/water" },
        ])}
      />
      {children}
    </>
  );
}
