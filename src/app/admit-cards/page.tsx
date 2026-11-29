import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Admit Cards & Exam Instructions 2026 — JKSSB, JKBOPEE, High Court",
  description:
    "Download hall tickets, roll number slips, and official exam-day instructions for all J&K exams.",
};

export default async function AdmitCardsPage() {
  return renderDirectoryPage({
    title: "Admit Cards & Exam Instructions",
    eyebrow: "HALL TICKETS",
    description:
      "Direct admit card links, city intimation slips, and OMR/CBT exam day guidelines.",
    fixedType: "admit_card",
  });
}
