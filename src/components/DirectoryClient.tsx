"use client";

import { useMemo, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import type { Board, Post, PostType } from "@/lib/types";
import { POST_TYPE_META } from "@/lib/utils";
import { PostCard } from "./PostCard";

export function DirectoryClient({
  initialPosts,
  boards,
  fixedBoardSlug,
  fixedType,
  initialQuery = "",
}: {
  initialPosts: Post[];
  boards: Board[];
  fixedBoardSlug?: string;
  fixedType?: PostType;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [boardSlug, setBoardSlug] = useState(fixedBoardSlug || "all");
  const [postType, setPostType] = useState<string>(fixedType || "all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "last_date" | "views">("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialPosts.filter((p) => {
      if (boardSlug !== "all" && p.boardSlug !== boardSlug) return false;
      if (postType !== "all" && p.type !== postType) return false;
      if (statusFilter !== "all" && p.examStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.advtNumber || "").toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "views") return b.viewCount - a.viewCount;
      if (sortBy === "last_date") {
        const da = a.lastDate ? new Date(a.lastDate).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.lastDate ? new Date(b.lastDate).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      return (
        new Date(b.publishedAt || b.createdAt).getTime() -
        new Date(a.publishedAt || a.createdAt).getTime()
      );
    });
  }, [initialPosts, boardSlug, postType, statusFilter, query, sortBy]);

  return (
    <div className="space-y-6">
      {/* Filter Controls Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by post name, notification no., subject, or department..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by exam status"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="extended">Date Extended</option>
              <option value="closing_soon">Closing Soon</option>
              <option value="upcoming">Upcoming</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort results"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="newest">Newest First</option>
              <option value="last_date">Closest Deadline</option>
              <option value="views">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Board Pills */}
        {!fixedBoardSlug && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Filter className="h-3 w-3" /> Board:
            </span>
            <button
              type="button"
              onClick={() => setBoardSlug("all")}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                boardSlug === "all"
                  ? "bg-slate-900 text-white dark:bg-blue-600"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              All Boards
            </button>
            {boards.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardSlug(b.slug)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  boardSlug === b.slug
                    ? "bg-slate-900 text-white dark:bg-blue-600"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {b.shortName}
              </button>
            ))}
          </div>
        )}

        {/* Type Pills */}
        {!fixedType && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Type:
            </span>
            <button
              type="button"
              onClick={() => setPostType("all")}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                postType === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              All Content
            </button>
            {(Object.keys(POST_TYPE_META) as PostType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPostType(t)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  postType === t
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {POST_TYPE_META[t].label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>
          Showing {filtered.length} {filtered.length === 1 ? "resource" : "resources"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-12 text-center dark:border-slate-700 dark:bg-slate-900/60">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No matching posts found.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              if (!fixedBoardSlug) setBoardSlug("all");
              if (!fixedType) setPostType("all");
              setStatusFilter("all");
            }}
            className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
