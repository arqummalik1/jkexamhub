import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { getSiteUrl, isTelegramConfigured } from "@/lib/env";
import { AdminShell } from "@/components/admin/AdminShell";
import { AutomationConsoleClient } from "@/components/admin/AutomationConsoleClient";

export const dynamic = "force-dynamic";

export default async function AdminAutomationPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const [sources, runs, pending, boards] = await Promise.all([
    repo.listAutomationSources(),
    repo.listAutomationRuns(15),
    repo.listPosts({ status: "pending_approval", limit: 30 }),
    repo.listBoards(),
  ]);

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold">
            Automation Pipeline &amp; Telegram Approvals
          </h1>
          <p className="text-xs text-slate-500">
            Official portal crawlers, web discovery, PDF mirroring, Vercel 30-min schedules &amp; Telegram bot controls.
          </p>
        </div>

        <AutomationConsoleClient
          initialSources={sources}
          initialRuns={runs}
          initialPending={pending}
          boards={boards}
          telegramConfigured={isTelegramConfigured()}
          siteUrl={getSiteUrl()}
        />
      </div>
    </AdminShell>
  );
}
