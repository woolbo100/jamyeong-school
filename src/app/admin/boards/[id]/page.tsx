import BoardEditorClient from './BoardEditorClient';

export const dynamic = 'force-dynamic';

export default async function AdminBoardEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BoardEditorClient boardId={id} />;
}
