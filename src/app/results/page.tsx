import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Exam Results & Merit Lists 2026 — JKSSB, JKBOPEE, JKPSC",
  description:
    "Check latest JKSSB selection lists, JKBOPEE provisional merit lists, JKPSC marks cards & document verification schedules.",
};

export default async function ResultsPage() {
  return renderDirectoryPage({
    title: "Results, Selection Lists & DV Schedules",
    eyebrow: "MERIT LISTS & SCORECARDS",
    description:
      "Latest provisional merit lists, selection lists, marks cards, and document verification checklists.",
    fixedType: "result",
  });
}
