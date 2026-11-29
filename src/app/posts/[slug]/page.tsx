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
      authors: [post.authorName],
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
  const jsonLd = buildPostJsonLd(post);

  const infoCards = [
    { label: "Board / Authority", value: post.boardShortName || post.boardName },
    { label: "Advertisement No.", value: post.advtNumber },
    { label: "Total Vacancies", value: post.vacancies },
    { label: "Qualification", value: post.qualification },
    { label: "Age Limit", value: post.ageLimit },
    { label: "Application Fee", value: post.applicationFee },
    { label: "Pay Scale / Salary", value: post.salary },
    { label: "Last Date", value: post.lastDate ? formatDateIN(post.lastDate) : null },
  ].filter((c) => Boolean(c.value));

  return (
    <PublicShell>
      <PostViewTracker slug={post.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <span>/</span>
          <Link href={`/boards/${post.boardSlug}`} className="hover:text-blue-600">
            {post.boardShortName}
          </Link>
          <span>/</span>
          <Link href={typeMeta.routePrefix} className="hover:text-blue-600">
            {typeMeta.label}
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-slate-700 dark:text-slate-200 max-w-xs sm:max-w-md">
            {post.title}
          </span>
        </nav>

        {/* Hero Header */}
        <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/boards/${post.boardSlug}`}
              className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white dark:bg-blue-600"
            >
              {post.boardShortName}
            </Link>
            <span className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${typeMeta.badgeClass}`}>
              {typeMeta.label} · {post.category}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${statusMeta.pillClass}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
              {statusMeta.label}
            </span>
          </div>

          <h1 className="mt-4 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl sm:leading-tight dark:text-white">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {post.subtitle}
            </p>
          )}

          {/* Author & Trust Metadata Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <User className="h-3.5 w-3.5 text-blue-600" /> {post.authorName}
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

        {/* Two-Column Body + Sticky Right Rail */}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            {/* Cover Image */}
            {post.coverImage && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="max-h-[380px] w-full object-cover"
                />
              </div>
            )}

            {/* At a Glance Grid */}
            {infoCards.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                  Exam &amp; Notification Snapshot
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {infoCards.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </div>
                      <div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Dates */}
            {post.keyDates.length > 0 && (
              <section
                id="key-dates"
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                  <CalendarClock className="h-5 w-5 text-blue-600" /> Important Dates
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                        <th className="py-2.5 pr-4">Event</th>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {post.keyDates.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-slate-100">
                            {row.label}
                          </td>
                          <td className="py-3 pr-4 font-bold text-blue-600 dark:text-blue-400">
                            {row.date}
                          </td>
                          <td className="py-3 text-xs text-slate-500">{row.note || "—"}</td>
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

            {/* Editorial Rich Article Content */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div
                className="jk-prose"
                dangerouslySetInnerHTML={{ __html: enhancedHtml }}
              />
            </section>

            {/* Gallery Images (if multiple attached) */}
            {post.galleryImages.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                  Reference Diagrams &amp; Notice Images
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {post.galleryImages.map((img, i) => (
                    <figure
                      key={i}
                      className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
                    >
                      <img src={img.url} alt={img.alt} className="w-full object-cover" />
                      {img.caption && (
                        <figcaption className="bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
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
                  <div
                    key={tIdx}
                    className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <h3 className="mb-3 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                      {tbl.title}
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                            {tbl.columns.map((col, cIdx) => (
                              <th key={cIdx} className="px-3.5 py-2.5">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {tbl.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-3.5 py-3 ${
                                    cIdx === 0
                                      ? "font-semibold text-slate-900 dark:text-slate-100"
                                      : "text-slate-600 dark:text-slate-300"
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
              <section
                id="faqs"
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white">
                  <HelpCircle className="h-5 w-5 text-blue-600" /> Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {post.faqs.map((faq, idx) => (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                      <summary className="cursor-pointer font-semibold text-sm text-slate-900 dark:text-white">
                        {faq.question}
                      </summary>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Tags & Bottom Back Link */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
              <Link
                href={typeMeta.routePrefix}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All {typeMeta.plural}
              </Link>
            </div>
          </div>

          {/* Sticky Right Rail */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            {/* Official Portal Quick Actions */}
            {(post.applyUrl || post.officialUrl) && (
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-md">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100">
                  <ShieldCheck className="h-4 w-4" /> Official Source Verification
                </div>
                <p className="mt-2 text-sm font-medium text-blue-50">
                  Always verify final item numbers &amp; instructions on the official {post.boardShortName} website.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {post.applyUrl && (
                    <a
                      href={post.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-slate-900 hover:bg-blue-50"
                    >
                      Apply / Official Portal <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                  {post.officialUrl && post.officialUrl !== post.applyUrl && (
                    <a
                      href={post.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
                    >
                      Official Board Notices <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* On This Page TOC */}
            {tocItems.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  On This Page
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <a
                    href="#top"
                    className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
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
            <h2 className="mb-5 font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white">
              More from {post.boardShortName}
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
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
