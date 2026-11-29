import crypto from "node:crypto";
import * as cheerio from "cheerio";
import { getDbRepository } from "../db";
import { saveUploadedBuffer } from "../storage";
import type { AutomationRunLog, Board, Post, PostType } from "../types";
import { slugify } from "../utils";
import { fetchBuffer } from "./http";
import { extractPdfAndBuildIntelligence } from "./pdf-extract";
import { classifyNoticeType, scrapeSource, type ScrapedNotice } from "./scrapers";

export interface PipelineRunResult {
  run: AutomationRunLog;
  createdPosts: Post[];
  errors: string[];
}

const BOARD_COVER_MAP: Record<string, string> = {
  jkssb: "/images/covers/jkssb-cover.svg",
  jkbopee: "/images/covers/jkbopee-cover.svg",
  jkpsc: "/images/covers/jkpsc-cover.svg",
  "jk-high-court": "/images/covers/jkhighcourt-cover.svg",
  "jk-universities": "/images/covers/universities-cover.svg",
  "jk-bank-others": "/images/covers/jkbank-cover.svg",
};

async function createDraftFromNotice(options: {
  notice: ScrapedNotice;
  board: Board;
  sendToTelegram?: (post: Post) => Promise<string | null>;
}): Promise<{ post: Post; telegramSent: boolean }> {
  const repo = getDbRepository();
  const { notice, board } = options;

  let pdfBuffer: Buffer | null = null;
  let htmlTextFallback = "";
  let attachedFile:
    | {
        title: string;
        fileName: string;
        fileUrl: string;
        mimeType: string;
        fileSize: number;
        kind: "official_pdf" | "syllabus_pdf" | "study_notes" | "pyq_paper" | "admit_card" | "other";
      }
    | undefined;

  try {
    const downloaded = await fetchBuffer(notice.url, { timeoutMs: 12000, maxBytes: 15 * 1024 * 1024 });
    const isActuallyPdf =
      downloaded.contentType.toLowerCase().includes("pdf") ||
      downloaded.buffer.subarray(0, 4).toString("utf8") === "%PDF";

    if (downloaded.status < 400 && isActuallyPdf) {
      pdfBuffer = downloaded.buffer;
      const stored = await saveUploadedBuffer({
        buffer: downloaded.buffer,
        originalName: `${slugify(notice.title).slice(0, 56) || "official-notice"}.pdf`,
        mimeType: "application/pdf",
        folder: "scraped",
      });
      await repo.recordMediaAsset(stored);
      attachedFile = {
        title: `${board.shortName} Official PDF — ${notice.title.slice(0, 80)}`,
        fileName: stored.fileName,
        fileUrl: stored.fileUrl,
        mimeType: "application/pdf",
        fileSize: stored.fileSize,
        kind: notice.inferredType === "syllabus" ? "syllabus_pdf" : "official_pdf",
      };
    } else if (downloaded.status < 400) {
      const $ = cheerio.load(downloaded.buffer.toString("utf8"));
      htmlTextFallback = $("main, article, body").text().replace(/\s+/g, " ").trim().slice(0, 2500);
    }
  } catch {
    // Source site slow or blocked binary download; continue drafting with official link
  }

  const intel = await extractPdfAndBuildIntelligence({
    title: notice.title,
    boardName: board.name,
    sourceUrl: notice.url,
    pdfBuffer,
    htmlTextFallback,
  });

  const post = await repo.createPost({
    title: notice.title.slice(0, 180),
    subtitle: `${board.shortName} · ${notice.category} (${
      attachedFile ? "Official PDF Attached" : "Verified Official Link"
    })`,
    excerpt: intel.excerpt,
    contentHtml: intel.summaryHtml,
    boardId: board.id,
    type: notice.inferredType,
    category: notice.category,
    status: "pending_approval",
    examStatus: /extend/i.test(notice.title) ? "extended" : "active",
    isFeatured: false,
    advtNumber: intel.advtNumber,
    vacancies: intel.vacancies,
    qualification: intel.qualification,
    lastDate: intel.lastDate,
    officialUrl: notice.url,
    applyUrl: board.officialUrl,
    coverImage: BOARD_COVER_MAP[board.slug] || "/images/covers/jkssb-cover.svg",
    keyDates: intel.keyDates,
    faqs: intel.faqs,
    tags: [board.shortName, notice.category, "Official Update 2026"],
    authorName: "JKExamHub Automation Agent",
    sourceUrl: notice.url,
    sourceHash: notice.sourceHash,
    attachments: attachedFile ? [attachedFile] : [],
  });

  let telegramSent = false;
  if (options.sendToTelegram) {
    const msgId = await options.sendToTelegram(post);
    if (msgId) {
      telegramSent = true;
      await repo.updatePost(post.id, { telegramMessageId: msgId });
    }
  }

  return { post, telegramSent };
}

export async function runAutomationPipeline(options: {
  triggerType: AutomationRunLog["triggerType"];
  executionId?: string;
  maxNewPerSource?: number;
  sendToTelegram?: (post: Post) => Promise<string | null>;
}): Promise<PipelineRunResult> {
  const repo = getDbRepository();
  const executionId =
    options.executionId || `run-${options.triggerType}-${Date.now()}`;

  // Idempotency check for Vercel Schedules / duplicate cron deliveries
  const existingRun = await repo.getAutomationRunByExecutionId(executionId);
  if (existingRun) {
    return { run: existingRun, createdPosts: [], errors: [] };
  }

  const run = await repo.createAutomationRun({
    executionId,
    triggerType: options.triggerType,
  });

  const [sources, boards] = await Promise.all([
    repo.listAutomationSources(),
    repo.listBoards(),
  ]);
  const boardMap = new Map(boards.map((b) => [b.id, b]));
  const maxPerSource = options.maxNewPerSource ?? 2;

  let sourcesChecked = 0;
  let newItemsFound = 0;
  let draftsCreated = 0;
  let telegramSent = 0;
  const createdPosts: Post[] = [];
  const errors: string[] = [];

  for (const src of sources) {
    if (!src.enabled) continue;
    sourcesChecked += 1;

    const board = boardMap.get(src.boardId);
    if (!board) continue;

    try {
      const notices = await scrapeSource(src);
      let newForSrc = 0;

      for (const notice of notices) {
        if (newForSrc >= maxPerSource) break;
        const dupe = await repo.findPostBySourceHash(notice.sourceHash);
        if (dupe) continue;

        newItemsFound += 1;
        newForSrc += 1;

        const { post, telegramSent: sent } = await createDraftFromNotice({
          notice,
          board,
          sendToTelegram: options.sendToTelegram,
        });
        draftsCreated += 1;
        if (sent) telegramSent += 1;
        createdPosts.push(post);
      }

      await repo.updateAutomationSourceStatus(src.id, "ok", newForSrc, null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Scrape error";
      errors.push(`${src.name}: ${msg}`);
      await repo.updateAutomationSourceStatus(src.id, "error", 0, msg);
    }
  }

  const summary = `Checked ${sourcesChecked} portals · Found ${newItemsFound} new · Created ${draftsCreated} approval drafts · Telegram alerts: ${telegramSent}${
    errors.length > 0 ? ` · Errors: ${errors.length}` : ""
  }`;

  const finished =
    (await repo.finishAutomationRun(run.id, {
      status: errors.length === sourcesChecked && sourcesChecked > 0 ? "failed" : "completed",
      sourcesChecked,
      newItemsFound,
      draftsCreated,
      telegramSent,
      summary,
    })) || run;

  return { run: finished, createdPosts, errors };
}

export async function ingestSingleUrlToDraft(options: {
  url: string;
  boardSlug: string;
  titleOverride?: string;
  postType?: PostType;
  sendToTelegram?: (post: Post) => Promise<string | null>;
}): Promise<{ post: Post; alreadyExists: boolean; telegramSent: boolean }> {
  const repo = getDbRepository();
  const board = (await repo.getBoardBySlug(options.boardSlug)) || (await repo.listBoards())[0];
  if (!board) throw new Error("No exam board available");

  let title = options.titleOverride?.trim() || "";
  if (!title) {
    try {
      const res = await fetchBuffer(options.url, { timeoutMs: 10000, maxBytes: 4 * 1024 * 1024 });
      if (res.contentType.includes("html")) {
        const $ = cheerio.load(res.buffer.toString("utf8"));
        title = $("h1").first().text().trim() || $("title").text().trim();
      }
    } catch {
      // fallback to URL path name
    }
    if (!title) {
      const u = new URL(options.url);
      title = decodeURIComponent(u.pathname.split("/").pop() || "Official Notice")
        .replace(/[-_]+/g, " ")
        .replace(/\.pdf$/i, "");
    }
  }

  const sourceHash = crypto
    .createHash("sha256")
    .update(`${options.url.trim().toLowerCase()}|${title.trim().toLowerCase()}`)
    .digest("hex");

  const existing = await repo.findPostBySourceHash(sourceHash);
  if (existing) {
    return { post: existing, alreadyExists: true, telegramSent: false };
  }

  const inferredType = options.postType || classifyNoticeType(title, "notification");
  const { post, telegramSent } = await createDraftFromNotice({
    notice: {
      title,
      url: options.url,
      isPdf: /\.pdf(\?|$)/i.test(options.url),
      inferredType,
      category: "Ingested Update",
      sourceHash,
    },
    board,
    sendToTelegram: options.sendToTelegram,
  });

  return { post, alreadyExists: false, telegramSent };
}
