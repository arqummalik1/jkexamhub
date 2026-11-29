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
      <section className="border-b border-slate-200/80 bg-white/80 py-10 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {options.title}
            </span>
          </nav>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            {options.eyebrow}
          </span>
          <h1 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {options.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {options.description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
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
