import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Send,
  Trophy,
} from "lucide-react";
import { getDbRepository } from "@/lib/db";
import { buildHomeJsonLd } from "@/lib/seo";
import { EXAM_STATUS_META, formatDateIN, getPostHref } from "@/lib/utils";
import { HomeHeroSearch } from "@/components/HomeHeroSearch";
import { HomeTabsFeed } from "@/components/HomeTabsFeed";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const repo = getDbRepository();
  const [boards, allPosts, notifications, syllabuses, studyMaterials, mockTests] =
    await Promise.all([
      repo.listBoards(),
      repo.listPosts({ status: "published", limit: 24 }),
      repo.listPosts({ status: "published", type: "notification", limit: 4 }),
      repo.listPosts({ status: "published", type: "syllabus", limit: 4 }),
      repo.listPosts({ status: "published", type: "study_material", limit: 3 }),
      repo.listMockTests(),
    ]);

  const jsonLd = buildHomeJsonLd(boards);

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Editorial Hero + Priority Live Desk */}
      <section className="relative overflow-hidden pb-12 pt-8 sm:pb-16 sm:pt-14">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 lg:grid-cols-[1.22fr_0.95fr] lg:items-center">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-[var(--ink-2)] shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              Jammu &amp; Kashmir Unified Exam Portal
            </div>

            <h1 className="jk-h1 mt-5">
              Clarity for Every{" "}
              <span className="bg-gradient-to-r from-[#0057ff] via-[#0284c7] to-[#0ea5e9] bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-300 dark:to-cyan-300">
                J&amp;K Exam.
              </span>
            </h1>

            <p className="jk-lead mt-4 max-w-xl">
              Official job notifications, post-wise syllabuses, verified PDFs, study notes, and exam-level mock tests across{" "}
              <span className="font-semibold text-[var(--ink)]">
                JKSSB, JKBOPEE, JKPSC/JKAS, J&amp;K High Court &amp; Universities
              </span>
              .
            </p>

            <HomeHeroSearch />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/notifications"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:hover:bg-[var(--accent-hover)]"
              >
                Explore Notifications <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/syllabus"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)]"
              >
                Syllabus &amp; Trackers
              </Link>
            </div>
          </div>

          {/* Right Frosted Priority Notices Card */}
          <aside className="jk-hero-card min-w-0 p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <div>
                <div className="jk-eyebrow">Priority Bulletin</div>
                <h2 className="jk-h3 mt-1">Active Notices &amp; Deadlines</h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" /> Verified
              </span>
            </div>

            <div className="divide-y divide-[var(--line)]">
              {notifications.map((n) => {
                const statusMeta = EXAM_STATUS_META[n.examStatus || "active"];
                return (
                  <Link
                    key={n.id}
                    href={getPostHref(n.slug)}
                    className="group flex items-start justify-between gap-3 py-3.5 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-[var(--ink)]">
                          {n.boardShortName}
                        </span>
                        <span className="text-[var(--subtle)]">/</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--muted)]">
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                        {n.lastDate && (
                          <>
                            <span className="text-[var(--subtle)]">·</span>
                            <span className="font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                              {formatDateIN(n.lastDate)}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-[13px] font-medium leading-snug text-[var(--ink)] transition group-hover:text-[var(--accent)]">
                        {n.title}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-1.5 h-4 w-4 shrink-0 text-[var(--subtle)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                  </Link>
                );
              })}
            </div>

            <div className="jk-meta mt-2 flex items-center justify-between border-t border-[var(--line)] pt-3.5">
              <span>Official circulars &amp; PDFs</span>
              <Link
                href="/notifications"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                All notifications →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Exam Authorities — Horizontal Touch Swipe on Mobile, Clean Grid on Desktop */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <span className="jk-eyebrow">Authorities</span>
            <h2 className="jk-h2 mt-1">Browse by Exam Board</h2>
          </div>
          <Link
            href="/boards"
            className="shrink-0 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            All 6 Boards →
          </Link>
        </div>

        <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-3">
          {boards.map((board) => {
            const count = board.postCount || 0;
            return (
              <Link
                key={board.id}
                href={`/boards/${board.slug}`}
                className="jk-card group relative min-w-[78vw] snap-start overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--line-strong)] sm:min-w-[300px] md:min-w-0"
              >
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{ backgroundColor: board.accentColor }}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="jk-h3 transition group-hover:text-[var(--accent)]">
                    {board.shortName}
                  </span>
                  <span className="jk-meta rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5">
                    {count} {count === 1 ? "Resource" : "Resources"}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs font-medium text-[var(--muted)]">
                  {board.name}
                </p>
                <p className="jk-body mt-3 line-clamp-2">
                  {board.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs font-semibold text-[var(--ink)] transition group-hover:text-[var(--accent)]">
                  <span>Open Portal</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Tabbed Updates Feed */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="jk-eyebrow">Latest Releases</span>
            <h2 className="jk-h2 mt-1">
              Notifications, Syllabuses &amp; Study Material
            </h2>
          </div>
          <Link
            href="/search"
            className="text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Explore full archive →
          </Link>
        </div>

        <HomeTabsFeed posts={allPosts} />
      </section>

      {/* Preparation Toolkit Bento */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-5 lg:grid-cols-3">
          <Link
            href="/syllabus"
            className="jk-card group flex min-w-0 flex-col justify-between p-6 transition hover:border-[var(--line-strong)]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-blue-600/10 text-[var(--accent)]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="jk-h3 mt-4">Interactive Syllabus Trackers</h3>
              <p className="jk-body mt-2">
                Check off topics across JKSSB Patwari, FAA, Junior Assistant, JKAS &amp; JKBOPEE — progress saves right in your device.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {syllabuses.slice(0, 2).map((s) => (
                <div key={s.id} className="truncate text-xs font-medium text-[var(--ink)] group-hover:text-[var(--accent)]">
                  · {s.title}
                </div>
              ))}
            </div>
          </Link>

          <Link
            href="/study-material"
            className="jk-card group flex min-w-0 flex-col justify-between p-6 transition hover:border-[var(--line-strong)]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-emerald-600/10 text-emerald-600 dark:text-emerald-400">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="jk-h3 mt-4">High-Yield Notes &amp; PDFs</h3>
              <p className="jk-body mt-2">
                20 Districts of J&amp;K, Rivers, Ramsar Wetlands, Reorganisation Act 2019 &amp; Previous Year Solved Compendiums.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {studyMaterials.slice(0, 2).map((m) => (
                <div key={m.id} className="truncate text-xs font-medium text-[var(--ink)] group-hover:text-emerald-600">
                  · {m.title}
                </div>
              ))}
            </div>
          </Link>

          <Link
            href="/mock-tests"
            className="jk-card group flex min-w-0 flex-col justify-between p-6 transition hover:border-[var(--line-strong)]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-sky-600/10 text-sky-600 dark:text-sky-400">
                <Trophy className="h-5 w-5" />
              </div>
              <h3 className="jk-h3 mt-4">CBT &amp; OMR Mock Simulator</h3>
              <p className="jk-body mt-2">
                Practice with real countdown timers, review flagging, instant scorecards &amp; -0.25 / -0.33 negative marking calibration.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {mockTests.slice(0, 2).map((t) => (
                <div key={t.id} className="truncate text-xs font-medium text-[var(--ink)] group-hover:text-sky-600 dark:group-hover:text-sky-400">
                  · {t.title}
                </div>
              ))}
            </div>
          </Link>
        </div>
      </section>

      {/* Student Telegram Community Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-8">
        <div className="relative overflow-hidden rounded-[22px] bg-[#0b1220] p-7 text-white shadow-xl sm:p-10 dark:border dark:border-white/10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="relative grid items-center gap-6 lg:grid-cols-[1.5fr_0.7fr]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sky-400">
                Instant Student Broadcasts
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight sm:text-3xl">
                Get Official J&amp;K PDFs &amp; Date Extensions on Telegram.
              </h2>
              <p className="mt-2.5 max-w-xl text-sm font-normal leading-relaxed text-slate-300">
                Receive verified recruitment notices, admit card releases, answer keys, and syllabus updates for JKSSB, JKBOPEE, JKPSC, High Court &amp; J&amp;K Universities directly on your phone.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a
                href="https://t.me/jkexamhub"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#0b1220] transition hover:bg-sky-50"
              >
                <Send className="h-3.5 w-3.5 text-[#0057ff]" /> Join @jkexamhub
              </a>
              <Link
                href="/notifications"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Browse Alerts
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
