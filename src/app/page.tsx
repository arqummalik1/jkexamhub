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
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[var(--muted)] shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Jammu &amp; Kashmir Unified Exam Portal
            </div>

            <h1 className="mt-5 font-[family-name:var(--font-jakarta)] text-[2.25rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-[var(--ink)] sm:text-[3.35rem]">
              Clarity for Every{" "}
              <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-300 dark:to-indigo-400">
                J&amp;K Exam.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--muted)] sm:text-[17px]">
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
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Explore Notifications <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/syllabus"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-xs font-bold text-[var(--ink)] transition hover:border-blue-500/50"
              >
                Syllabus &amp; Trackers
              </Link>
            </div>
          </div>

          {/* Right Frosted Priority Notices Card */}
          <aside className="glass-panel min-w-0 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Priority Bulletin
                </div>
                <h2 className="mt-0.5 font-[family-name:var(--font-jakarta)] text-base font-extrabold text-[var(--ink)]">
                  Active Notices &amp; Deadlines
                </h2>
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
                        <span className="font-bold text-[var(--ink)]">
                          {n.boardShortName}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--muted)]">
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                        {n.lastDate && (
                          <>
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                            <span className="font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                              {formatDateIN(n.lastDate)}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-[13px] font-semibold leading-snug text-[var(--ink)] transition group-hover:text-blue-600 dark:group-hover:text-blue-400 line-clamp-2">
                        {n.title}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-1.5 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-3.5 text-xs">
              <span className="text-[var(--muted)]">Official circulars &amp; PDFs</span>
              <Link
                href="/notifications"
                className="font-bold text-blue-600 hover:underline dark:text-blue-400"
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
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Authorities
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
              Browse by Exam Board
            </h2>
          </div>
          <Link
            href="/boards"
            className="shrink-0 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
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
                className="hairline-card group relative min-w-[78vw] snap-start overflow-hidden rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 sm:min-w-[300px] md:min-w-0"
              >
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{ backgroundColor: board.accentColor }}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-jakarta)] text-base font-extrabold tracking-tight text-[var(--ink)] group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {board.shortName}
                  </span>
                  <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--muted)]">
                    {count} {count === 1 ? "Resource" : "Resources"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--muted)] line-clamp-1">
                  {board.name}
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-[var(--muted)] line-clamp-2">
                  {board.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs font-semibold text-[var(--ink)] group-hover:text-blue-600 dark:group-hover:text-blue-400">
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
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Latest Releases
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
              Notifications, Syllabuses &amp; Study Material
            </h2>
          </div>
          <Link
            href="/search"
            className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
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
            className="hairline-card group flex min-w-0 flex-col justify-between rounded-3xl p-6 transition hover:border-blue-500/40"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-[var(--ink)]">
                Interactive Syllabus Trackers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Check off topics across JKSSB Patwari, FAA, Junior Assistant, JKAS &amp; JKBOPEE — progress saves right in your device.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {syllabuses.slice(0, 2).map((s) => (
                <div key={s.id} className="truncate text-xs font-semibold text-[var(--ink)] group-hover:text-blue-600">
                  · {s.title}
                </div>
              ))}
            </div>
          </Link>

          <Link
            href="/study-material"
            className="hairline-card group flex min-w-0 flex-col justify-between rounded-3xl p-6 transition hover:border-blue-500/40"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-[var(--ink)]">
                High-Yield Notes &amp; PDFs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                20 Districts of J&amp;K, Rivers, Ramsar Wetlands, Reorganisation Act 2019 &amp; Previous Year Solved Compendiums.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {studyMaterials.slice(0, 2).map((m) => (
                <div key={m.id} className="truncate text-xs font-semibold text-[var(--ink)] group-hover:text-emerald-600">
                  · {m.title}
                </div>
              ))}
            </div>
          </Link>

          <Link
            href="/mock-tests"
            className="hairline-card group flex min-w-0 flex-col justify-between rounded-3xl p-6 transition hover:border-blue-500/40"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
                <Trophy className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-[var(--ink)]">
                CBT &amp; OMR Mock Simulator
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Practice with real countdown timers, review flagging, instant scorecards &amp; -0.25 / -0.33 negative marking calibration.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {mockTests.slice(0, 2).map((t) => (
                <div key={t.id} className="truncate text-xs font-semibold text-[var(--ink)] group-hover:text-indigo-600">
                  · {t.title}
                </div>
              ))}
            </div>
          </Link>
        </div>
      </section>

      {/* Student Telegram Community Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-8">
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-7 text-white shadow-xl sm:p-10 dark:border dark:border-white/10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-600/30 blur-3xl" />
          <div className="relative grid items-center gap-6 lg:grid-cols-[1.5fr_0.7fr]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-400">
                Instant Student Broadcasts
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight sm:text-3xl">
                Get Official J&amp;K PDFs &amp; Date Extensions on Telegram.
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300">
                Receive verified recruitment notices, admit card releases, answer keys, and syllabus updates for JKSSB, JKBOPEE, JKPSC, High Court &amp; J&amp;K Universities directly on your phone.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a
                href="https://t.me/jkexamhub"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-blue-50"
              >
                <Send className="h-3.5 w-3.5 text-blue-600" /> Join @jkexamhub
              </a>
              <Link
                href="/notifications"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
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
