import Link from "next/link";
import { ArrowUpRight, CalendarClock, FileText, Paperclip } from "lucide-react";
import type { Post } from "@/lib/types";
import { EXAM_STATUS_META, formatDateIN, getPostHref, POST_TYPE_META } from "@/lib/utils";

export function PostCard({ post }: { post: Post }) {
  const typeMeta = POST_TYPE_META[post.type];
  const statusMeta = EXAM_STATUS_META[post.examStatus || "active"];

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-blue-500/60">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white dark:bg-blue-600">
              {post.boardShortName || "J&K"}
            </span>
            <span className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${typeMeta.badgeClass}`}>
              {typeMeta.label}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.pillClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
        </div>

        <Link href={getPostHref(post.slug)} className="block">
          <h3 className="font-[family-name:var(--font-jakarta)] text-base font-bold leading-snug text-slate-900 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400 line-clamp-2">
            {post.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {post.excerpt}
        </p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            {post.lastDate ? (
              <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                <CalendarClock className="h-3.5 w-3.5" />
                Last: {formatDateIN(post.lastDate)}
              </span>
            ) : (
              <span>{formatDateIN(post.publishedAt || post.createdAt)}</span>
            )}

            {post.attachments.length > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                <Paperclip className="h-3.5 w-3.5" />
                {post.attachments.length} {post.attachments.length === 1 ? "PDF / File" : "Files"}
              </span>
            )}

            {post.vacancies && (
              <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                <FileText className="h-3.5 w-3.5 text-blue-500" />
                {post.vacancies}
              </span>
            )}
          </div>

          <Link
            href={getPostHref(post.slug)}
            className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Open <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
