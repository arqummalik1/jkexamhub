import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Exam Answer Keys 2026 — Provisional & Final OMR/CBT Keys",
  description:
    "Download JKSSB, JKPSC & J&K High Court provisional and final answer keys with online representation rules.",
};

export default async function AnswerKeysPage() {
  return renderDirectoryPage({
    title: "Answer Keys & Objection Guides",
    eyebrow: "OMR & CBT KEYS",
    description:
      "Provisional and final answer key releases, representation windows, and score calculation guides.",
    fixedType: "answer_key",
  });
}
