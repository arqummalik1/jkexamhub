import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  HelpCircle,
  ShieldCheck,
  User,
} from "lucide-react";
import { getDbRepository } from "@/lib/db";
import { getSiteUrl } from "@/lib/env";
import { buildPostJsonLd } from "@/lib/seo";
import {
  estimateReadingMinutes,
  EXAM_STATUS_META,
  extractHeadingsFromHtml,
  formatDateIN,
  getPostHref,
  getPublicAuthorName,
  injectHeadingIds,
  POST_TYPE_META,
} from "@/lib/utils";
import { AttachmentHub } from "@/components/AttachmentHub";
import { PostCard } from "@/components/PostCard";
import { PostViewTracker } from "@/components/PostViewTracker";
import { PublicShell } from "@/components/PublicShell";
import { ShareButtons } from "@/components/ShareButtons";
import { SyllabusTracker } from "@/components/SyllabusTracker";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = getDbRepository();
  const post = await repo.getPostBySlug(slug);
  if (!post || post.status !== "published") {
    return { title: "Post Not Found" };
  }

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${getPostHref(post.slug)}`;
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const ogImage = post.coverImage?.startsWith("http")
    ? post.coverImage
    : `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&board=${encodeURIComponent(
        post.boardShortName || "JKExamHub"
      )}&type=${encodeURIComponent(POST_TYPE_META[post.type].label)}`;

  return {
    title,
    description,
    keywords: post.seoKeywords || post.tags.join(", "),
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      publishedTime: post.publishedAt || post.createdAt,
      modifiedTime: post.updatedAt,
      authors: [getPublicAuthorName(post.authorName)],
      section: post.category,
      tags: post.tags,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getDbRepository();
  const post = await repo.getPostBySlug(slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  const related = (
    await repo.listPosts({
      status: "published",
      boardSlug: post.boardSlug,
      limit: 5,
    })
  )
    .filter((p) => p.id !== post.id)
    .slice(0, 3);

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}${getPostHref(post.slug)}`;
  const typeMeta = POST_TYPE_META[post.type];
  const statusMeta = EXAM_STATUS_META[post.examStatus || "active"];
  const publicAuthor = getPublicAuthorName(post.authorName);
  const enhancedHtml = injectHeadingIds(post.contentHtml);
  const tocItems = [
    ...(post.keyDates.length > 0 ? [{ id: "key-dates", text: "Important Dates" }] : []),
    ...(post.attachments.length > 0
      ? [{ id: "downloads-and-attachments", text: "Downloads & Official PDFs" }]
      : []),
    ...(post.syllabusSections.length > 0
      ? [{ id: "interactive-syllabus-tracker", text: "Syllabus Topic Tracker" }]
      : []),
    ...extractHeadingsFromHtml(enhancedHtml),
    ...(post.tables.length > 0 ? [{ id: "structured-tables", text: "Detailed Tables" }] : []),
    ...(post.faqs.length > 0 ? [{ id: "faqs", text: "Frequently Asked Questions" }] : []),
  ];

  const readMins = estimateReadingMinutes(enhancedHtml);
  const jsonLd = buildPostJsonLd({ ...post, authorName: publicAuthor });

  const infoCards = [
    { label: "Authority", value: post.boardShortName || post.boardName },
    { label: "Reference No.", value: post.advtNumber },
    { label: "Vacancies", value: post.vacancies },
    { label: "Qualification", value: post.qualification },
    { label: "Age Limit", value: post.ageLimit },
    { label: "Application Fee", value: post.applicationFee },
    { label: "Pay Scale", value: post.salary },
    { label: "Last Date", value: post.lastDate ? formatDateIN(post.lastDate) : null },
  ].filter((c) => Boolean(c.value));

  return (
    <PublicShell>
      <PostViewTracker slug={post.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article id="top" className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
          <span>/</span>
          <Link href={`/boards/${post.boardSlug}`} className="hover:text-[var(--accent)]">
            {post.boardShortName}
          </Link>
          <span>/</span>
          <Link href={typeMeta.routePrefix} className="hover:text-[var(--accent)]">
            {typeMeta.label}
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-[var(--ink)] max-w-[220px] sm:max-w-md">
            {post.title}
          </span>
        </nav>

        {/* Editorial Hero Header */}
        <header className="jk-hero-card p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href={`/boards/${post.boardSlug}`}
              className="rounded-full bg-[var(--ink)] px-3 py-1 font-semibold text-white dark:bg-[var(--accent)]"
            >
              {post.boardShortName}
            </Link>
            <span className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 font-medium text-[var(--muted)]">
              {typeMeta.label} · {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 font-medium text-[var(--ink)]">
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
              {statusMeta.label}
            </span>
          </div>

          <h1 className="jk-h1-sub mt-4">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="jk-lead mt-3 max-w-3xl">
              {post.subtitle}
            </p>
          )}

          {/* Author & Trust Metadata */}
          <div className="jk-meta mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <User className="h-3.5 w-3.5 text-[var(--accent)]" /> {publicAuthor}
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Updated {formatDateIN(post.updatedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {readMins} min read
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {post.viewCount + 1} views
              </span>
            </div>

            <ShareButtons title={post.title} url={canonicalUrl} />
          </div>
        </header>

        {/* Two-Column Body + Sticky Rail */}
        <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            {post.coverImage && (
              <div className="jk-card overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="max-h-[340px] w-full object-cover"
                />
              </div>
            )}

            {/* At a Glance Grid */}
            {infoCards.length > 0 && (
              <section className="jk-card p-5 sm:p-6">
                <h2 className="jk-h3 mb-4">
                  Exam &amp; Notification Snapshot
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {infoCards.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[14px] border border-[var(--line)] bg-[var(--surface-subtle)]/75 px-4 py-3"
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        {item.label}
                      </div>
                      <div className="mt-1 text-sm font-semibold tabular-nums text-[var(--ink)]">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Dates */}
            {post.keyDates.length > 0 && (
              <section id="key-dates" className="jk-card p-5 sm:p-6">
                <h2 className="jk-h3 mb-4 flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[var(--accent)]" /> Important Dates
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--line)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                        <th className="py-2.5 pr-4">Event</th>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {post.keyDates.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-3 pr-4 font-semibold text-[var(--ink)]">
                            {row.label}
                          </td>
                          <td className="py-3 pr-4 font-semibold tabular-nums text-[var(--accent)]">
                            {row.date}
                          </td>
                          <td className="py-3 text-xs text-[var(--muted)]">{row.note || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Downloadable Materials & Attachments */}
            <AttachmentHub attachments={post.attachments} />

            {/* Interactive Syllabus Progress Tracker */}
            <SyllabusTracker slug={post.slug} sections={post.syllabusSections} />

            {/* Editorial Rich Content */}
            <section className="jk-card p-5 sm:p-8">
              <div
                className="jk-prose"
                dangerouslySetInnerHTML={{ __html: enhancedHtml }}
              />
            </section>

            {/* Gallery Images */}
            {post.galleryImages.length > 0 && (
              <section className="jk-card p-5 sm:p-6">
                <h2 className="jk-h3 mb-4">
                  Reference Diagrams &amp; Notice Images
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {post.galleryImages.map((img, i) => (
                    <figure
                      key={i}
                      className="overflow-hidden rounded-[14px] border border-[var(--line)]"
                    >
                      <img src={img.url} alt={img.alt} className="w-full object-cover" />
                      {img.caption && (
                        <figcaption className="bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--muted)]">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Structured Tables */}
            {post.tables.length > 0 && (
              <section id="structured-tables" className="space-y-5">
                {post.tables.map((tbl, tIdx) => (
                  <div key={tIdx} className="jk-card p-5 sm:p-6">
                    <h3 className="jk-h3 mb-3">
                      {tbl.title}
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[var(--line)] bg-[var(--surface-subtle)]/70 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                            {tbl.columns.map((col, cIdx) => (
                              <th key={cIdx} className="px-3.5 py-2.5">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--line)]">
                          {tbl.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-3.5 py-3 ${
                                    cIdx === 0
                                      ? "font-semibold text-[var(--ink)]"
                                      : "text-[var(--ink-2)]"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* FAQ Section */}
            {post.faqs.length > 0 && (
              <section id="faqs" className="jk-card p-5 sm:p-6">
                <h2 className="jk-h3 mb-4 flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-[var(--accent)]" /> Frequently Asked Questions
                </h2>
                <div className="space-y-2.5">
                  {post.faqs.map((faq, idx) => (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="rounded-[14px] border border-[var(--line)] bg-[var(--surface-subtle)]/55 p-4"
                    >
                      <summary className="cursor-pointer text-sm font-semibold text-[var(--ink)]">
                        {faq.question}
                      </summary>
                      <p className="jk-body mt-2">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Tags & Bottom Navigation */}
            <div className="jk-card flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-[var(--line)] bg-[var(--surface-subtle)]/75 px-3 py-1 text-xs font-medium text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
              <Link
                href={typeMeta.routePrefix}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All {typeMeta.plural}
              </Link>
            </div>
          </div>

          {/* Sticky Right Rail */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            {(post.applyUrl || post.officialUrl) && (
              <div className="rounded-[22px] bg-[#0b1220] p-5 text-white shadow-lg dark:border dark:border-white/10">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-sky-400">
                  <ShieldCheck className="h-4 w-4" /> Official Source
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Always cross-check advertisement numbers &amp; dates on the official {post.boardShortName} portal.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {post.applyUrl && (
                    <a
                      href={post.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1220] hover:bg-sky-50"
                    >
                      Official Portal <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {post.officialUrl && post.officialUrl !== post.applyUrl && (
                    <a
                      href={post.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      Official Notice Link <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {tocItems.length > 0 && (
              <div className="jk-hero-card p-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  On This Page
                </div>
                <ul className="mt-3 space-y-1.5">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-[10px] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-2)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-[var(--line)] pt-3">
                  <a
                    href="#top"
                    className="text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    ↑ Back to top
                  </a>
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="jk-h2 mb-5">
              More from {post.boardShortName}
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {related.map((r) => (
                <PostCard key={r.id} post={r} />
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicShell>
  );
}
