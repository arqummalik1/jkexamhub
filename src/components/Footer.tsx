import Link from "next/link";
import { ExternalLink, Send, ShieldCheck, Sparkles } from "lucide-react";
import type { Board } from "@/lib/types";

export function Footer({ boards }: { boards: Board[] }) {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white pb-20 lg:pb-10 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold text-slate-900 dark:text-white">
                JK<span className="text-blue-600 dark:text-blue-400">ExamHub</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Independent Jammu &amp; Kashmir exam intelligence hub covering JKSSB, JKBOPEE, JKPSC/JKAS, J&amp;K High Court &amp; Universities — with verified PDF mirrors and real-time Telegram alerts.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/notifications"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Latest Alerts
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:text-slate-200"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Admin CMS
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Exam Boards
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {boards.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/boards/${b.slug}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition"
                  >
                    {b.shortName} — {b.name.split(" ").slice(0, 3).join(" ")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Study &amp; Exam Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/notifications" className="hover:text-blue-600">Recruitment &amp; Admissions</Link></li>
              <li><Link href="/syllabus" className="hover:text-blue-600">Post-Wise Syllabus Directory</Link></li>
              <li><Link href="/study-material" className="hover:text-blue-600">J&amp;K Study Notes &amp; PDFs</Link></li>
              <li><Link href="/previous-papers" className="hover:text-blue-600">Previous Year Papers (PYQ)</Link></li>
              <li><Link href="/mock-tests" className="hover:text-blue-600">CBT / OMR Mock Simulator</Link></li>
              <li><Link href="/results" className="hover:text-blue-600">Results &amp; Selection Lists</Link></li>
              <li><Link href="/answer-keys" className="hover:text-blue-600">Answer Keys &amp; Admit Cards</Link></li>
              <li><Link href="/search" className="hover:text-blue-600">Smart Search Workspace</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Official J&amp;K Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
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
                    className="inline-flex items-center gap-1 hover:text-blue-600"
                  >
                    {ext.name} <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-xs text-slate-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-slate-300">
              <div className="flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-300">
                <Send className="h-3.5 w-3.5" /> Automated Pipeline Active
              </div>
              <p className="mt-1 text-[11px] opacity-80">
                Official portals checked automatically every 30 minutes with human-in-the-loop Telegram approval.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} JKExamHub. Independent educational resource — always verify advertisement &amp; item numbers against official board PDFs.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-blue-600">Sitemap</Link>
            <Link href="/robots.txt" className="hover:text-blue-600">Robots</Link>
            <Link href="/admin" className="hover:text-blue-600">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
