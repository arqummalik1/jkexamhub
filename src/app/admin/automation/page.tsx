import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { getSiteUrl, getTelegramConfigSummary } from "@/lib/env";
import { AdminShell } from "@/components/admin/AdminShell";
import { AutomationConsoleClient } from "@/components/admin/AutomationConsoleClient";

export const dynamic = "force-dynamic";

export default async function AdminAutomationPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const [sources, runs, pending, boards, intervalRaw] = await Promise.all([
    repo.listAutomationSources(),
    repo.listAutomationRuns(15),
    repo.listPosts({ status: "pending_approval", limit: 50 }),
    repo.listBoards(),
    repo.getSetting("automation_interval_minutes"),
  ]);

  const parsedInterval = intervalRaw !== null ? Number(intervalRaw) : 30;
  const syncIntervalMinutes = Number.isFinite(parsedInterval) ? parsedInterval : 30;
  const telegramConfig = getTelegramConfigSummary();

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold">
            Automation Pipeline &amp; Telegram Approvals
          </h1>
          <p className="text-xs text-slate-500">
            Official portal crawlers, configurable sync frequency, PDF mirroring &amp; Telegram Bot controls.
          </p>
        </div>

        <AutomationConsoleClient
          initialSources={sources}
          initialRuns={runs}
          initialPending={pending}
          boards={boards}
          initialTelegramConfig={telegramConfig}
          initialSyncIntervalMinutes={syncIntervalMinutes}
          siteUrl={getSiteUrl()}
        />
      </div>
    </AdminShell>
  );
}
