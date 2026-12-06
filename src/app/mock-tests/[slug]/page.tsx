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
        <div className="jk-hero-card mb-6 p-6 sm:p-8">
          <nav className="jk-meta mb-3 flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
            <span className="text-[var(--subtle)]">/</span>
            <Link href="/mock-tests" className="hover:text-[var(--accent)]">Mock Tests</Link>
            <span className="text-[var(--subtle)]">/</span>
            <span className="truncate font-semibold text-[var(--ink)]">{test.title}</span>
          </nav>

          <h1 className="jk-h1-sub">{test.title}</h1>
          <p className="jk-lead mt-2 max-w-3xl">{test.description}</p>
        </div>

        <MockTestRunner test={test} />
      </section>
    </PublicShell>
  );
}
