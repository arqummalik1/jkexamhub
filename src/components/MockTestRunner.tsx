"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import type { MockTest } from "@/lib/types";

export function MockTestRunner({ test }: { test: MockTest }) {
  const questions = test.questions || [];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [applyNegative, setApplyNegative] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(test.durationMinutes * 60);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    fetch(`/api/mock-tests/${encodeURIComponent(test.slug)}/attempt`, {
      method: "POST",
    }).catch(() => {});
  };

  useEffect(() => {
    if (submitted || questions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, questions.length]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const activeQ = questions[currentIdx];

  const stats = questions.reduce(
    (acc, q, idx) => {
      const picked = answers[idx];
      if (picked === undefined) {
        acc.unanswered += 1;
      } else if (picked === q.correctIndex) {
        acc.correct += 1;
      } else {
        acc.wrong += 1;
      }
      return acc;
    },
    { correct: 0, wrong: 0, unanswered: 0 }
  );

  const markPerQ = questions.length > 0 ? test.totalMarks / questions.length : 1;
  const penalty = applyNegative ? stats.wrong * test.negativeMarking : 0;
  const finalScore = Math.max(0, Number((stats.correct * markPerQ - penalty).toFixed(2)));
  const accuracy =
    stats.correct + stats.wrong > 0
      ? Math.round((stats.correct / (stats.correct + stats.wrong)) * 100)
      : 0;

  const restart = () => {
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setSecondsLeft(test.durationMinutes * 60);
    setSubmitted(false);
  };

  if (questions.length === 0) {
    return (
      <div className="hairline-card rounded-3xl p-8 text-center text-sm text-[var(--muted)]">
        No questions added to this mock test yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Simulator Bar */}
      <div className="jk-hero-card flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-[var(--ink)] px-3 py-1 text-xs font-semibold text-white dark:bg-[var(--accent)]">
            {test.boardShortName || "Mock"}
          </span>
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink)]">
            <input
              type="checkbox"
              checked={applyNegative}
              disabled={submitted}
              onChange={(e) => setApplyNegative(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[var(--accent)]"
            />
            Negative Marking (-{test.negativeMarking})
          </label>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 font-mono text-sm font-semibold tabular-nums ${
              secondsLeft < 60 && !submitted
                ? "animate-pulse bg-rose-500/15 text-rose-600"
                : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
            }`}
          >
            <Clock className="h-4 w-4 text-[var(--accent)]" />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="min-h-[40px] rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              Submit Test
            </button>
          ) : (
            <button
              type="button"
              onClick={restart}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake Test
            </button>
          )}
        </div>
      </div>

      {/* Results Banner */}
      {submitted && (
        <div className="jk-hero-card border border-emerald-500/30 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-emerald-600 text-white shadow-sm">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h2 className="jk-h2">
                  Scorecard: {finalScore} / {test.totalMarks}
                </h2>
                <p className="jk-meta">
                  Accuracy {accuracy}% ·{" "}
                  {applyNegative
                    ? `-${penalty.toFixed(2)} negative penalty applied`
                    : "No negative penalty"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
                <div className="text-lg font-bold tabular-nums text-emerald-600">
                  {stats.correct}
                </div>
                <div className="jk-meta">Correct</div>
              </div>
              <div className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
                <div className="text-lg font-bold tabular-nums text-rose-600">
                  {stats.wrong}
                </div>
                <div className="jk-meta">Wrong</div>
              </div>
              <div className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
                <div className="text-lg font-bold tabular-nums text-[var(--ink)]">
                  {stats.unanswered}
                </div>
                <div className="jk-meta">Skipped</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main CBT Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        {/* Active Question */}
        <div className="jk-card p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              Question {currentIdx + 1} of {questions.length} · {activeQ.subject}
            </span>
            {!submitted && (
              <button
                type="button"
                onClick={() => setFlagged((p) => ({ ...p, [currentIdx]: !p[currentIdx] }))}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  flagged[currentIdx]
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "text-[var(--muted)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />{" "}
                {flagged[currentIdx] ? "Marked" : "Mark for Review"}
              </button>
            )}
          </div>

          <h3 className="text-base font-semibold leading-relaxed text-[var(--ink)] sm:text-lg">
            {activeQ.question}
          </h3>

          <div className="mt-5 space-y-2.5">
            {activeQ.options.map((opt, oIdx) => {
              const picked = answers[currentIdx] === oIdx;
              const isCorrect = activeQ.correctIndex === oIdx;
              let cardClass =
                "border-[var(--line)] bg-[var(--surface-subtle)]/55 text-[var(--ink)] hover:border-[var(--line-strong)]";

              if (submitted) {
                if (isCorrect) {
                  cardClass =
                    "border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200";
                } else if (picked && !isCorrect) {
                  cardClass =
                    "border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/40 dark:text-rose-200";
                }
              } else if (picked) {
                cardClass =
                  "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] ring-2 ring-blue-500/15";
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[14px] border px-4 py-3 text-left text-sm font-medium transition ${cardClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 font-mono text-xs font-semibold">
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {submitted && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  {submitted && picked && !isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  )}
                </button>
              );
            })}
          </div>

          {submitted && activeQ.explanation && (
            <div className="mt-5 rounded-[14px] border border-blue-500/20 bg-[var(--accent-soft)] p-4 text-xs leading-relaxed text-[var(--ink-2)]">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--accent)]">
                <AlertCircle className="h-4 w-4" /> Explanation
              </div>
              {activeQ.explanation}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="min-h-[44px] rounded-full border border-[var(--line)] px-5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)] disabled:opacity-40"
            >
              ← Previous
            </button>
            {!submitted && answers[currentIdx] !== undefined && (
              <button
                type="button"
                onClick={() =>
                  setAnswers((prev) => {
                    const copy = { ...prev };
                    delete copy[currentIdx];
                    return copy;
                  })
                }
                className="min-h-[40px] px-2 text-xs font-medium text-[var(--muted)] hover:text-rose-600"
              >
                Clear Response
              </button>
            )}
            <button
              type="button"
              disabled={currentIdx === questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="min-h-[44px] rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent)] disabled:opacity-40 dark:bg-[var(--accent)]"
            >
              Next Question →
            </button>
          </div>
        </div>

        {/* Right Question Navigator Palette */}
        <aside className="jk-card p-5">
          <h3 className="jk-h3">Question Palette</h3>
          <p className="jk-meta mt-1">
            {Object.keys(answers).length} of {questions.length} answered
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = answers[idx] !== undefined;
              const isCorrect = isAnswered && answers[idx] === q.correctIndex;
              let btnClass = "bg-[var(--surface-subtle)] text-[var(--ink)]";

              if (submitted) {
                if (!isAnswered) btnClass = "bg-[var(--surface-subtle)] text-[var(--muted)]";
                else if (isCorrect) btnClass = "bg-emerald-600 text-white";
                else btnClass = "bg-rose-600 text-white";
              } else if (flagged[idx]) {
                btnClass = "bg-amber-500 text-white";
              } else if (isAnswered) {
                btnClass = "bg-[var(--accent)] text-white";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-[12px] font-mono text-xs font-semibold transition ${btnClass} ${
                    isCurrent
                      ? "ring-2 ring-[var(--ink)] ring-offset-2 dark:ring-white dark:ring-offset-slate-900"
                      : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-1.5 border-t border-[var(--line)] pt-4 text-[11px] text-[var(--muted)]">
            {submitted ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-emerald-600" /> Correct
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-rose-600" /> Incorrect
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-[var(--surface-muted)]" /> Skipped
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-blue-600" /> Answered
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-amber-500" /> Marked for Review
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-[var(--surface-muted)]" /> Not Visited / Skipped
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
