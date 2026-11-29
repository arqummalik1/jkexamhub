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
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        No questions added to this mock test yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Simulator Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
            {test.boardShortName || "Mock"}
          </span>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={applyNegative}
              disabled={submitted}
              onChange={(e) => setApplyNegative(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Negative Marking (-{test.negativeMarking})
          </label>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-sm font-bold ${
              secondsLeft < 60 && !submitted
                ? "bg-rose-500/15 text-rose-600 animate-pulse"
                : "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
            }`}
          >
            <Clock className="h-4 w-4 text-blue-600" />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Submit Test
            </button>
          ) : (
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake Test
            </button>
          )}
        </div>
      </div>

      {/* Results Banner */}
      {submitted && (
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-50 to-blue-50 p-6 dark:from-emerald-950/30 dark:to-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white">
                  Scorecard: {finalScore} / {test.totalMarks}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Accuracy {accuracy}% · {applyNegative ? `-${penalty.toFixed(2)} negative penalty applied` : "No negative penalty"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-white/90 px-4 py-2 dark:bg-slate-800">
                <div className="text-lg font-extrabold text-emerald-600">{stats.correct}</div>
                <div className="text-[11px] font-semibold text-slate-500">Correct</div>
              </div>
              <div className="rounded-xl bg-white/90 px-4 py-2 dark:bg-slate-800">
                <div className="text-lg font-extrabold text-rose-600">{stats.wrong}</div>
                <div className="text-[11px] font-semibold text-slate-500">Wrong</div>
              </div>
              <div className="rounded-xl bg-white/90 px-4 py-2 dark:bg-slate-800">
                <div className="text-lg font-extrabold text-slate-600 dark:text-slate-300">
                  {stats.unanswered}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">Skipped</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main CBT Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Active Question */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              Question {currentIdx + 1} of {questions.length} · {activeQ.subject}
            </span>
            {!submitted && (
              <button
                type="button"
                onClick={() => setFlagged((p) => ({ ...p, [currentIdx]: !p[currentIdx] }))}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  flagged[currentIdx]
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Flag className="h-3.5 w-3.5" /> {flagged[currentIdx] ? "Marked" : "Mark for Review"}
              </button>
            )}
          </div>

          <h3 className="text-base font-bold leading-relaxed text-slate-900 sm:text-lg dark:text-white">
            {activeQ.question}
          </h3>

          <div className="mt-5 space-y-2.5">
            {activeQ.options.map((opt, oIdx) => {
              const picked = answers[currentIdx] === oIdx;
              const isCorrect = activeQ.correctIndex === oIdx;
              let cardClass =
                "border-slate-200 bg-slate-50/60 text-slate-800 hover:border-blue-400 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-200";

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
                  "border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-500/20 dark:bg-blue-950/50 dark:text-white";
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${cardClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 font-mono text-xs font-bold">
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {submitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  {submitted && picked && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {submitted && activeQ.explanation && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs leading-relaxed text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-slate-300">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-400">
                <AlertCircle className="h-4 w-4" /> Explanation
              </div>
              {activeQ.explanation}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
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
                className="text-xs font-semibold text-slate-500 hover:text-rose-600"
              >
                Clear Response
              </button>
            )}
            <button
              type="button"
              disabled={currentIdx === questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 dark:bg-blue-600"
            >
              Next Question →
            </button>
          </div>
        </div>

        {/* Right Question Navigator Palette */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-[family-name:var(--font-jakarta)] text-sm font-bold text-slate-900 dark:text-white">
            Question Palette
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {Object.keys(answers).length} of {questions.length} answered
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = answers[idx] !== undefined;
              const isCorrect = isAnswered && answers[idx] === q.correctIndex;
              let btnClass = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

              if (submitted) {
                if (!isAnswered) btnClass = "bg-slate-100 text-slate-500 dark:bg-slate-800";
                else if (isCorrect) btnClass = "bg-emerald-600 text-white";
                else btnClass = "bg-rose-600 text-white";
              } else if (flagged[idx]) {
                btnClass = "bg-amber-500 text-white";
              } else if (isAnswered) {
                btnClass = "bg-blue-600 text-white";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg font-mono text-xs font-bold transition ${btnClass} ${
                    isCurrent ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-[11px] text-slate-500 dark:border-slate-800">
            {submitted ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-emerald-600" /> Correct
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-rose-600" /> Incorrect
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-800" /> Skipped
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
                  <span className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-800" /> Not Visited / Skipped
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
