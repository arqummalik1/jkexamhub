"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText, Search, Sparkles, X } from "lucide-react";
import { POST_TYPE_META } from "@/lib/utils";
import type { PostType } from "@/lib/types";

interface SearchHit {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  type: PostType;
  boardShortName?: string;
  attachmentCount: number;
}

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&limit=8`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.posts || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search J&K exams, syllabuses and notifications"
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
            router.push(`/search?q=${encodeURIComponent(query)}`);
          }}
          className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800"
        >
          <Search className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search JKSSB Patwari, JKBOPEE Nursing, JKAS, High Court, PDFs..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          <div className="mb-2 flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span>{loading ? "Searching..." : query ? "Matching Resources" : "Trending J&K Exams"}</span>
            <span>Enter for full search</span>
          </div>

          {results.length === 0 && !loading ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No direct matches for &ldquo;{query}&rdquo;. Press Enter to browse all filters.
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item) => {
                const meta = POST_TYPE_META[item.type];
                return (
                  <Link
                    key={item.id}
                    href={`/posts/${item.slug}`}
                    onClick={onClose}
                    className="group flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition hover:bg-blue-50/80 dark:hover:bg-slate-800/80"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {item.boardShortName || "J&K"}
                        </span>
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        {item.attachmentCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                            <FileText className="h-3 w-3" /> {item.attachmentCount} PDF
                          </span>
                        )}
                      </div>
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                        {item.title}
                      </p>
                    </div>
                    <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>Quick jump:</span>
            <button
              type="button"
              onClick={() => setQuery("Patwari")}
              className="rounded-md bg-white px-2 py-0.5 font-medium text-slate-700 shadow-xs hover:text-blue-600 dark:bg-slate-800 dark:text-slate-200"
            >
              Patwari
            </button>
            <button
              type="button"
              onClick={() => setQuery("JKBOPEE")}
              className="rounded-md bg-white px-2 py-0.5 font-medium text-slate-700 shadow-xs hover:text-blue-600 dark:bg-slate-800 dark:text-slate-200"
            >
              JKBOPEE
            </button>
            <button
              type="button"
              onClick={() => setQuery("JKAS")}
              className="rounded-md bg-white px-2 py-0.5 font-medium text-slate-700 shadow-xs hover:text-blue-600 dark:bg-slate-800 dark:text-slate-200"
            >
              JKAS
            </button>
          </div>
          <Link
            href="/search"
            onClick={onClose}
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Advanced Filters →
          </Link>
        </div>
      </div>
    </div>
  );
}
