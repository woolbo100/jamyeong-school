import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "강의소개 | 자명스쿨",
  description:
    "AI로 마음을 이해하고 콘텐츠로 표현하는 자명스쿨의 정규 교육과정과 특강 강의 소개 페이지입니다.",
  alternates: {
    canonical: "/lectures",
  },
};

export default function LecturesPage() {
  return (
    <div className="min-h-screen w-full bg-trueBlack text-white">
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">강의소개</h1>
        <p className="text-lg text-white/80">준비중입니다.</p>
      </div>
    </div>
  );
}
