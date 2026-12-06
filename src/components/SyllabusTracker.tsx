"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import type { SyllabusSubject } from "@/lib/types";

const EMPTY_RAW = "{}";

function subscribeStorage(cb: () => void) {
  window.addEventListener("jk-syllabus-change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("jk-syllabus-change", cb);
    window.removeEventListener("storage", cb);
  };
}

export function SyllabusTracker({
  slug,
  sections,
}: {
  slug: string;
  sections: SyllabusSubject[];
}) {
  const storageKey = `jkexamhub_syllabus_progress_${slug}`;
  const raw = useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return localStorage.getItem(storageKey) || EMPTY_RAW;
      } catch {
        return EMPTY_RAW;
      }
    },
    () => EMPTY_RAW
  );

  let checked: Record<string, boolean> = {};
  try {
    checked = JSON.parse(raw) as Record<string, boolean>;
  } catch {
    checked = {};
  }

  if (!sections || sections.length === 0) return null;

  const totalTopics = sections.reduce((sum, s) => sum + s.topics.length, 0);
  const completedTopics = sections.reduce(
    (sum, s, sIdx) =>
      sum + s.topics.filter((_, tIdx) => checked[`${sIdx}:${tIdx}`]).length,
    0
  );
  const pct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const toggle = (key: string) => {
    const next = { ...checked, [key]: !checked[key] };
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event("jk-syllabus-change"));
    } catch {
      // ignore
    }
  };

  const reset = () => {
    try {
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event("jk-syllabus-change"));
    } catch {
      // ignore
    }
  };

  return (
    <section
      id="interactive-syllabus-tracker"
      className="jk-card my-8 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <span className="jk-eyebrow">Interactive Preparation Checklist</span>
          <h2 className="jk-h2 mt-1">Syllabus Progress Tracker</h2>
          <p className="jk-meta mt-0.5">
            Tick off topics as you revise — saved automatically in your browser.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="font-[family-name:var(--font-jakarta)] text-lg font-bold tabular-nums text-[var(--accent)]">
              {pct}% Complete
            </div>
            <div className="jk-meta">
              {completedTopics} / {totalTopics} topics covered
            </div>
          </div>
          {completedTopics > 0 && (
            <button
              type="button"
              onClick={reset}
              title="Reset progress"
              aria-label="Reset syllabus progress"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition hover:border-rose-400 hover:text-rose-600"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="my-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0057ff] to-emerald-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="space-y-4">
        {sections.map((sec, sIdx) => {
          const secDone = sec.topics.filter((_, tIdx) => checked[`${sIdx}:${tIdx}`]).length;
          return (
            <div
              key={`${sec.name}-${sIdx}`}
              className="rounded-[14px] border border-[var(--line)] bg-[var(--surface-subtle)]/55 p-4"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-jakarta)] text-sm font-semibold text-[var(--ink)]">
                  {sec.name}
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                    {sec.marks} Marks
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--muted)]">
                    {secDone}/{sec.topics.length}
                  </span>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {sec.topics.map((topic, tIdx) => {
                  const key = `${sIdx}:${tIdx}`;
                  const isDone = Boolean(checked[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggle(key)}
                      className={`flex min-h-[44px] items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        isDone
                          ? "border-emerald-500/40 bg-emerald-50/70 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200"
                          : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-blue-500/40"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      )}
                      <span className={isDone ? "line-through opacity-80" : ""}>{topic}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
