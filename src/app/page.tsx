import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  FileText,
  GraduationCap,
  Layers,
  Scale,
  Send,
  Sparkles,
  Stethoscope,
  Trophy,
} from "lucide-react";
import { getDbRepository } from "@/lib/db";
import { buildHomeJsonLd } from "@/lib/seo";
import { formatDateIN, getPostHref } from "@/lib/utils";
import { HomeHeroSearch } from "@/components/HomeHeroSearch";
import { PostCard } from "@/components/PostCard";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

const BOARD_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Building2,
  Stethoscope,
  Award,
  Scale,
  GraduationCap,
  Briefcase,
};

export default async function HomePage() {
  const repo = getDbRepository();
  const [boards, latestPosts, notifications, syllabuses, studyMaterials, mockTests] =
    await Promise.all([
      repo.listBoards(),
      repo.listPosts({ status: "published", limit: 9 }),
      repo.listPosts({ status: "published", type: "notification", limit: 4 }),
      repo.listPosts({ status: "published", type: "syllabus", limit: 4 }),
      repo.listPosts({ status: "published", type: "study_material", limit: 3 }),
      repo.listMockTests(),
    ]);

  const jsonLd = buildHomeJsonLd(boards);

  const studyHubCategories = [
    {
      title: "Notifications & Jobs",
      eyebrow: "LIVE RECRUITMENT",
      desc: "Active vacancy alerts, extended last dates, fees, eligibility tables & official PDF mirrors.",
      href: "/notifications",
      icon: Bell,
      countLabel: "Live Alerts",
    },
    {
      title: "Post-Wise Syllabuses",
      eyebrow: "INTERACTIVE TRACKER",
      desc: "Detailed marks distribution + browser-saved topic checklists for JKSSB, JKAS & BOPEE.",
      href: "/syllabus",
      icon: BookOpen,
      countLabel: "Syllabuses + PDF",
    },
    {
      title: "Study Notes & PDFs",
      eyebrow: "REVISION SHEETS",
      desc: "J&K Geography, Reorganisation Act 2019, History, Economy & downloadable PDF sheets.",
      href: "/study-material",
      icon: FileText,
      countLabel: "Free PDFs",
    },
    {
      title: "CBT / OMR Mock Tests",
      eyebrow: "NEGATIVE MARKING",
      desc: "Timed exam-calibrated mock simulator with -0.25 negative marking & detailed explanations.",
      href: "/mock-tests",
      icon: Trophy,
      countLabel: `${mockTests.length} Simulators`,
    },
    {
      title: "Previous Year Papers",
      eyebrow: "PYQ ARCHIVE",
      desc: "Solved JKSSB, JKPSC & High Court question booklets with official final answer keys.",
      href: "/previous-papers",
      icon: Layers,
      countLabel: "Solved Sets",
    },
    {
      title: "Results & Answer Keys",
      eyebrow: "MERIT & DV",
      desc: "Provisional merit lists, scorecards, document verification schedules & objection guides.",
      href: "/results",
      icon: FileCheck2,
      countLabel: "Merit Updates",
    },
  ];

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-blue-50/70 via-white to-[var(--bg)] pb-14 pt-10 sm:pt-14 dark:border-slate-800/80 dark:from-slate-900 dark:via-slate-950 dark:to-[var(--bg)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-[1.25fr_0.95fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              Jammu &amp; Kashmir Unified Exam Portal · 2026
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-jakarta)] text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.08] dark:text-white">
              Every J&amp;K Exam.{" "}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-400">
                One Verified Hub.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Official notifications, post-wise syllabuses, self-hosted PDF mirrors, study materials, and timed mock tests across{" "}
              <strong className="text-slate-900 dark:text-white">
                JKSSB, JKBOPEE, JKPSC/JKAS, J&amp;K High Court &amp; Universities
              </strong>
              .
            </p>

            <HomeHeroSearch />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/notifications"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Explore Active Notifications <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/syllabus"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Syllabus &amp; Progress Tracker
              </Link>
            </div>
          </div>

          {/* Right Live Deadline & Exam Desk Card */}
          <aside className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-xl shadow-blue-950/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Priority Desk
                </div>
                <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                  Active Notifications &amp; Deadlines
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {notifications.map((n) => (
                <Link
                  key={n.id}
                  href={getPostHref(n.slug)}
                  className="group flex items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-blue-500/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-blue-600">
                        {n.boardShortName}
                      </span>
                      {n.examStatus === "extended" && (
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                          Extended
                        </span>
                      )}
                      {n.lastDate && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          <CalendarClock className="h-3 w-3" /> {formatDateIN(n.lastDate)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 line-clamp-2">
                      {n.title}
                    </p>
                  </div>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
                </Link>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
              <span className="text-slate-500">Auto-synced every 30 min</span>
              <Link
                href="/notifications"
                className="font-bold text-blue-600 hover:underline dark:text-blue-400"
              >
                View all alerts →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* 6 Official Exam Authority Hubs */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Complete J&amp;K Coverage
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Browse by Recruitment &amp; Admission Board
            </h2>
          </div>
          <Link
            href="/boards"
            className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400"
          >
            All 6 Authority Portals →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => {
            const Icon = BOARD_ICON_MAP[board.iconName] || Building2;
            return (
              <Link
                key={board.id}
                href={`/boards/${board.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: board.accentColor }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {board.postCount || 0} {(board.postCount || 0) === 1 ? "Resource" : "Resources"}
                    </span>
                  </div>

                  <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {board.shortName}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">{board.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                    {board.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-blue-600 dark:border-slate-800 dark:text-blue-400">
                  <span>Open {board.shortName} Hub</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Latest Verified Releases */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Latest Releases &amp; PDFs
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Fresh Notifications, Syllabuses &amp; Study Material
            </h2>
          </div>
          <Link
            href="/search"
            className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400"
          >
            Search all resources →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* Study Hub Quick Explorer */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-7">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Preparation Workspace
          </span>
          <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Everything Organized by Exam Need
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {studyHubCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.href}
                href={cat.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {cat.eyebrow}
                  </span>
                  <span className="rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    {cat.countLabel}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800 group-hover:bg-blue-600 group-hover:text-white transition dark:bg-slate-800 dark:text-slate-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                    {cat.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">{cat.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Syllabuses & Study Notes Split */}
      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white">
                Top Exam Syllabuses
              </h2>
              <Link href="/syllabus" className="text-xs font-bold text-blue-600 hover:underline">
                All Syllabuses →
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {syllabuses.map((s) => (
                <Link
                  key={s.id}
                  href={getPostHref(s.slug)}
                  className="flex items-center justify-between gap-4 py-3.5 group"
                >
                  <div>
                    <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                      {s.boardShortName} · {s.category}
                    </span>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-slate-100">
                      {s.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-extrabold text-slate-900 dark:text-white">
                High-Yield Study Notes &amp; Mocks
              </h2>
              <Link href="/study-material" className="text-xs font-bold text-blue-600 hover:underline">
                Browse Notes →
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {studyMaterials.map((m) => (
                <Link
                  key={m.id}
                  href={getPostHref(m.slug)}
                  className="flex items-center justify-between gap-4 py-3.5 group"
                >
                  <div>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      {m.category} · {m.attachments.length} PDF
                    </span>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-slate-100">
                      {m.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
                </Link>
              ))}
              {mockTests.slice(0, 2).map((t) => (
                <Link
                  key={t.id}
                  href={`/mock-tests/${t.slug}`}
                  className="flex items-center justify-between gap-4 py-3.5 group"
                >
                  <div>
                    <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                      Interactive Mock Test · {t.durationMinutes} min · -{t.negativeMarking} negative
                    </span>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-slate-100">
                      {t.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Automated Telegram Pipeline Showcase CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-10">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1930] via-[#132952] to-[#1769ff] p-8 text-white shadow-xl sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_0.8fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-blue-100">
                <Bot className="h-4 w-4" /> Autonomous Portal Monitoring + Telegram Approval
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold sm:text-3xl">
                Never Miss a Single JKSSB, JKBOPEE, JKPSC or High Court Notice.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100">
                Our automated scraper checks official government &amp; university websites every 30 minutes, mirrors official PDFs locally, formats SEO-structured summaries, and dispatches instant approval previews to Telegram before going live.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/admin/automation"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-sm hover:bg-blue-50"
              >
                <Send className="h-4 w-4 text-blue-600" /> Open Automation Console
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                Admin CMS
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
