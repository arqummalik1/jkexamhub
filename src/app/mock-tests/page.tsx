import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, HelpCircle, Trophy } from "lucide-react";
import { getDbRepository } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free CBT & OMR Mock Tests 2026 — JKSSB, JKPSC JKAS & JKBOPEE",
  description:
    "Practice timed JKSSB Patwari, FAA, JKAS Prelims, and JKBOPEE mock tests with real negative marking (-0.25 / -0.33), instant scorecards & answer explanations.",
};

export default async function MockTestsPage() {
  const repo = getDbRepository();
  const tests = await repo.listMockTests();

  return (
    <PublicShell>
      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <nav className="mb-3 flex items-center gap-2 text-xs text-[var(--muted)]">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span>/</span>
              <span className="font-semibold text-[var(--ink)]">Mock Tests</span>
            </nav>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Interactive Exam Simulator
            </span>
            <h1 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              CBT &amp; OMR Mock Tests
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              Timed practice exams calibrated to real J&amp;K exam negative marking (-0.25 / -0.33), question navigator palette, review flagging, and instant scorecards.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <div
              key={test.id}
              className="hairline-card group flex flex-col justify-between rounded-3xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold text-[var(--ink)]">
                    {test.boardShortName}
                  </span>
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold tabular-nums text-amber-700 dark:text-amber-300">
                    -{test.negativeMarking} Negative
                  </span>
                </div>

                <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold tracking-tight text-[var(--ink)]">
                  {test.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {test.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold tabular-nums text-[var(--muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    {test.questionCount} MCQs
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    {test.durationMinutes} Mins
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    {test.attemptsCount} Attempts
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--line)] pt-4">
                <Link
                  href={`/mock-tests/${test.slug}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  Start Practice Test <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
