import type { Metadata } from "next";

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
  return <>{children}</>;
}
