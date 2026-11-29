import * as cheerio from "cheerio";
import crypto from "node:crypto";
import type { AutomationSource, PostType } from "../types";
import { fetchHtmlText } from "./http";

export interface ScrapedNotice {
  title: string;
  url: string;
  isPdf: boolean;
  inferredType: PostType;
  category: string;
  sourceHash: string;
  publishedHint?: string;
}

function makeHash(url: string, title: string): string {
  return crypto
    .createHash("sha256")
    .update(`${url.trim().toLowerCase()}|${title.trim().toLowerCase()}`)
    .digest("hex");
}

export function classifyNoticeType(title: string, fallback: PostType): PostType {
  const t = title.toLowerCase();
  if (/\bsyllabus\b/.test(t)) return "syllabus";
  if (/\b(answer\s*key|key\s*challenge|response\s*sheet)\b/.test(t)) return "answer_key";
  if (/\b(admit\s*card|hall\s*ticket|roll\s*no)\b/.test(t)) return "admit_card";
  if (/\b(result|merit\s*list|selection\s*list|score\s*card|marks\s*card|shortlist)\b/.test(t)) {
    return "result";
  }
  if (/\b(previous\s*paper|question\s*booklet|pyq)\b/.test(t)) return "pyq";
  if (/\b(notes|study\s*material|guide)\b/.test(t)) return "study_material";
  return fallback;
}

function inferCategory(title: string, type: PostType): string {
  const t = title.toLowerCase();
  if (/nursing|neet|ayush|bams|bums|mbbs|bds|dnb|medical/.test(t)) return "Medical & Nursing";
  if (/constable|police|sub[- ]?inspector|fire|home\s*dept/.test(t)) return "Police & Security";
  if (/engineer|je\b|draftsman|polytechnic|jkcet/.test(t)) return "Engineering & Technical";
  if (/patwari|revenue|naib|tehsildar/.test(t)) return "Revenue & Administration";
  if (/junior\s*assistant|steno|clerk|reader|court|judicial|munsiff/.test(t)) {
    return "Clerical & Judiciary";
  }
  if (/accounts|finance|faa|bank/.test(t)) return "Finance & Banking";
  if (/admission|counselling|seat\s*matrix|merit\s*list|university|phd/.test(t)) {
    return "Admissions & Counselling";
  }
  if (type === "syllabus") return "Exam Syllabus";
  if (type === "result") return "Results & Merit";
  return "Official Notification";
}

function resolveAbs(href: string, base: string): string | null {
  try {
    const clean = href.trim();
    if (!clean || clean === "#" || clean.startsWith("javascript:") || clean.startsWith("mailto:")) {
      return null;
    }
    return new URL(clean, base).toString();
  } catch {
    return null;
  }
}

function isUsefulNoticeLink(title: string, absUrl: string): boolean {
  if (title.length < 18) return false;
  if (/\/\.pdf$/i.test(absUrl)) return false;
  if (
    /rti_rules|bonafide|pdc\.pdf|organisational\s*chart|plv|advocate\s*list|nirf|accreditation|controller\s*of\s*examination|boards\s*of\s*studies|glance/i.test(
      absUrl + " " + title
    )
  ) {
    return false;
  }
  return true;
}

export async function scrapeSource(source: AutomationSource): Promise<ScrapedNotice[]> {
  let html = "";
  try {
    html = await fetchHtmlText(source.url);
  } catch (err) {
    if (source.scraperType === "kashmir_univ_ajax") {
      html = await fetchHtmlText("https://www.kashmiruniversity.net/");
    } else {
      throw err;
    }
  }
  const $ = cheerio.load(html);
  const results: ScrapedNotice[] = [];
  const seen = new Set<string>();

  const pushCandidate = (rawTitle: string, rawHref: string) => {
    const title = rawTitle.replace(/\s+/g, " ").trim();
    const absUrl = resolveAbs(rawHref, source.url);
    if (!absUrl || !isUsefulNoticeLink(title, absUrl)) return;
    const key = `${absUrl}|${title}`;
    if (seen.has(key)) return;
    seen.add(key);

    const isPdf = /\.pdf(\?|$)/i.test(absUrl) || /Downloader1?\.ashx/i.test(absUrl) || /frmPDF/i.test(absUrl);
    const inferredType = classifyNoticeType(title, source.defaultPostType);
    results.push({
      title,
      url: absUrl,
      isPdf,
      inferredType,
      category: inferCategory(title, inferredType),
      sourceHash: makeHash(absUrl, title),
    });
  };

  switch (source.scraperType) {
    case "jkssb_whatsnew": {
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href") || "";
        if (!/Pdf\//i.test(href)) return;
        if (/Advance_Notice|bonafide|PDC/i.test(href)) return;
        pushCandidate($(el).text(), href);
      });
      break;
    }

    case "jkssb_syllabus": {
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href") || "";
        if (!/\.pdf$/i.test(href)) return;
        if (/Advance_Notice/i.test(href)) return;
        pushCandidate($(el).text(), href);
      });
      break;
    }

    case "jkbopee_home": {
      $("a[href*='Downloader.ashx'], .notification-section a[href]").each((_, el) => {
        const href = $(el).attr("href") || "";
        pushCandidate($(el).text(), href);
      });
      break;
    }

    case "jkpsc_home": {
      $("a[href*='Downloader1.ashx'], a[href*='RESULT/'], a[href*='result/']").each((_, el) => {
        const href = $(el).attr("href") || "";
        const visible = $(el).attr("visible");
        if (visible === "false") return;
        pushCandidate($(el).text(), href);
      });
      break;
    }

    case "jkhighcourt_home": {
      $("a[href*='/upload/notices/'], a[href*='/upload/recruitment/'], a[href*='exams.jklhc.in'], a[href*='jkhcrecruitment']").each(
        (_, el) => {
          const href = $(el).attr("href") || "";
          pushCandidate($(el).text(), href);
        }
      );
      break;
    }

    case "kashmir_univ_ajax":
    case "jammu_univ":
    case "skuast_jammu":
    default: {
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href") || "";
        const text = $(el).text();
        if (
          /\.pdf(\?|$)/i.test(href) ||
          /notification|admission|exam|syllabus|recruitment|result|counselling/i.test(href + " " + text)
        ) {
          pushCandidate(text, href);
        }
      });
      break;
    }
  }

  return results.slice(0, 12);
}

/**
 * Web Search Discovery (DuckDuckGo HTML search) to discover fresh J&K exam updates
 * and study material links across the open web when triggered from Admin / Bot.
 */
export async function searchWebForExamUpdates(query: string): Promise<ScrapedNotice[]> {
  const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const html = await fetchHtmlText(searchUrl);
  const $ = cheerio.load(html);
  const items: ScrapedNotice[] = [];

  $("a.result__a").each((_, el) => {
    const title = $(el).text().replace(/\s+/g, " ").trim();
    const rawHref = $(el).attr("href") || "";
    let target = rawHref;
    try {
      const u = new URL(rawHref, "https://html.duckduckgo.com");
      const uddg = u.searchParams.get("uddg");
      if (uddg) target = uddg;
    } catch {
      // keep rawHref
    }
    if (!title || !target.startsWith("http")) return;
    const inferredType = classifyNoticeType(title, "notification");
    items.push({
      title,
      url: target,
      isPdf: /\.pdf(\?|$)/i.test(target),
      inferredType,
      category: inferCategory(title, inferredType),
      sourceHash: makeHash(target, title),
    });
  });

  return items.slice(0, 8);
}
