import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getDbRepository } from "@/lib/db";
import { getSiteUrl } from "@/lib/env";
import { DirectoryClient } from "@/components/DirectoryClient";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = getDbRepository();
  const board = await repo.getBoardBySlug(slug);
  if (!board) return { title: "Board Not Found" };

  return {
    title: `${board.shortName} 2026 — Notifications, Syllabus, Study Material & PDFs`,
    description: board.description,
    alternates: { canonical: `${getSiteUrl()}/boards/${board.slug}` },
  };
}

export default async function BoardDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getDbRepository();
  const [board, boards, posts] = await Promise.all([
    repo.getBoardBySlug(slug),
    repo.listBoards(),
    repo.listPosts({ status: "published", boardSlug: slug, limit: 200 }),
  ]);

  if (!board) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${board.name} (${board.shortName})`,
    description: board.description,
    url: `${getSiteUrl()}/boards/${board.slug}`,
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-slate-200/80 bg-white/80 py-10 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <Link href="/boards" className="hover:text-blue-600">Exam Boards</Link>
            <span>/</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {board.shortName}
            </span>
          </nav>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span
                className="inline-block rounded-xl px-3 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: board.accentColor }}
              >
                {board.shortName}
              </span>
              <h1 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                {board.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
                {board.description}
              </p>
            </div>

            <a
              href={board.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-xs hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Visit Official {board.shortName} Website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <DirectoryClient initialPosts={posts} boards={boards} fixedBoardSlug={board.slug} />
      </section>
    </PublicShell>
  );
}
