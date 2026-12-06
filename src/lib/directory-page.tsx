import Link from "next/link";
import { getDbRepository } from "./db";
import type { PostType } from "./types";
import { DirectoryClient } from "@/components/DirectoryClient";
import { PublicShell } from "@/components/PublicShell";

export async function renderDirectoryPage(options: {
  title: string;
  eyebrow: string;
  description: string;
  fixedType?: PostType;
  fixedBoardSlug?: string;
  initialQuery?: string;
}) {
  const repo = getDbRepository();
  const [boards, posts] = await Promise.all([
    repo.listBoards(),
    repo.listPosts({
      status: "published",
      type: options.fixedType,
      boardSlug: options.fixedBoardSlug,
      limit: 200,
    }),
  ]);

  return (
    <PublicShell>
      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="jk-hero-card p-6 sm:p-8">
            <nav className="jk-meta mb-3 flex items-center gap-2">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span className="text-[var(--subtle)]">/</span>
              <span className="font-semibold text-[var(--ink)]">
                {options.title}
              </span>
            </nav>
            <span className="jk-eyebrow">{options.eyebrow}</span>
            <h1 className="jk-h1-sub mt-1.5">{options.title}</h1>
            <p className="jk-lead mt-2 max-w-2xl">{options.description}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <DirectoryClient
          initialPosts={posts}
          boards={boards}
          fixedType={options.fixedType}
          fixedBoardSlug={options.fixedBoardSlug}
          initialQuery={options.initialQuery}
        />
      </section>
    </PublicShell>
  );
}
