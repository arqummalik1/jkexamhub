import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDbRepository } from "@/lib/db";
import { MockTestRunner } from "@/components/MockTestRunner";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = getDbRepository();
  const test = await repo.getMockTestBySlug(slug);
  if (!test) return { title: "Mock Test Not Found" };
  return {
    title: test.title,
    description: test.description,
  };
}

export default async function MockTestDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getDbRepository();
  const test = await repo.getMockTestBySlug(slug);
  if (!test || !test.isPublished) notFound();

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
        <div className="glass-panel mb-6 rounded-3xl p-6 sm:p-8">
          <nav className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
            <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
            <span>/</span>
            <Link href="/mock-tests" className="hover:text-[var(--accent)]">Mock Tests</Link>
            <span>/</span>
            <span className="truncate font-semibold text-[var(--ink)]">{test.title}</span>
          </nav>

          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
            {test.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
            {test.description}
          </p>
        </div>

        <MockTestRunner test={test} />
      </section>
    </PublicShell>
  );
}
