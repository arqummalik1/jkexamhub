"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronDown,
  Home,
  Menu,
  Search,
  Send,
  Trophy,
  X,
} from "lucide-react";
import type { Board } from "@/lib/types";
import { LiquidGlassCapsule } from "./LiquidGlassSurface";
import { ThemeToggle } from "./ThemeToggle";
import { CommandSearchModal } from "./CommandSearchModal";

const NAV_LINKS = [
  { href: "/notifications", label: "Notifications" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/study-material", label: "Study Notes" },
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
      {/* Subtle Top Official Bulletin Bar */}
      <div className="border-b border-slate-200/70 bg-white/60 backdrop-blur-md text-[11px] text-slate-600 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
          <Link
            href={tickerHref || "/notifications"}
            className="flex min-w-0 items-center gap-2 group"
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Latest
            </span>
            <span className="truncate font-medium text-slate-700 group-hover:text-blue-600 dark:text-slate-200 dark:group-hover:text-blue-400 transition">
              {tickerText || "JKSSB, JKBOPEE, JKPSC/JKAS & High Court 2026 Notices"}
            </span>
          </Link>

          <div className="hidden md:flex shrink-0 items-center gap-4 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <a href="https://jkssb.nic.in/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-900 dark:hover:text-white transition">
              jkssb.nic.in ↗
            </a>
            <a href="https://www.jkbopee.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-900 dark:hover:text-white transition">
              jkbopee.gov.in ↗
            </a>
            <a href="https://jkpsc.nic.in/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-900 dark:hover:text-white transition">
              jkpsc.nic.in ↗
            </a>
            <a
              href="https://t.me/jkexamhub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              <Send className="h-3 w-3" /> Telegram Alerts
            </a>
          </div>
        </div>
      </div>

      {/* Floating Glass Header */}
      <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-4">
        <div className="glass-nav mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 sm:px-5">
          {/* Brand Emblem */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm transition group-hover:scale-105 dark:bg-blue-600">
              <span className="font-[family-name:var(--font-jakarta)] text-xs font-extrabold tracking-tighter">
                JK
              </span>
            </div>
            <div className="leading-none">
              <span className="font-[family-name:var(--font-jakarta)] text-base font-extrabold tracking-tight text-slate-950 dark:text-white">
                JKExam<span className="text-blue-600 dark:text-blue-400">Hub</span>
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
                J&amp;K EXAMS &amp; ADMISSIONS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5">
            <div
              className="relative"
              onMouseEnter={() => setBoardsDropdownOpen(true)}
              onMouseLeave={() => setBoardsDropdownOpen(false)}
            >
              <Link
                href="/boards"
                className={`inline-flex whitespace-nowrap items-center gap-1 rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                  pathname.startsWith("/boards")
                    ? "bg-slate-950/5 text-blue-600 dark:bg-white/10 dark:text-blue-400"
                    : "text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                Boards <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </Link>

              {boardsDropdownOpen && (
                <div className="absolute left-0 top-full pt-2.5 w-80">
                  <div className="glass-nav rounded-2xl p-2">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      J&amp;K Exam Authorities
                    </div>
                    {boards.map((board) => (
                      <Link
                        key={board.id}
                        href={`/boards/${board.slug}`}
                        onClick={() => setBoardsDropdownOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs transition hover:bg-slate-950/5 dark:hover:bg-white/10"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {board.shortName}
                          </div>
                          <div className="text-[11px] text-slate-500 line-clamp-1 dark:text-slate-400">
                            {board.name}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-slate-400">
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
                  className={`whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                    active
                      ? "bg-slate-950/5 text-blue-600 dark:bg-white/10 dark:text-blue-400"
                      : "text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search exams"
              className="inline-flex h-9 whitespace-nowrap items-center gap-2 rounded-xl border border-slate-200/80 bg-white/75 px-3 text-xs font-medium text-slate-600 transition hover:border-blue-400 hover:text-slate-950 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                ⌘K
              </kbd>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/75 text-slate-700 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="glass-nav mx-auto mt-2 max-w-7xl rounded-2xl p-4 lg:hidden">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Exam Boards
            </div>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {boards.map((board) => (
                <Link
                  key={board.id}
                  href={`/boards/${board.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2.5 text-xs font-bold text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                >
                  {board.shortName}
                </Link>
              ))}
            </div>
            <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Sections
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-slate-950/5 px-3 py-2.5 text-xs font-semibold text-slate-800 dark:bg-white/10 dark:text-slate-100"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Smartphone Floating Liquid Glass Bottom Dock (iPhone & Android) */}
      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none lg:hidden">
        <div className="pointer-events-auto">
          <LiquidGlassCapsule
            cornerRadius={28}
            padding="8px 14px"
            displacementScale={22}
            blurAmount={0.09}
            saturation={155}
            aberrationIntensity={0.5}
            elasticity={0.12}
          >
            <nav aria-label="Mobile quick navigation" className="flex items-center gap-3 sm:gap-5">
              <Link
                href="/"
                className={`flex min-w-[46px] flex-col items-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition ${
                  pathname === "/"
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>
              <Link
                href="/notifications"
                className={`flex min-w-[46px] flex-col items-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition ${
                  pathname.startsWith("/notifications")
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                <Bell className="h-4 w-4" />
                <span>Alerts</span>
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className={`flex min-w-[46px] flex-col items-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition ${
                  searchOpen
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
              <Link
                href="/syllabus"
                className={`flex min-w-[46px] flex-col items-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition ${
                  pathname.startsWith("/syllabus")
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Syllabus</span>
              </Link>
              <Link
                href="/mock-tests"
                className={`flex min-w-[46px] flex-col items-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition ${
                  pathname.startsWith("/mock-tests")
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                <Trophy className="h-4 w-4" />
                <span>Mocks</span>
              </Link>
            </nav>
          </LiquidGlassCapsule>
        </div>
      </div>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
