import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Study Material & Revision PDFs 2026 — Geography, Polity & GK Notes",
  description:
    "Free high-yield study materials & downloadable revision PDFs covering Jammu & Kashmir Geography, 20 Districts, Reorganisation Act 2019 & Current Affairs.",
};

export default async function StudyMaterialPage() {
  return renderDirectoryPage({
    title: "Study Material & Revision PDFs",
    eyebrow: "NOTES & DIAGRAMS",
    description:
      "High-yield J&K General Knowledge, Geography, Polity, Economy, and Computer notes with self-hosted PDF downloads.",
    fixedType: "study_material",
  });
}
