import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaManagerClient } from "@/components/admin/MediaManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const assets = await repo.listMediaAssets();

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold">
            Images &amp; Downloadable Attachments Library
          </h1>
          <p className="text-xs text-slate-500">
            Upload images, PDFs, study guides, and ZIPs once and attach or embed them across posts.
          </p>
        </div>

        <MediaManagerClient initialAssets={assets} />
      </div>
    </AdminShell>
  );
}
