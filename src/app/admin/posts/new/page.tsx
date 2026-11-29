import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PostEditorForm } from "@/components/admin/PostEditorForm";

export const dynamic = "force-dynamic";

export default async function AdminNewPostPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const boards = await repo.listBoards();

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <PostEditorForm boards={boards} />
    </AdminShell>
  );
}
