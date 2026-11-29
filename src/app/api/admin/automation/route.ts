import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository } from "@/lib/db";
import { getSiteUrl, isTelegramConfigured } from "@/lib/env";
import { ingestSingleUrlToDraft, runAutomationPipeline } from "@/lib/automation/pipeline";
import { searchWebForExamUpdates } from "@/lib/automation/scrapers";
import { registerTelegramWebhook, sendPostApprovalToTelegram } from "@/lib/telegram/bot";
import type { PostType } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const repo = getDbRepository();
  const [sources, runs, pending] = await Promise.all([
    repo.listAutomationSources(),
    repo.listAutomationRuns(20),
    repo.listPosts({ status: "pending_approval", limit: 30 }),
  ]);

  return NextResponse.json({
    sources,
    runs,
    pending,
    telegramConfigured: isTelegramConfigured(),
    siteUrl: getSiteUrl(),
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as {
    action: "run_scan" | "toggle_source" | "ingest_url" | "web_search" | "send_telegram" | "set_webhook";
    sourceId?: string;
    enabled?: boolean;
    url?: string;
    boardSlug?: string;
    titleOverride?: string;
    postType?: PostType;
    query?: string;
    postId?: string;
  };

  const repo = getDbRepository();

  try {
    if (body.action === "toggle_source" && body.sourceId) {
      const updated = await repo.toggleAutomationSource(body.sourceId, Boolean(body.enabled));
      return NextResponse.json({ source: updated });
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

    if (body.action === "send_telegram" && body.postId) {
      const post = await repo.getPostById(body.postId);
      if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
      const msgId = await sendPostApprovalToTelegram(post);
      if (!msgId) {
        return NextResponse.json(
          {
            error:
              "Telegram Bot credentials (TELEGRAM_BOT_TOKEN & TELEGRAM_ADMIN_CHAT_ID) are not set in .env.local yet.",
          },
          { status: 400 }
        );
      }
      await repo.updatePost(post.id, { telegramMessageId: msgId });
      return NextResponse.json({ ok: true, messageId: msgId });
    }

    if (body.action === "set_webhook") {
      const siteUrl = getSiteUrl();
      if (!siteUrl.startsWith("https://")) {
        return NextResponse.json(
          {
            error:
              "Telegram webhooks require an HTTPS public URL (set NEXT_PUBLIC_SITE_URL to your Vercel domain). Locally, run `npm run bot` for long-polling!",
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
