import fs from "node:fs";
import { getDbRepository } from "../db";
import { getEnv, getSiteUrl, isTelegramConfigured } from "../env";
import { resolveLocalUploadPath } from "../storage";
import type { Post } from "../types";
import { getPostHref, POST_TYPE_META } from "../utils";
import { ingestSingleUrlToDraft, runAutomationPipeline } from "../automation/pipeline";

function tgApiUrl(method: string): string {
  const token = getEnv("TELEGRAM_BOT_TOKEN");
  return `https://api.telegram.org/bot${token}/${method}`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function formatTelegramApprovalMessage(post: Post): string {
  const typeLabel = POST_TYPE_META[post.type]?.label || post.type;
  const siteUrl = getSiteUrl();
  const adminLink = `${siteUrl}/admin/posts/${post.id}`;
  const lines = [
    `🏛 <b>${escapeHtml(post.boardShortName || "J&amp;K Exam")} · ${escapeHtml(typeLabel)}</b>`,
    ``,
    `<b>${escapeHtml(post.title)}</b>`,
    ``,
    `📝 ${escapeHtml(post.excerpt.slice(0, 260))}`,
    ``,
    post.advtNumber ? `📌 <b>Ref:</b> ${escapeHtml(post.advtNumber)}` : "",
    post.lastDate ? `⏰ <b>Last Date:</b> ${escapeHtml(post.lastDate.slice(0, 10))}` : "",
    post.attachments.length > 0
      ? `📎 <b>Attachment:</b> ${escapeHtml(post.attachments[0].fileName)} (Mirrored)`
      : "",
    post.officialUrl ? `🔗 <b>Source:</b> ${escapeHtml(post.officialUrl)}` : "",
    `🛠 <b>Edit:</b> ${escapeHtml(adminLink)}`,
    ``,
    `<i>Tap below to Approve &amp; Publish live on JKExamHub, or Reject:</i>`,
  ].filter(Boolean);

  return lines.join("\n");
}

async function tgCall(method: string, payload: Record<string, unknown>) {
  const res = await fetch(tgApiUrl(method), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function sendTelegramText(chatId: string, text: string, extra?: Record<string, unknown>) {
  return tgCall("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
}

export async function sendPostApprovalToTelegram(post: Post): Promise<string | null> {
  if (!isTelegramConfigured()) return null;
  const chatId = getEnv("TELEGRAM_ADMIN_CHAT_ID");
  const siteUrl = getSiteUrl();
  const isHttps = siteUrl.startsWith("https://");

  const inlineKeyboard: Array<Array<Record<string, string>>> = [
    [
      { text: "✅ Approve & Publish", callback_data: `approve:${post.id}` },
      { text: "⭐ Publish & Feature", callback_data: `feature:${post.id}` },
    ],
    [{ text: "❌ Reject Draft", callback_data: `reject:${post.id}` }],
  ];
  if (isHttps) {
    inlineKeyboard[1].unshift({
      text: "📝 Edit in CMS",
      url: `${siteUrl}/admin/posts/${post.id}`,
    });
  }

  // Send attached mirrored PDF first when available on disk (< 18MB)
  const firstAtt = post.attachments[0];
  if (firstAtt?.fileUrl.startsWith("/api/files/")) {
    const rel = firstAtt.fileUrl.replace("/api/files/", "").split("/");
    const diskPath = resolveLocalUploadPath(rel);
    if (diskPath && fs.statSync(diskPath).size < 18 * 1024 * 1024) {
      try {
        const fd = new FormData();
        fd.append("chat_id", chatId);
        fd.append("caption", `📎 Official Attachment: ${firstAtt.title.slice(0, 180)}`);
        const bytes = fs.readFileSync(diskPath);
        fd.append("document", new Blob([bytes], { type: "application/pdf" }), firstAtt.fileName);
        await fetch(tgApiUrl("sendDocument"), { method: "POST", body: fd });
      } catch {
        // Non-fatal: continue sending approval card
      }
    }
  }

  const res = await sendTelegramText(chatId, formatTelegramApprovalMessage(post), {
    reply_markup: { inline_keyboard: inlineKeyboard },
  });

  if (res?.ok && res?.result?.message_id) {
    return String(res.result.message_id);
  }
  return null;
}

export async function broadcastPublishedPostToChannel(post: Post): Promise<void> {
  const channelId = getEnv("TELEGRAM_CHANNEL_ID");
  if (!channelId || !getEnv("TELEGRAM_BOT_TOKEN")) return;
  const liveUrl = `${getSiteUrl()}${getPostHref(post.slug)}`;
  const msg = [
    `📢 <b>NEW UPDATE · ${escapeHtml(post.boardShortName || "J&amp;K")}</b>`,
    ``,
    `<b>${escapeHtml(post.title)}</b>`,
    ``,
    escapeHtml(post.excerpt),
    ``,
    `👉 Read &amp; Download Official PDF: ${escapeHtml(liveUrl)}`,
  ].join("\n");

  await sendTelegramText(channelId, msg, { disable_web_page_preview: false });
}

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    chat: { id: number | string };
    from?: { id: number | string; username?: string };
    text?: string;
  };
  callback_query?: {
    id: string;
    from: { id: number | string; username?: string };
    data?: string;
    message?: {
      message_id: number;
      chat: { id: number | string };
      text?: string;
    };
  };
}

export async function handleTelegramUpdate(
  update: TelegramUpdate,
  onPublishRevalidate?: (post: Post) => void
): Promise<void> {
  const adminChatId = getEnv("TELEGRAM_ADMIN_CHAT_ID");
  const repo = getDbRepository();

  if (update.callback_query) {
    const cq = update.callback_query;
    const chatId = String(cq.message?.chat.id || "");
    const fromId = String(cq.from.id || "");

    if (adminChatId && chatId !== adminChatId && fromId !== adminChatId) {
      await tgCall("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: "Unauthorized: only configured admin can approve posts.",
        show_alert: true,
      });
      return;
    }

    const [action, postId] = (cq.data || "").split(":", 2);
    if (!postId) return;

    const post = await repo.getPostById(postId);
    if (!post) {
      await tgCall("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: "Post not found.",
      });
      return;
    }

    if (action === "approve" || action === "feature") {
      const updated = await repo.updatePost(post.id, {
        status: "published",
        isFeatured: action === "feature" ? true : post.isFeatured,
      });
      if (updated) {
        onPublishRevalidate?.(updated);
        await broadcastPublishedPostToChannel(updated);
        const liveUrl = `${getSiteUrl()}${getPostHref(updated.slug)}`;
        await tgCall("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: "✅ Published live on JKExamHub!",
        });
        if (cq.message) {
          await tgCall("editMessageText", {
            chat_id: chatId,
            message_id: cq.message.message_id,
            text: `✅ <b>PUBLISHED LIVE${action === "feature" ? " (FEATURED)" : ""}</b>\n\n<b>${escapeHtml(
              updated.title
            )}</b>\n\n🔗 ${escapeHtml(liveUrl)}`,
            parse_mode: "HTML",
          });
        }
      }
      return;
    }

    if (action === "reject") {
      await repo.updatePost(post.id, { status: "rejected" });
      await tgCall("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: "❌ Rejected and archived.",
      });
      if (cq.message) {
        await tgCall("editMessageText", {
          chat_id: chatId,
          message_id: cq.message.message_id,
          text: `❌ <b>REJECTED</b>\n\n${escapeHtml(post.title)}`,
          parse_mode: "HTML",
        });
      }
      return;
    }
  }

  if (update.message?.text) {
    const chatId = String(update.message.chat.id);
    const text = update.message.text.trim();
    if (adminChatId && chatId !== adminChatId) {
      await sendTelegramText(
        chatId,
        `Your Chat ID is <code>${chatId}</code>. Only the configured admin chat can control JKExamHub.`
      );
      return;
    }

    if (text.startsWith("/start") || text.startsWith("/help")) {
      await sendTelegramText(
        chatId,
        [
          `🤖 <b>JKExamHub Editorial Bot</b>`,
          ``,
          `Commands:`,
          `• <code>/scan</code> — Scan JKSSB, JKBOPEE, JKPSC, High Court &amp; Universities now`,
          `• <code>/pending</code> — Resend pending drafts for approval`,
          `• <code>/fetch &lt;url&gt;</code> — Ingest any notice or PDF URL into a draft`,
          `• <code>/stats</code> — View live portal statistics`,
        ].join("\n")
      );
      return;
    }

    if (text.startsWith("/stats")) {
      const s = await repo.getAdminStats();
      await sendTelegramText(
        chatId,
        `📊 <b>JKExamHub Stats</b>\nPublished: ${s.totalPublished}\nPending Approval: ${s.pendingApproval}\nAttachments: ${s.totalAttachments}\nDownloads: ${s.totalDownloads}`
      );
      return;
    }

    if (text.startsWith("/pending")) {
      const pending = await repo.listPosts({ status: "pending_approval", limit: 5 });
      if (pending.length === 0) {
        await sendTelegramText(chatId, "✅ No pending drafts waiting for approval.");
      } else {
        for (const p of pending) {
          await sendPostApprovalToTelegram(p);
        }
      }
      return;
    }

    if (text.startsWith("/scan")) {
      await sendTelegramText(chatId, "🔍 Scanning official J&K portals now...");
      const res = await runAutomationPipeline({
        triggerType: "manual",
        maxNewPerSource: 2,
        sendToTelegram: sendPostApprovalToTelegram,
      });
      await sendTelegramText(chatId, `✅ ${escapeHtml(res.run.summary)}`);
      return;
    }

    if (text.startsWith("/fetch ")) {
      const targetUrl = text.replace(/^\/fetch\s+/, "").trim();
      if (!targetUrl.startsWith("http")) {
        await sendTelegramText(chatId, "Usage: <code>/fetch https://jkssb.nic.in/Pdf/example.pdf</code>");
        return;
      }
      await sendTelegramText(chatId, "📥 Downloading & analyzing URL...");
      const ingested = await ingestSingleUrlToDraft({
        url: targetUrl,
        boardSlug: "jkssb",
        sendToTelegram: sendPostApprovalToTelegram,
      });
      if (ingested.alreadyExists) {
        await sendTelegramText(chatId, `ℹ️ Already tracked: <b>${escapeHtml(ingested.post.title)}</b>`);
      }
    }
  }
}

export async function registerTelegramWebhook(webhookUrl: string) {
  const secret = getEnv("TELEGRAM_WEBHOOK_SECRET");
  return tgCall("setWebhook", {
    url: webhookUrl,
    secret_token: secret || undefined,
    allowed_updates: ["message", "callback_query"],
  });
}

export async function fetchTelegramUpdates(offset?: number) {
  const token = getEnv("TELEGRAM_BOT_TOKEN");
  const url = new URL(`https://api.telegram.org/bot${token}/getUpdates`);
  url.searchParams.set("timeout", "20");
  if (offset !== undefined) url.searchParams.set("offset", String(offset));
  const res = await fetch(url.toString());
  return res.json() as Promise<{ ok: boolean; result?: TelegramUpdate[] }>;
}
