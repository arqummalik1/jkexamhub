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
          <div className="jk-hero-card p-6 sm:p-8">
            <nav className="jk-meta mb-3 flex items-center gap-2">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span className="text-[var(--subtle)]">/</span>
              <span className="font-semibold text-[var(--ink)]">Exam Boards</span>
            </nav>
            <span className="jk-eyebrow">Official Authorities</span>
            <h1 className="jk-h1-sub mt-1.5">
              Jammu &amp; Kashmir Exam &amp; Admission Boards
            </h1>
            <p className="jk-lead mt-2 max-w-2xl">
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
              className="jk-card group flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--line-strong)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold tracking-tight text-[var(--ink)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: board.accentColor }}
                    />
                    {board.shortName}
                  </span>
                  <span className="jk-meta">
                    {board.postCount || 0} Resources
                  </span>
                </div>

                <h2 className="jk-h3 mt-4">{board.name}</h2>
                <p className="jk-body mt-2">{board.description}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                <a
                  href={board.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
                >
                  Official Site <ExternalLink className="h-3.5 w-3.5 text-[var(--subtle)]" />
                </a>
                <Link
                  href={`/boards/${board.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:hover:bg-[var(--accent-hover)]"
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
