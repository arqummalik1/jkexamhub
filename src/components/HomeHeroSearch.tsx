"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

const QUICK_CHIPS = [
  "Patwari Syllabus",
  "Notification 09",
  "JKBOPEE Nursing",
  "JKAS 2026",
  "High Court",
  "J&K Geography PDF",
];

export function HomeHeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submit = (q: string) => {
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="mt-6 max-w-2xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
        className="flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-lg shadow-blue-900/5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900"
      >
        <Search className="ml-3 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any J&K exam, syllabus, notification, or PDF..."
          className="w-full bg-transparent px-2 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
        >
          Search <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-slate-400">Popular:</span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => submit(chip)}
            className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
