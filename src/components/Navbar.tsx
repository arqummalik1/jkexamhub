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
      <div className="border-b border-[var(--line)] bg-[var(--surface)]/75 backdrop-blur-md text-[11px] text-[var(--muted)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
          <Link
            href={tickerHref || "/notifications"}
            className="group flex min-w-0 items-center gap-2"
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[var(--accent)]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Latest
            </span>
            <span className="truncate font-medium text-[var(--ink-2)] transition group-hover:text-[var(--accent)]">
              {tickerText || "JKSSB, JKBOPEE, JKPSC/JKAS & High Court 2026 Notices"}
            </span>
          </Link>

          <div className="hidden shrink-0 items-center gap-4 text-[11px] font-medium text-[var(--muted)] md:flex">
            <a href="https://jkssb.nic.in/" target="_blank" rel="noopener noreferrer" className="transition hover:text-[var(--ink)]">
              jkssb.nic.in ↗
            </a>
            <a href="https://www.jkbopee.gov.in/" target="_blank" rel="noopener noreferrer" className="transition hover:text-[var(--ink)]">
              jkbopee.gov.in ↗
            </a>
            <a href="https://jkpsc.nic.in/" target="_blank" rel="noopener noreferrer" className="transition hover:text-[var(--ink)]">
              jkpsc.nic.in ↗
            </a>
            <a
              href="https://t.me/jkexamhub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              <Send className="h-3 w-3" /> Telegram Alerts
            </a>
          </div>
        </div>
      </div>

      {/* Unified Floating Liquid Glass Capsule Header (Same Pill Radius as Bottom Dock) */}
      <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-4">
        <div className="glass-nav mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full px-3.5 py-2 sm:px-5">
          {/* Concentric Circular Brand Mark */}
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 pl-0.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] text-white shadow-xs transition group-hover:scale-105 dark:bg-[var(--accent)]">
              <span className="font-[family-name:var(--font-jakarta)] text-xs font-bold tracking-tight">
                JK
              </span>
            </div>
            <div className="leading-none">
              <span className="font-[family-name:var(--font-jakarta)] text-[15px] font-bold tracking-tight text-[var(--ink)]">
                JKExam<span className="text-[var(--accent)]">Hub</span>
              </span>
              <span className="mt-0.5 block text-[10px] font-medium tracking-wider text-[var(--muted)]">
                J&amp;K EXAMS &amp; ADMISSIONS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setBoardsDropdownOpen(true)}
              onMouseLeave={() => setBoardsDropdownOpen(false)}
            >
              <Link
                href="/boards"
                className={`inline-flex whitespace-nowrap items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                  pathname.startsWith("/boards")
                    ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                    : "text-[var(--ink-2)] hover:bg-[var(--surface-subtle)]/80 hover:text-[var(--ink)]"
                }`}
              >
                Boards <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </Link>

              {boardsDropdownOpen && (
                <div className="absolute left-0 top-full w-80 pt-3">
                  <div className="glass-sheet rounded-[22px] p-2">
                    <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--muted)]">
                      J&amp;K Exam Authorities
                    </div>
                    {boards.map((board) => (
                      <Link
                        key={board.id}
                        href={`/boards/${board.slug}`}
                        onClick={() => setBoardsDropdownOpen(false)}
                        className="flex items-center justify-between rounded-[14px] px-3 py-2 text-xs transition hover:bg-[var(--surface-subtle)]"
                      >
                        <div>
                          <div className="font-semibold text-[var(--ink)]">
                            {board.shortName}
                          </div>
                          <div className="line-clamp-1 text-[11px] text-[var(--muted)]">
                            {board.name}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] font-medium tabular-nums text-[var(--muted)]">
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
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                      : "text-[var(--ink-2)] hover:bg-[var(--surface-subtle)]/80 hover:text-[var(--ink)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Concentric Controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search exams"
              className="inline-flex h-9 whitespace-nowrap items-center gap-2 rounded-full bg-[var(--surface)]/80 px-3 text-xs font-medium text-[var(--ink-2)] shadow-2xs transition hover:text-[var(--ink)] dark:bg-white/10"
            >
              <Search className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden items-center rounded-full bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--muted)] md:inline-flex">
                ⌘K
              </kbd>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)]/80 text-[var(--ink-2)] transition hover:text-[var(--ink)] lg:hidden dark:bg-white/10"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Clean Concentric Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="glass-sheet mx-auto mt-2.5 max-w-7xl rounded-[22px] p-4 lg:hidden">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--muted)]">
              Exam Boards
            </div>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {boards.map((board) => (
                <Link
                  key={board.id}
                  href={`/boards/${board.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)]/85 px-3 py-2.5 text-xs font-semibold text-[var(--ink)]"
                >
                  {board.shortName}
                </Link>
              ))}
            </div>
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--muted)]">
              Sections
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-[14px] bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--ink)]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Smartphone Floating Liquid Glass Bottom Dock (Borderless, Clean ~30% Blur, Pill Radius) */}
      <div className="pointer-events-none fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 lg:hidden">
        <div className="pointer-events-auto">
          <LiquidGlassCapsule
            cornerRadius={999}
            padding="6px 12px"
            displacementScale={0}
            blurAmount={0.12}
            saturation={180}
            aberrationIntensity={0}
            elasticity={0.12}
          >
            <nav aria-label="Mobile quick navigation" className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/"
                className={`flex min-w-[48px] flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] transition ${
                  pathname === "/"
                    ? "font-semibold text-[var(--accent)]"
                    : "font-medium text-[var(--ink-2)]"
                }`}
              >
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>
              <Link
                href="/notifications"
                className={`flex min-w-[48px] flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] transition ${
                  pathname.startsWith("/notifications")
                    ? "font-semibold text-[var(--accent)]"
                    : "font-medium text-[var(--ink-2)]"
                }`}
              >
                <Bell className="h-4 w-4" />
                <span>Alerts</span>
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className={`flex min-w-[48px] flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] transition ${
                  searchOpen
                    ? "font-semibold text-[var(--accent)]"
                    : "font-medium text-[var(--ink-2)]"
                }`}
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
              <Link
                href="/syllabus"
                className={`flex min-w-[48px] flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] transition ${
                  pathname.startsWith("/syllabus")
                    ? "font-semibold text-[var(--accent)]"
                    : "font-medium text-[var(--ink-2)]"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Syllabus</span>
              </Link>
              <Link
                href="/mock-tests"
                className={`flex min-w-[48px] flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] transition ${
                  pathname.startsWith("/mock-tests")
                    ? "font-semibold text-[var(--accent)]"
                    : "font-medium text-[var(--ink-2)]"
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
