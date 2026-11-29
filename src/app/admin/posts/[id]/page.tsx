import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PostEditorForm } from "@/components/admin/PostEditorForm";

export const dynamic = "force-dynamic";

export default async function AdminEditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const repo = getDbRepository();
  const [boards, post] = await Promise.all([repo.listBoards(), repo.getPostById(id)]);
  if (!post) notFound();

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <PostEditorForm boards={boards} initialPost={post} />
    </AdminShell>
  );
}
