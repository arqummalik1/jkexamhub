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
      {/* Concentric Liquid Glass Interactive Search Pill */}
      <LiquidGlassCapsule
        wrapperClassName="max-w-full"
        cornerRadius={999}
        padding="5px 6px"
        displacementScale={0}
        blurAmount={0.12}
        saturation={180}
        aberrationIntensity={0}
        elasticity={0.05}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(query);
          }}
          className="flex w-[min(calc(100vw-3rem),520px)] items-center gap-2 px-2.5 py-0.5"
        >
          <Search className="ml-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search syllabus, notification, or PDF..."
            className="min-w-0 w-full bg-transparent px-1 py-1.5 text-sm font-normal text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:hover:bg-[var(--accent-hover)]"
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
            className="shrink-0 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-2)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
