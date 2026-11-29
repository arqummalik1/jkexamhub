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
      <section className="border-b border-slate-200/80 bg-white/80 py-10 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Exam Authorities
          </span>
          <h1 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Jammu &amp; Kashmir Exam &amp; Admission Boards
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Choose an exam authority below to inspect all active notifications, syllabuses, PDFs, previous papers, and official portal mirrors.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <div
              key={board.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-xl px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: board.accentColor }}
                  >
                    {board.shortName}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {board.postCount || 0} Published Posts
                  </span>
                </div>

                <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white">
                  {board.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {board.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <a
                  href={board.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600"
                >
                  Official Site <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={`/boards/${board.slug}`}
                  className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Open Hub <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
