"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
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
      <div className="jk-hero-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--subtle)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by post name, notification no., subject, or department..."
              className="w-full rounded-[14px] border border-[var(--line)] bg-[var(--surface)] py-2.5 pl-10 pr-9 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--subtle)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="flex-1 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] outline-none sm:flex-none"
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
              className="flex-1 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] outline-none sm:flex-none"
            >
              <option value="newest">Newest First</option>
              <option value="last_date">Closest Deadline</option>
              <option value="views">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Mobile Swipeable Board Pills */}
        {!fixedBoardSlug && (
          <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setBoardSlug("all")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                boardSlug === "all"
                  ? "bg-[var(--ink)] font-semibold text-white dark:bg-[var(--accent)]"
                  : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]"
              }`}
            >
              All Boards
            </button>
            {boards.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardSlug(b.slug)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  boardSlug === b.slug
                    ? "bg-[var(--ink)] font-semibold text-white dark:bg-[var(--accent)]"
                    : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]"
                }`}
              >
                {b.shortName}
              </button>
            ))}
          </div>
        )}

        {/* Mobile Swipeable Type Pills */}
        {!fixedType && (
          <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setPostType("all")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                postType === "all"
                  ? "bg-[var(--accent)] font-semibold text-white"
                  : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]"
              }`}
            >
              All Types
            </button>
            {(Object.keys(POST_TYPE_META) as PostType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPostType(t)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  postType === t
                    ? "bg-[var(--accent)] font-semibold text-white"
                    : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]"
                }`}
              >
                {POST_TYPE_META[t].label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="jk-meta">
        Showing {filtered.length} {filtered.length === 1 ? "resource" : "resources"}
      </div>

      {filtered.length === 0 ? (
        <div className="jk-card p-12 text-center">
          <p className="text-sm font-semibold text-[var(--ink)]">
            No matching resources found.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              if (!fixedBoardSlug) setBoardSlug("all");
              if (!fixedType) setPostType("all");
              setStatusFilter("all");
            }}
            className="mt-3 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
