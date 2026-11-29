import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getDbRepository } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All J&K Exam Boards 2026 — JKSSB, JKBOPEE, JKPSC/JKAS, High Court & Universities",
  description:
    "Explore recruitment boards, entrance authorities, and universities in Jammu & Kashmir: JKSSB, JKBOPEE, JKPSC, J&K High Court, Kashmir Univ, Jammu Univ & SKUAST.",
};

export default async function BoardsIndexPage() {
  const repo = getDbRepository();
  const boards = await repo.listBoards();

  return (
    <PublicShell>
      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <nav className="mb-3 flex items-center gap-2 text-xs text-[var(--muted)]">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span>/</span>
              <span className="font-semibold text-[var(--ink)]">Exam Boards</span>
            </nav>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Official Authorities
            </span>
            <h1 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              Jammu &amp; Kashmir Exam &amp; Admission Boards
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              Select a recruitment or entrance authority to view active notifications, subject-wise syllabuses, downloadable PDFs, and previous year question papers.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <div
              key={board.id}
              className="hairline-card group flex flex-col justify-between rounded-3xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/35"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold tracking-tight text-[var(--ink)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: board.accentColor }}
                    />
                    {board.shortName}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[var(--muted)]">
                    {board.postCount || 0} Resources
                  </span>
                </div>

                <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold tracking-tight text-[var(--ink)] sm:text-xl">
                  {board.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {board.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                <a
                  href={board.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--accent)]"
                >
                  Official Site <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={`/boards/${board.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  Explore Board <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
