import Link from "next/link";
import { ExternalLink, Send } from "lucide-react";
import type { Board } from "@/lib/types";

export function Footer({ boards }: { boards: Board[] }) {
  return (
    <footer className="mt-24 border-t border-[var(--line)] bg-[var(--surface)] pb-28 lg:pb-12">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] text-white dark:bg-[var(--accent)]">
                <span className="font-[family-name:var(--font-jakarta)] text-xs font-bold">
                  JK
                </span>
              </div>
              <span className="font-[family-name:var(--font-jakarta)] text-[17px] font-bold tracking-tight text-[var(--ink)]">
                JKExam<span className="text-[var(--accent)]">Hub</span>
              </span>
            </Link>
            <p className="jk-body mt-4 max-w-sm">
              Jammu &amp; Kashmir&apos;s unified student preparation portal for verified job notifications, post-wise syllabuses, official PDFs, study notes, and CBT mock tests.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href="https://t.me/jkexamhub"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:hover:bg-[var(--accent-hover)]"
              >
                <Send className="h-3.5 w-3.5" /> Join Telegram Alerts
              </a>
              <Link
                href="/notifications"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-5 py-2.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)]"
              >
                Latest Notices
              </Link>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Exam Authorities
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink-2)]">
              {boards.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/boards/${b.slug}`}
                    className="transition hover:text-[var(--accent)]"
                  >
                    {b.shortName} — {b.name.split("(")[0].trim()}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink-2)]">
              <li><Link href="/notifications" className="transition hover:text-[var(--accent)]">Notifications</Link></li>
              <li><Link href="/syllabus" className="transition hover:text-[var(--accent)]">Syllabuses</Link></li>
              <li><Link href="/study-material" className="transition hover:text-[var(--accent)]">Study Notes</Link></li>
              <li><Link href="/previous-papers" className="transition hover:text-[var(--accent)]">Previous Papers</Link></li>
              <li><Link href="/mock-tests" className="transition hover:text-[var(--accent)]">Mock Tests</Link></li>
              <li><Link href="/results" className="transition hover:text-[var(--accent)]">Results</Link></li>
              <li><Link href="/answer-keys" className="transition hover:text-[var(--accent)]">Answer Keys</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Official J&amp;K Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink-2)]">
              {[
                { name: "JKSSB Official Portal", url: "https://jkssb.nic.in/" },
                { name: "JKBOPEE Admissions", url: "https://www.jkbopee.gov.in/" },
                { name: "JKPSC / JKAS Portal", url: "https://jkpsc.nic.in/" },
                { name: "J&K High Court Notices", url: "https://jkhighcourt.nic.in/notice.php" },
                { name: "University of Kashmir", url: "https://www.kashmiruniversity.net/" },
                { name: "University of Jammu", url: "https://www.jammuuniversity.ac.in/" },
              ].map((ext) => (
                <li key={ext.url}>
                  <a
                    href={ext.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[var(--accent)]"
                  >
                    {ext.name} <ExternalLink className="h-3 w-3 text-[var(--subtle)]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="jk-meta mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} JKExamHub. Independent student preparation portal — always cross-check advertisement &amp; item numbers against official board circulars.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/search" className="hover:text-[var(--accent)]">Search</Link>
            <Link href="/sitemap.xml" className="hover:text-[var(--accent)]">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
