"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Database,
  ExternalLink,
  FilePlus2,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Trophy,
} from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/posts", label: "All Posts & Material", icon: FileText },
  { href: "/admin/posts/new", label: "Create New Post", icon: FilePlus2 },
  { href: "/admin/media", label: "Images & PDFs Library", icon: FolderOpen },
  { href: "/admin/mock-tests", label: "Mock Tests", icon: Trophy },
  { href: "/admin/automation", label: "Automation & Telegram", icon: Bot },
];

export function AdminShell({
  children,
  adminEmail,
  storageMode,
}: {
  children: React.ReactNode;
  adminEmail: string;
  storageMode: "supabase" | "sqlite-local";
}) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex max-w-[1480px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold">
                  JKExamHub CMS
                </div>
                <div className="text-[10px] font-semibold text-slate-500">{adminEmail}</div>
              </div>
            </Link>
          </div>

          <div className="px-4 py-3">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold ${
                storageMode === "supabase"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
              }`}
            >
              <Database className="h-3.5 w-3.5 shrink-0" />
              {storageMode === "supabase" ? "Supabase Postgres + Storage" : "Local SQLite + Disk Mode"}
            </div>
          </div>

          <nav className="flex flex-wrap gap-1 px-3 pb-4 lg:flex-col">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-4 space-y-2 dark:border-slate-800">
            <Link
              href="/"
              target="_blank"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:text-slate-200"
            >
              View Public Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
