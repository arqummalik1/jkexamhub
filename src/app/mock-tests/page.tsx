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
      <section className="border-b border-slate-200/80 bg-white/80 py-10 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Interactive Exam Simulator
          </span>
          <h1 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            CBT &amp; OMR Mock Tests (Negative Marking Enabled)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Calibrated practice tests with question navigator palette, review flagging, countdown timer, and post-exam explanations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <div
              key={test.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
                    {test.boardShortName}
                  </span>
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    -{test.negativeMarking} Negative
                  </span>
                </div>

                <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                  {test.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {test.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <HelpCircle className="h-3.5 w-3.5 text-blue-600" /> {test.questionCount} MCQs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-blue-600" /> {test.durationMinutes} Mins
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="h-3.5 w-3.5 text-emerald-600" /> {test.attemptsCount} Attempts
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  href={`/mock-tests/${test.slug}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Launch Exam Simulator <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
