import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { MockTestAdminClient } from "@/components/admin/MockTestAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminMockTestsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const [tests, boards] = await Promise.all([
    repo.listMockTests(true),
    repo.listBoards(),
  ]);

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold">
            Mock Tests &amp; MCQ Manager
          </h1>
          <p className="text-xs text-slate-500">
            Create interactive negative-marking CBT/OMR mock tests for JKSSB, JKBOPEE &amp; JKPSC.
          </p>
        </div>

        <MockTestAdminClient initialTests={tests} boards={boards} />
      </div>
    </AdminShell>
  );
}
