import Link from "next/link";
import { ArrowUpRight, Calendar, FileText } from "lucide-react";
import type { Post } from "@/lib/types";
import { EXAM_STATUS_META, formatDateIN, getPostHref, POST_TYPE_META } from "@/lib/utils";

export function PostCard({ post }: { post: Post }) {
  const typeMeta = POST_TYPE_META[post.type];
  const statusMeta = EXAM_STATUS_META[post.examStatus || "active"];

  return (
    <article className="hairline-card group relative flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-500/40">
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
          <div className="flex items-center gap-2 text-[var(--muted)]">
            <span className="font-bold tracking-wide text-[var(--ink)]">
              {post.boardShortName || "J&K"}
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span>{typeMeta.label}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted)]">
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
        </div>

        <Link href={getPostHref(post.slug)} className="mt-3 block">
          <h3 className="font-[family-name:var(--font-jakarta)] text-[15px] font-bold leading-snug tracking-tight text-[var(--ink)] transition group-hover:text-blue-600 dark:group-hover:text-blue-400 line-clamp-2">
            {post.title}
          </h3>
        </Link>

        <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)] line-clamp-2">
          {post.excerpt}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-3.5 text-xs tabular-nums text-[var(--muted)]">
        <div className="flex items-center gap-3">
          {post.lastDate ? (
            <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateIN(post.lastDate)}
            </span>
          ) : (
            <span>{formatDateIN(post.publishedAt || post.createdAt)}</span>
          )}

          {post.attachments.length > 0 && (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
              <FileText className="h-3.5 w-3.5" />
              {post.attachments.length} PDF
            </span>
          )}
        </div>

        <Link
          href={getPostHref(post.slug)}
          className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] transition group-hover:text-blue-600 dark:group-hover:text-blue-400"
        >
          Read <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
