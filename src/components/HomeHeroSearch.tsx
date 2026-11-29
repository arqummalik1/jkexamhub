"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { LiquidGlassCapsule } from "./LiquidGlassSurface";

const QUICK_CHIPS = [
  "Patwari Syllabus",
  "Notification 09",
  "JKBOPEE Nursing",
  "JKAS 2026",
  "High Court",
  "J&K Geography",
];

export function HomeHeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submit = (q: string) => {
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="mt-7 w-full min-w-0 max-w-xl space-y-3.5">
      {/* Liquid Glass Interactive Search Capsule */}
      <LiquidGlassCapsule
        wrapperClassName="max-w-full"
        cornerRadius={20}
        padding="6px"
        displacementScale={32}
        blurAmount={0.09}
        saturation={155}
        elasticity={0.06}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(query);
          }}
          className="flex w-[min(calc(100vw-3rem),520px)] items-center gap-2 px-2 py-1"
        >
          <Search className="ml-1.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search syllabus, notification, or PDF..."
            className="min-w-0 w-full bg-transparent px-1 py-1.5 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-500 dark:text-white dark:placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Find <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>
      </LiquidGlassCapsule>

      {/* Scrollable Horizontal Quick Chips on Mobile, Clean Wrap on Desktop */}
      <div className="no-scrollbar flex w-full items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => submit(chip)}
            className="shrink-0 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-blue-500/50 hover:text-[var(--ink)]"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
