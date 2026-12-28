import type { Metadata } from 'next';
import BoardViewer from '@/components/boards/BoardViewer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '교육 콘텐츠 보드 - 자명스쿨',
  description: '자명스쿨 수강생 및 참여자를 위한 교육 콘텐츠 보드입니다.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function ContentBoardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BoardViewer slug={slug} />;
}
