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

      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="jk-hero-card p-6 sm:p-8">
            <nav className="jk-meta mb-3 flex flex-wrap items-center gap-2">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span className="text-[var(--subtle)]">/</span>
              <Link href="/boards" className="hover:text-[var(--accent)]">Exam Boards</Link>
              <span className="text-[var(--subtle)]">/</span>
              <span className="font-semibold text-[var(--ink)]">{board.shortName}</span>
            </nav>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: board.accentColor }}
                  />
                  {board.shortName} Official Hub
                </span>
                <h1 className="jk-h1-sub mt-3">{board.name}</h1>
                <p className="jk-lead mt-2 max-w-2xl">{board.description}</p>
              </div>

              <a
                href={board.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-2.5 text-xs font-semibold text-[var(--ink)] shadow-2xs transition hover:border-[var(--line-strong)] hover:text-[var(--accent)]"
              >
                Visit Official {board.shortName} Portal <ExternalLink className="h-3.5 w-3.5 text-[var(--subtle)]" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <DirectoryClient initialPosts={posts} boards={boards} fixedBoardSlug={board.slug} />
      </section>
    </PublicShell>
  );
}
