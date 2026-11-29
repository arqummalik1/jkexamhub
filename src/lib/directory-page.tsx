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
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <nav className="mb-3 flex items-center gap-2 text-xs text-[var(--muted)]">
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
              <span>/</span>
              <span className="font-semibold text-[var(--ink)]">
                {options.title}
              </span>
            </nav>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              {options.eyebrow}
            </span>
            <h1 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              {options.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {options.description}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-8">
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
