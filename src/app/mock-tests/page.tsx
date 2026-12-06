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
          <div className="jk-hero-card p-6 sm:p-8">
            <nav className="jk-meta mb-3 flex items-center gap-2">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span className="text-[var(--subtle)]">/</span>
              <span className="font-semibold text-[var(--ink)]">Mock Tests</span>
            </nav>
            <span className="jk-eyebrow">Interactive Exam Simulator</span>
            <h1 className="jk-h1-sub mt-1.5">CBT &amp; OMR Mock Tests</h1>
            <p className="jk-lead mt-2 max-w-2xl">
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
              className="jk-card group flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--line-strong)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[var(--line)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                    {test.boardShortName}
                  </span>
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                    -{test.negativeMarking} Negative
                  </span>
                </div>

                <h2 className="jk-h3 mt-4">{test.title}</h2>
                <p className="jk-body mt-2">{test.description}</p>

                <div className="jk-meta mt-4 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {test.questionCount} MCQs
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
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
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:hover:bg-[var(--accent-hover)]"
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
