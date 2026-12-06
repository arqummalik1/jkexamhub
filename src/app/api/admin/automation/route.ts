import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository } from "@/lib/db";
import {
  getEnv,
  getSiteUrl,
  getTelegramConfigSummary,
  isTelegramConfigured,
  persistLocalEnvVars,
} from "@/lib/env";
import { ingestSingleUrlToDraft, runAutomationPipeline } from "@/lib/automation/pipeline";
import { searchWebForExamUpdates } from "@/lib/automation/scrapers";
import {
  detectTelegramChats,
  getTelegramBotInfo,
  pollTelegramUpdatesOnce,
  registerTelegramWebhook,
  sendPostApprovalToTelegram,
  sendTelegramTestAlert,
} from "@/lib/telegram/bot";
import type { PostType } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const repo = getDbRepository();
  const [sources, runs, pending, intervalRaw] = await Promise.all([
    repo.listAutomationSources(),
    repo.listAutomationRuns(20),
    repo.listPosts({ status: "pending_approval", limit: 50 }),
    repo.getSetting("automation_interval_minutes"),
  ]);

  const syncIntervalMinutes = intervalRaw !== null ? Number(intervalRaw) : 30;

  return NextResponse.json({
    sources,
    runs,
    pending,
    syncIntervalMinutes: Number.isFinite(syncIntervalMinutes) ? syncIntervalMinutes : 30,
    telegramConfigured: isTelegramConfigured(),
    telegramConfig: getTelegramConfigSummary(),
    siteUrl: getSiteUrl(),
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as {
    action:
      | "run_scan"
      | "toggle_source"
      | "ingest_url"
      | "web_search"
      | "send_telegram"
      | "send_all_pending_telegram"
      | "set_webhook"
      | "save_telegram_config"
      | "detect_telegram_chats"
      | "test_telegram"
      | "poll_telegram_once"
      | "save_sync_interval";
    sourceId?: string;
    enabled?: boolean;
    url?: string;
    boardSlug?: string;
    titleOverride?: string;
    postType?: PostType;
    query?: string;
    postId?: string;
    botToken?: string;
    adminChatId?: string;
    channelId?: string;
    webhookSecret?: string;
    intervalMinutes?: number;
  };

  const repo = getDbRepository();

  try {
    if (body.action === "toggle_source" && body.sourceId) {
      const updated = await repo.toggleAutomationSource(body.sourceId, Boolean(body.enabled));
      return NextResponse.json({ source: updated });
    }

    if (body.action === "save_sync_interval") {
      const allowed = new Set([0, 15, 30, 60, 120, 360, 720, 1440]);
      const mins = Number(body.intervalMinutes);
      if (!Number.isFinite(mins) || !allowed.has(mins)) {
        return NextResponse.json({ error: "Invalid sync interval." }, { status: 400 });
      }
      await repo.setSetting("automation_interval_minutes", String(mins));
      revalidatePath("/admin/automation");
      return NextResponse.json({ ok: true, syncIntervalMinutes: mins });
    }

    if (body.action === "run_scan") {
      const res = await runAutomationPipeline({
        triggerType: "manual",
        maxNewPerSource: 2,
        sendToTelegram: sendPostApprovalToTelegram,
      });
      revalidatePath("/admin");
      revalidatePath("/admin/automation");
      return NextResponse.json(res);
    }

    if (body.action === "ingest_url" && body.url) {
      const res = await ingestSingleUrlToDraft({
        url: body.url,
        boardSlug: body.boardSlug || "jkssb",
        titleOverride: body.titleOverride,
        postType: body.postType,
        sendToTelegram: sendPostApprovalToTelegram,
      });
      revalidatePath("/admin");
      revalidatePath("/admin/automation");
      return NextResponse.json(res);
    }

    if (body.action === "web_search" && body.query) {
      const hits = await searchWebForExamUpdates(body.query);
      return NextResponse.json({ hits });
    }

    if (body.action === "save_telegram_config") {
      const resolvedToken = (body.botToken || "").trim() || getEnv("TELEGRAM_BOT_TOKEN");
      const resolvedChatId = (body.adminChatId ?? "").trim();
      const resolvedChannelId = (body.channelId ?? "").trim();
      const resolvedSecret =
        (body.webhookSecret || "").trim() ||
        getEnv("TELEGRAM_WEBHOOK_SECRET") ||
        crypto.randomBytes(20).toString("hex");

      if (!resolvedToken) {
        return NextResponse.json(
          { error: "Please paste a Telegram Bot Token from @BotFather." },
          { status: 400 }
        );
      }

      const info = await getTelegramBotInfo(resolvedToken);
      if (!info.ok) {
        return NextResponse.json(
          { error: info.error || "Telegram rejected that Bot Token." },
          { status: 400 }
        );
      }

      const persisted = persistLocalEnvVars({
        TELEGRAM_BOT_TOKEN: resolvedToken,
        TELEGRAM_ADMIN_CHAT_ID: resolvedChatId,
        TELEGRAM_CHANNEL_ID: resolvedChannelId,
        TELEGRAM_WEBHOOK_SECRET: resolvedSecret,
      });

      revalidatePath("/admin");
      revalidatePath("/admin/automation");

      return NextResponse.json({
        ok: true,
        botUsername: info.username,
        botFirstName: info.firstName,
        savedToEnvLocal: persisted.savedToEnvLocal,
        telegramConfig: getTelegramConfigSummary(),
      });
    }

    if (body.action === "detect_telegram_chats") {
      const tokenToUse = (body.botToken || "").trim() || getEnv("TELEGRAM_BOT_TOKEN");
      const detected = await detectTelegramChats(tokenToUse);
      if (!detected.ok) {
        return NextResponse.json({ error: detected.error || "Failed detecting chats" }, { status: 400 });
      }
      return NextResponse.json({ ok: true, chats: detected.chats });
    }

    if (body.action === "test_telegram") {
      const testRes = await sendTelegramTestAlert();
      if (!testRes.ok) {
        return NextResponse.json({ error: testRes.error || "Test failed" }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "poll_telegram_once") {
      const pollRes = await pollTelegramUpdatesOnce((publishedPost) => {
        revalidatePath("/");
        revalidatePath("/notifications");
        revalidatePath("/syllabus");
        revalidatePath("/sitemap.xml");
        revalidatePath(`/posts/${publishedPost.slug}`);
      });
      if (!pollRes.ok) {
        return NextResponse.json({ error: pollRes.error || "Failed polling updates" }, { status: 400 });
      }
      revalidatePath("/admin");
      revalidatePath("/admin/automation");
      const pending = await repo.listPosts({ status: "pending_approval", limit: 50 });
      return NextResponse.json({ ok: true, processed: pollRes.processed, pending });
    }

    if (body.action === "send_telegram" && body.postId) {
      const post = await repo.getPostById(body.postId);
      if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
      const msgId = await sendPostApprovalToTelegram(post);
      if (!msgId) {
        return NextResponse.json(
          {
            error:
              "Telegram Bot credentials (TELEGRAM_BOT_TOKEN & TELEGRAM_ADMIN_CHAT_ID) are not configured yet. Save them in the Telegram Bot Setup card above.",
          },
          { status: 400 }
        );
      }
      await repo.updatePost(post.id, { telegramMessageId: msgId });
      revalidatePath("/admin/automation");
      return NextResponse.json({ ok: true, messageId: msgId });
    }

    if (body.action === "send_all_pending_telegram") {
      if (!isTelegramConfigured()) {
        return NextResponse.json(
          { error: "Configure Bot Token and Admin Chat ID first." },
          { status: 400 }
        );
      }
      const pending = await repo.listPosts({ status: "pending_approval", limit: 50 });
      const unsent = pending.filter((p) => !p.telegramMessageId).slice(0, 10);
      let sentCount = 0;
      for (const p of unsent) {
        const msgId = await sendPostApprovalToTelegram(p);
        if (msgId) {
          await repo.updatePost(p.id, { telegramMessageId: msgId });
          sentCount += 1;
        }
      }
      revalidatePath("/admin/automation");
      const refreshedPending = await repo.listPosts({ status: "pending_approval", limit: 50 });
      return NextResponse.json({ ok: true, sentCount, pending: refreshedPending });
    }

    if (body.action === "set_webhook") {
      const siteUrl = getSiteUrl();
      if (!siteUrl.startsWith("https://")) {
        return NextResponse.json(
          {
            error:
              "Telegram webhooks require an HTTPS public URL (set NEXT_PUBLIC_SITE_URL to your Vercel domain). Locally, use 'Sync Telegram Button Taps' or `npm run bot`.",
          },
          { status: 400 }
        );
      }
      const res = await registerTelegramWebhook(`${siteUrl}/api/telegram/webhook`);
      return NextResponse.json(res);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Automation error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
