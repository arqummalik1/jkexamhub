import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Previous Year Question Papers (PYQs) PDF — JKSSB, JKPSC & High Court",
  description:
    "Download solved JKSSB, JKPSC & J&K High Court previous year question papers with official final answer keys.",
};

export default async function PreviousPapersPage() {
  return renderDirectoryPage({
    title: "Previous Year Question Papers (PYQ)",
    eyebrow: "SOLVED ARCHIVE",
    description:
      "Download solved question booklets across JKSSB, JKPSC, JKBOPEE, and J&K High Court examinations.",
    fixedType: "pyq",
  });
}
