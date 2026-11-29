import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Exam Syllabus 2026 PDF — JKSSB, JKPSC JKAS, JKBOPEE & High Court",
  description:
    "Browse post-wise syllabuses with subject weightage, interactive topic checklists & downloadable official PDFs for JKSSB, JKBOPEE, JKPSC & J&K Bank.",
};

export default async function SyllabusPage() {
  return renderDirectoryPage({
    title: "Post-Wise Exam Syllabus Directory",
    eyebrow: "SYLLABUS & TRACKERS",
    description:
      "Structured marks distribution, interactive topic-by-topic progress trackers, and verified official syllabus PDFs.",
    fixedType: "syllabus",
  });
}
