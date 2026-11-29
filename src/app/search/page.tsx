import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Smart Search — JKExamHub J&K Exams, Syllabuses & PDFs",
  description:
    "Search across all JKSSB, JKBOPEE, JKPSC/JKAS, J&K High Court & University notifications, syllabuses, notes & PDFs.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  return renderDirectoryPage({
    title: "Smart Exam & Resource Search",
    eyebrow: "SEARCH WORKSPACE",
    description:
      "Instantly filter across every recruitment notice, syllabus, study PDF, previous year paper, and result in our database.",
    initialQuery: sp.q || "",
  });
}
