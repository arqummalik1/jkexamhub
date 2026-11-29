import Link from "next/link";
import { redirect } from "next/navigation";
import { FilePlus2 } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPostsTable } from "@/components/admin/AdminPostsTable";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const [posts, boards] = await Promise.all([
    repo.listPosts({ status: "all", limit: 200 }),
    repo.listBoards(),
  ]);

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold">
              All Posts &amp; Study Material ({posts.length})
            </h1>
            <p className="text-xs text-slate-500">
              Create, edit, publish, attach PDFs/images, or delete any post across all J&amp;K boards.
            </p>
          </div>
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <FilePlus2 className="h-4 w-4" /> Create New Post
          </Link>
        </div>

        <AdminPostsTable initialPosts={posts} boards={boards} />
      </div>
    </AdminShell>
  );
}
