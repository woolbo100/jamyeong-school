import ChallengeDetailClient from './ChallengeDetailClient';

export const dynamic = 'force-dynamic';

export default async function AdminChallengeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChallengeDetailClient challengeId={id} />;
}
