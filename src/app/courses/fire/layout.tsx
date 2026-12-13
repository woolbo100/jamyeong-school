import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildCourseJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  alternates: { canonical: "/courses/fire" },
  title: "마음을 그리다 | Fire - 자명스쿨",
  description: "AI 감성아트 6주 마스터 클래스 - 마음에서 시작하는 AI. 상상이 예술이 되고, 예술이 나만의 세계가 되는 시간.",
};

export default function FireLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={buildCourseJsonLd({
          name: "마음을 그리다 | Fire - AI 감성아트 6주 마스터 클래스",
          description: "AI 감성아트 6주 마스터 클래스 - 마음에서 시작하는 AI. 상상이 예술이 되고, 예술이 나만의 세계가 되는 시간.",
          path: "/courses/fire",
          courseMode: "online",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "홈", path: "/" },
          { name: "교육과정", path: "/courses" },
          { name: "마음을 그리다 (Fire)", path: "/courses/fire" },
        ])}
      />
      {children}
    </>
  );
}
