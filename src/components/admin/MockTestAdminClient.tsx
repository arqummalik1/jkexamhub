"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Trophy } from "lucide-react";
import type { Board, MockTest } from "@/lib/types";

export function MockTestAdminClient({
  initialTests,
  boards,
}: {
  initialTests: MockTest[];
  boards: Board[];
}) {
  const router = useRouter();
  const [tests, setTests] = useState(initialTests);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [boardId, setBoardId] = useState(boards[0]?.id || "");
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [negativeMarking, setNegativeMarking] = useState(0.25);
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [subject, setSubject] = useState("J&K General Knowledge");
  const [questions, setQuestions] = useState<
    Array<{
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      subject: string;
    }>
  >([]);

  const addQuestion = () => {
    if (!qText || !optA || !optB || !optC || !optD) return;
    setQuestions((prev) => [
      ...prev,
      {
        question: qText,
        options: [optA, optB, optC, optD],
        correctIndex,
        explanation,
        subject,
      },
    ]);
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setExplanation("");
  };

  const saveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || questions.length === 0) return;
    setCreating(true);
    const res = await fetch("/api/admin/mock-tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        boardId,
        durationMinutes,
        totalMarks: questions.length,
        negativeMarking,
        difficulty: "Exam-Level",
        questions,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTests((prev) => [data.test, ...prev]);
      setTitle("");
      setDescription("");
      setQuestions([]);
      router.refresh();
    }
    setCreating(false);
  };

  return (
    <div className="space-y-8">
      {/* Existing Tests */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tests.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="rounded bg-blue-600 px-2 py-0.5 text-white">{t.boardShortName}</span>
              <span className="text-slate-500">{t.attemptsCount} Attempts</span>
            </div>
            <h3 className="mt-3 text-sm font-bold">{t.title}</h3>
            <p className="mt-1 text-xs text-slate-500">
              {t.questionCount} MCQs · {t.durationMinutes} min · -{t.negativeMarking} negative
            </p>
            <Link
              href={`/mock-tests/${t.slug}`}
              target="_blank"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600"
            >
              Open Simulator <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>

      {/* Create New Mock Test */}
      <form
        onSubmit={saveTest}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-blue-600" />
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-extrabold">
            Create New CBT Mock Test
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Mock Test Title (e.g. JKSSB FAA Practice Set 2)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={boardId}
            onChange={(e) => setBoardId(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            {boards.map((b) => (
              <option key={b.id} value={b.id}>
                {b.shortName}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="number"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            placeholder="Duration (mins)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="number"
            step="0.05"
            value={negativeMarking}
            onChange={(e) => setNegativeMarking(Number(e.target.value))}
            placeholder="Negative mark (0.25)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="text-xs font-bold">Add Question ({questions.length} added)</div>
          <input
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="Question stem..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
            <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
            <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
            <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <select
              value={correctIndex}
              onChange={(e) => setCorrectIndex(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={0}>Correct: A</option>
              <option value={1}>Correct: B</option>
              <option value={2}>Correct: C</option>
              <option value={3}>Correct: D</option>
            </select>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
            <input value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Explanation" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900" />
          </div>
          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white dark:bg-blue-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add MCQ to Set
          </button>
        </div>

        <button
          type="submit"
          disabled={creating || questions.length === 0}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
        >
          {creating ? "Publishing Mock Test..." : `Publish Mock Test (${questions.length} MCQs)`}
        </button>
      </form>
    </div>
  );
}
