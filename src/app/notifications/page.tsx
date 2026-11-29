import type { Metadata } from "next";
import { renderDirectoryPage } from "@/lib/directory-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "J&K Job & Admission Notifications 2026 — JKSSB, JKBOPEE, JKPSC, High Court",
  description:
    "Latest recruitment advertisements, extended last dates, counselling notices & official PDFs for JKSSB, JKBOPEE, JKPSC/JKAS, J&K High Court & Universities.",
};

export default async function NotificationsPage() {
  return renderDirectoryPage({
    title: "Recruitment & Admission Notifications",
    eyebrow: "LIVE J&K ALERTS",
    description:
      "Verified recruitment advertisements, extended deadlines, counselling notices, and downloadable official PDFs across all J&K boards.",
    fixedType: "notification",
  });
}
