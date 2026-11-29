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
      <section className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-4 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <span>/</span>
          <Link href="/mock-tests" className="hover:text-blue-600">Mock Tests</Link>
          <span>/</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
            {test.title}
          </span>
        </nav>

        <div className="mb-6">
          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {test.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {test.description}
          </p>
        </div>

        <MockTestRunner test={test} />
      </section>
    </PublicShell>
  );
}
