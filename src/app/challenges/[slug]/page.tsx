import type { Metadata } from 'next';
import ChallengeViewer from '@/components/challenges/ChallengeViewer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '자명스쿨 챌린지',
  description: '자명스쿨 일일 미션 챌린지 완료 체크 페이지입니다.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function ChallengePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ChallengeViewer slug={slug} />;
}
