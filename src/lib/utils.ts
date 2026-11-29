import type { ExamLiveStatus, PostType } from "./types";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function formatDateIN(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "PDF";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function estimateReadingMinutes(htmlOrText: string): number {
  const plain = htmlOrText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const words = plain ? plain.split(" ").length : 0;
  return Math.max(2, Math.ceil(words / 180));
}

export const POST_TYPE_META: Record<
  PostType,
  { label: string; plural: string; routePrefix: string; badgeClass: string }
> = {
  notification: {
    label: "Notification",
    plural: "Notifications & Jobs",
    routePrefix: "/notifications",
    badgeClass: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  },
  syllabus: {
    label: "Syllabus",
    plural: "Syllabus & Exam Pattern",
    routePrefix: "/syllabus",
    badgeClass: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
  },
  study_material: {
    label: "Study Material",
    plural: "Study Notes & Materials",
    routePrefix: "/study-material",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  },
  pyq: {
    label: "Previous Paper",
    plural: "Previous Year Papers",
    routePrefix: "/previous-papers",
    badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  },
  result: {
    label: "Result",
    plural: "Results & Merit Lists",
    routePrefix: "/results",
    badgeClass: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20",
  },
  answer_key: {
    label: "Answer Key",
    plural: "Answer Keys",
    routePrefix: "/answer-keys",
    badgeClass: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
  },
  admit_card: {
    label: "Admit Card",
    plural: "Admit Cards",
    routePrefix: "/admit-cards",
    badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
  },
  guide: {
    label: "Guide",
    plural: "Prep Guides",
    routePrefix: "/guides",
    badgeClass: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20",
  },
};

export const EXAM_STATUS_META: Record<
  ExamLiveStatus,
  { label: string; dotClass: string; pillClass: string }
> = {
  active: {
    label: "Active",
    dotClass: "bg-emerald-500",
    pillClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
  extended: {
    label: "Date Extended",
    dotClass: "bg-amber-500",
    pillClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  closing_soon: {
    label: "Closing Soon",
    dotClass: "bg-rose-500",
    pillClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
  },
  upcoming: {
    label: "Upcoming",
    dotClass: "bg-sky-500",
    pillClass: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  },
  closed: {
    label: "Closed",
    dotClass: "bg-slate-400",
    pillClass: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  },
};

export function getPublicAuthorName(author?: string | null): string {
  if (!author || /automation|bot|scraper|agent/i.test(author)) {
    return "JKExamHub Editorial Desk";
  }
  return author;
}

export function getPostHref(slug: string): string {
  return `/posts/${slug}`;
}

export function extractHeadingsFromHtml(html: string): Array<{ id: string; text: string }> {
  const results: Array<{ id: string; text: string }> = [];
  const regex = /<h2[^>]*(?:id=["']([^"']+)["'])?[^>]*>(.*?)<\/h2>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const rawText = match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!rawText) continue;
    const id = match[1] || slugify(rawText);
    results.push({ id, text: rawText });
  }
  return results;
}

export function injectHeadingIds(html: string): string {
  return html.replace(/<h2([^>]*)>(.*?)<\/h2>/gi, (full, attrs: string, inner: string) => {
    if (/id\s*=/i.test(attrs)) return full;
    const text = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const id = slugify(text);
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });
}
