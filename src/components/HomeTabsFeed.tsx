"use client";

import { useMemo, useState } from "react";
import type { Post } from "@/lib/types";
import { PostCard } from "./PostCard";

const FEED_TABS = [
  { key: "all", label: "All Updates" },
  { key: "notification", label: "Notifications" },
  { key: "syllabus", label: "Syllabuses" },
  { key: "study_material", label: "Study Material" },
  { key: "pyq", label: "Previous Papers" },
  { key: "result_key", label: "Results & Keys" },
] as const;

export function HomeTabsFeed({ posts }: { posts: Post[] }) {
  const [tab, setTab] = useState<(typeof FEED_TABS)[number]["key"]>("all");

  const visible = useMemo(() => {
    const filtered = posts.filter((p) => {
      if (tab === "all") return true;
      if (tab === "result_key") return p.type === "result" || p.type === "answer_key" || p.type === "admit_card";
      return p.type === tab;
    });
    return filtered.slice(0, 6);
  }, [posts, tab]);

  return (
    <div>
      <div className="no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        {FEED_TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                active
                  ? "bg-[var(--ink)] font-semibold text-white dark:bg-[var(--accent)]"
                  : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
