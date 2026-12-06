import Link from "next/link";
import { ArrowUpRight, Calendar, FileText } from "lucide-react";
import type { Post } from "@/lib/types";
import { EXAM_STATUS_META, formatDateIN, getPostHref, POST_TYPE_META } from "@/lib/utils";

export function PostCard({ post }: { post: Post }) {
  const typeMeta = POST_TYPE_META[post.type];
  const statusMeta = EXAM_STATUS_META[post.examStatus || "active"];

  return (
    <article className="jk-card group relative flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--line-strong)]">
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-[var(--muted)]">
            <span className="font-semibold tracking-wide text-[var(--ink)]">
              {post.boardShortName || "J&K"}
            </span>
            <span className="text-[var(--subtle)]">/</span>
            <span className="font-medium">{typeMeta.label}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--muted)]">
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
        </div>

        <Link href={getPostHref(post.slug)} className="mt-3 block">
          <h3 className="jk-h3 line-clamp-2 transition group-hover:text-[var(--accent)]">
            {post.title}
          </h3>
        </Link>

        <p className="jk-body mt-2 line-clamp-2">
          {post.excerpt}
        </p>
      </div>

      <div className="jk-meta mt-5 flex items-center justify-between border-t border-[var(--line)] pt-3.5">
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
          className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] transition group-hover:text-[var(--accent)]"
        >
          Read <ArrowUpRight className="h-3.5 w-3.5 text-[var(--subtle)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
        </Link>
      </div>
    </article>
  );
}
