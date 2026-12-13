import type { Metadata } from "next";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "내강의실 | 자명스쿨",
  ...NOINDEX_METADATA,
};

export default function MyPage() {
  return (
    <div className="min-h-screen w-full bg-trueBlack text-white">
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">내강의실</h1>
        <p className="text-lg text-white/80">준비중입니다.</p>
      </div>
    </div>
  );
}
