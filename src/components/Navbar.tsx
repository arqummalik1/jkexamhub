"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronDown,
  FileCheck2,
  Home,
  LayoutDashboard,
  Menu,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import type { Board } from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";
import { CommandSearchModal } from "./CommandSearchModal";

const NAV_LINKS = [
  { href: "/notifications", label: "Notifications" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/study-material", label: "Study Material" },
  { href: "/previous-papers", label: "PYQs" },
  { href: "/mock-tests", label: "Mock Tests" },
  { href: "/results", label: "Results" },
];

export function Navbar({
  boards,
  tickerText,
  tickerHref,
}: {
  boards: Board[];
  tickerText?: string;
  tickerHref?: string;
}) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [boardsDropdownOpen, setBoardsDropdownOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === "k" || e.code === "KeyK")) {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Top Breaking Notification & Official Status Utility Bar */}
      <div className="bg-[#0d1930] text-slate-200 text-xs border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live J&amp;K Alerts
            </span>
            <Link
              href={tickerHref || "/notifications"}
              className="truncate text-slate-200 hover:text-white transition"
            >
              {tickerText ||
                "JKSSB Notification 09/2026 (2,863 MTS Posts) extended to 4 Dec · JKBOPEE AYUSH Round-3 & JKPSC Updates"}
            </Link>
          </div>
          <div className="hidden md:flex shrink-0 items-center gap-4 text-[11px] text-slate-300">
            <a
              href="https://jkssb.nic.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              JKSSB Official ↗
            </a>
            <a
              href="https://www.jkbopee.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              JKBOPEE ↗
            </a>
            <a
              href="https://jkpsc.nic.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              JKPSC ↗
            </a>
            <Link
              href="/admin/automation"
              className="inline-flex items-center gap-1 rounded-md bg-blue-500/20 px-2 py-0.5 font-semibold text-blue-200 hover:bg-blue-500/30 transition"
            >
              <Send className="h-3 w-3" /> Telegram Bot Sync
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Glass Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          {/* Brand Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 transition group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                JK<span className="text-blue-600 dark:text-blue-400">ExamHub</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                J&amp;K Jobs · Admissions
              </div>
            </div>
          </Link>

          {/* Desktop Primary Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            <div
              className="relative"
              onMouseEnter={() => setBoardsDropdownOpen(true)}
              onMouseLeave={() => setBoardsDropdownOpen(false)}
            >
              <Link
                href="/boards"
                className={`inline-flex whitespace-nowrap items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  pathname.startsWith("/boards")
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80"
                }`}
              >
                Exam Boards <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </Link>

              {boardsDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 w-80">
                  <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Select Exam Authority
                    </div>
                    {boards.map((board) => (
                      <Link
                        key={board.id}
                        href={`/boards/${board.slug}`}
                        onClick={() => setBoardsDropdownOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm transition hover:bg-blue-50/80 dark:hover:bg-slate-800"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {board.shortName}
                          </div>
                          <div className="text-xs text-slate-500 line-clamp-1">
                            {board.name}
                          </div>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {board.postCount || 0}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Command Search, Theme, Admin */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex whitespace-nowrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2 text-sm text-slate-600 transition hover:border-blue-300 hover:bg-white hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-500"
            >
              <Search className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="hidden xl:inline text-xs font-medium">Search exams...</span>
              <kbd className="hidden md:inline-flex items-center rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-400 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
                ⌘K
              </kbd>
            </button>

            <ThemeToggle />

            <Link
              href="/admin"
              className="hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin CMS
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Exam Boards
            </div>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {boards.map((board) => (
                <Link
                  key={board.id}
                  href={`/boards/${board.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:border-blue-400 dark:border-slate-800 dark:text-slate-100"
                >
                  {board.shortName}
                </Link>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white"
              >
                <LayoutDashboard className="h-4 w-4" /> Open Admin CMS &amp; Automation
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom Quick Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-lg lg:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            pathname === "/" ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <Home className="h-4 w-4" /> Home
        </Link>
        <Link
          href="/notifications"
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            pathname.startsWith("/notifications") ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <Bell className="h-4 w-4" /> Alerts
        </Link>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            searchOpen ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <Search className="h-4 w-4" /> Search
        </button>
        <Link
          href="/syllabus"
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            pathname.startsWith("/syllabus") ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <BookOpen className="h-4 w-4" /> Syllabus
        </Link>
        <Link
          href="/mock-tests"
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            pathname.startsWith("/mock-tests") ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <Trophy className="h-4 w-4" /> Mocks
        </Link>
        <Link
          href="/results"
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            pathname.startsWith("/results") ? "text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <FileCheck2 className="h-4 w-4" /> Results
        </Link>
      </nav>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
