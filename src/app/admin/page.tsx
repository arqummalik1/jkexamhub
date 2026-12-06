import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bot,
  Clock,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Paperclip,
  Send,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository, getStorageModeLabel } from "@/lib/db";
import { formatDateIN } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { QuickApprovalActions } from "@/components/admin/QuickApprovalActions";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const repo = getDbRepository();
  const [stats, pendingPosts, recentPosts] = await Promise.all([
    repo.getAdminStats(),
    repo.listPosts({ status: "pending_approval", limit: 50 }),
    repo.listPosts({ status: "all", limit: 8 }),
  ]);

  const cards = [
    { label: "Published Posts", value: stats.totalPublished, icon: FileText, color: "text-blue-600" },
    { label: "Pending Telegram Approval", value: stats.pendingApproval, icon: Clock, color: "text-amber-600" },
    { label: "Attached PDFs / Files", value: stats.totalAttachments, icon: Paperclip, color: "text-emerald-600" },
    { label: "Total File Downloads", value: stats.totalDownloads, icon: Download, color: "text-indigo-600" },
    { label: "Total Page Views", value: stats.totalViews, icon: Eye, color: "text-sky-600" },
    { label: "Active Monitored Portals", value: stats.activeSources, icon: Bot, color: "text-violet-600" },
  ];

  return (
    <AdminShell adminEmail={session.email} storageMode={getStorageModeLabel()}>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold">
              Admin Command Center
            </h1>
            <p className="text-xs text-slate-500">
              Manage all J&amp;K exam material, attachments, mock tests, and automated Telegram approvals.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/automation"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Send className="h-3.5 w-3.5 text-blue-600" /> Run Portal Sync
            </Link>
            <Link
              href="/admin/posts/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              <FilePlus2 className="h-3.5 w-3.5" /> New Post / Upload Material
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                  <Icon className={`h-4 w-4 ${c.color}`} />
                </div>
                <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-extrabold">
                  {c.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pending Approval Queue */}
        <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 dark:border-amber-900/50 dark:bg-amber-950/15">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-jakarta)] text-base font-extrabold">
                Pending Telegram / Admin Approval ({stats.pendingApproval})
              </h2>
              <p className="text-xs text-slate-500">
                Drafts discovered automatically from official J&amp;K portals awaiting approval.
              </p>
            </div>
            <Link href="/admin/automation" className="text-xs font-bold text-blue-600 hover:underline">
              Automation Console →
            </Link>
          </div>

          {pendingPosts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-amber-300 bg-white/80 p-6 text-center text-xs text-slate-500 dark:border-amber-800 dark:bg-slate-900/60">
              Queue clear! Run a live portal scan from Automation Console to fetch fresh official updates.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingPosts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-white dark:bg-blue-600">
                        {p.boardShortName}
                      </span>
                      <span className="text-slate-500">{formatDateIN(p.createdAt)}</span>
                      {p.attachments.length > 0 && (
                        <span className="text-emerald-600">{p.attachments.length} Official PDF attached</span>
                      )}
                    </div>
                    <Link href={`/admin/posts/${p.id}`} className="mt-1 block text-sm font-bold hover:text-blue-600">
                      {p.title}
                    </Link>
                  </div>
                  <QuickApprovalActions postId={p.id} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Content */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-extrabold">
              Recent Posts &amp; Study Material
            </h2>
            <Link href="/admin/posts" className="text-xs font-bold text-blue-600 hover:underline">
              Manage All →
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentPosts.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                <div className="min-w-0">
                  <Link href={`/admin/posts/${p.id}`} className="font-bold hover:text-blue-600 truncate block">
                    {p.title}
                  </Link>
                  <span className="text-slate-500">
                    {p.boardShortName} · {p.status} · {p.attachments.length} file(s)
                  </span>
                </div>
                <Link
                  href={`/admin/posts/${p.id}`}
                  className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 font-bold hover:border-blue-400 dark:border-slate-700"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
