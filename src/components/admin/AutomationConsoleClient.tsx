"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Link2,
  Play,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { TelegramConfigSummary } from "@/lib/env";
import type {
  AutomationRunLog,
  AutomationSource,
  Board,
  Post,
} from "@/lib/types";
import { formatDateIN } from "@/lib/utils";

interface WebHit {
  title: string;
  url: string;
  isPdf: boolean;
  category: string;
}

interface DetectedChat {
  id: string;
  type: string;
  label: string;
  username?: string;
  lastText?: string;
}

const SYNC_INTERVAL_OPTIONS = [
  { value: 15, label: "Every 15 minutes" },
  { value: 30, label: "Every 30 minutes (Recommended)" },
  { value: 60, label: "Every 1 hour" },
  { value: 120, label: "Every 2 hours" },
  { value: 360, label: "Every 6 hours" },
  { value: 720, label: "Every 12 hours" },
  { value: 1440, label: "Once Daily (24 hours)" },
  { value: 0, label: "Paused (Manual Only)" },
];

export function AutomationConsoleClient({
  initialSources,
  initialRuns,
  initialPending,
  boards,
  initialTelegramConfig,
  initialSyncIntervalMinutes,
  siteUrl,
}: {
  initialSources: AutomationSource[];
  initialRuns: AutomationRunLog[];
  initialPending: Post[];
  boards: Board[];
  initialTelegramConfig: TelegramConfigSummary;
  initialSyncIntervalMinutes: number;
  siteUrl: string;
}) {
  const router = useRouter();
  const [sources, setSources] = useState(initialSources);
  const [runs, setRuns] = useState(initialRuns);
  const [pending, setPending] = useState(initialPending);

  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [syncIntervalMinutes, setSyncIntervalMinutes] = useState<number>(initialSyncIntervalMinutes);
  const [savingInterval, setSavingInterval] = useState(false);

  // Telegram Bot Setup State
  const [tgConfig, setTgConfig] = useState<TelegramConfigSummary>(initialTelegramConfig);
  const [showTgSetup, setShowTgSetup] = useState(!initialTelegramConfig.configured);
  const [botTokenInput, setBotTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [adminChatIdInput, setAdminChatIdInput] = useState(initialTelegramConfig.adminChatId);
  const [channelIdInput, setChannelIdInput] = useState(initialTelegramConfig.channelId);
  const [webhookSecretInput, setWebhookSecretInput] = useState("");
  const [savingTg, setSavingTg] = useState(false);
  const [testingTg, setTestingTg] = useState(false);
  const [detectingChats, setDetectingChats] = useState(false);
  const [detectedChats, setDetectedChats] = useState<DetectedChat[]>([]);
  const [sendingBatchTg, setSendingBatchTg] = useState(false);
  const [pollingTg, setPollingTg] = useState(false);
  const [botUsername, setBotUsername] = useState<string | null>(null);

  // URL Ingestor & Web Search
  const [ingestUrl, setIngestUrl] = useState("");
  const [ingestBoard, setIngestBoard] = useState(boards[0]?.slug || "jkssb");
  const [ingesting, setIngesting] = useState(false);

  const [webQuery, setWebQuery] = useState("JKSSB notification 2026 pdf");
  const [webHits, setWebHits] = useState<WebHit[]>([]);
  const [searchingWeb, setSearchingWeb] = useState(false);

  const isHttpsSite = siteUrl.startsWith("https://");
  const unsentCount = pending.filter((p) => !p.telegramMessageId).length;

  const runScanNow = async () => {
    setScanning(true);
    setScanMsg("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_scan" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed");

      setScanMsg(data.run?.summary || "Portal scan completed!");
      if (data.run) setRuns((prev) => [data.run, ...prev]);
      if (Array.isArray(data.createdPosts) && data.createdPosts.length > 0) {
        setPending((prev) => [...data.createdPosts, ...prev]);
      }
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const handleSaveInterval = async (nextMinutes: number) => {
    setSyncIntervalMinutes(nextMinutes);
    setSavingInterval(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_sync_interval",
          intervalMinutes: nextMinutes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed updating sync interval");
      const label =
        SYNC_INTERVAL_OPTIONS.find((o) => o.value === nextMinutes)?.label || `${nextMinutes} mins`;
      setScanMsg(`Auto-sync schedule updated to: ${label}`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed updating sync interval");
    } finally {
      setSavingInterval(false);
    }
  };

  const toggleSource = async (src: AutomationSource) => {
    const res = await fetch("/api/admin/automation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_source",
        sourceId: src.id,
        enabled: !src.enabled,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSources((prev) => prev.map((s) => (s.id === src.id ? data.source : s)));
    }
  };

  const handleSaveTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTg(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_telegram_config",
          botToken: botTokenInput,
          adminChatId: adminChatIdInput,
          channelId: channelIdInput,
          webhookSecret: webhookSecretInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed saving Telegram config");

      setTgConfig(data.telegramConfig);
      if (data.botUsername) setBotUsername(data.botUsername);
      setBotTokenInput("");
      setWebhookSecretInput("");
      setScanMsg(
        `Verified bot @${data.botUsername || "telegram"}! ${
          data.savedToEnvLocal
            ? "Saved to .env.local and activated immediately."
            : "Activated in server memory (also add these keys to Vercel Environment Variables for persistence)."
        }`
      );
      if (data.telegramConfig?.configured) {
        setShowTgSetup(false);
      }
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed saving Telegram config");
    } finally {
      setSavingTg(false);
    }
  };

  const handleDetectChats = async () => {
    setDetectingChats(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "detect_telegram_chats",
          botToken: botTokenInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed detecting chats");

      setDetectedChats(data.chats || []);
      if ((data.chats || []).length === 0) {
        setScanMsg(
          "No recent messages found yet. Open your bot in Telegram, tap Start (or send 'hi'), then click Detect Chat ID again."
        );
      } else {
        setScanMsg(
          `Found ${data.chats.length} Telegram chat(s). Click any chat pill below to fill your Chat ID.`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed detecting chats");
    } finally {
      setDetectingChats(false);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTg(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_telegram" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Telegram test failed");
      setScanMsg("Test alert sent! Check your Telegram chat.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Telegram test failed");
    } finally {
      setTestingTg(false);
    }
  };

  const handleSendAllPendingToTelegram = async () => {
    setSendingBatchTg(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_all_pending_telegram" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed sending drafts");
      if (Array.isArray(data.pending)) setPending(data.pending);
      setScanMsg(
        data.sentCount > 0
          ? `Sent ${data.sentCount} pending approval card(s) to Telegram!`
          : "All visible pending drafts have already been sent to Telegram."
      );
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Batch send failed");
    } finally {
      setSendingBatchTg(false);
    }
  };

  const handlePollTelegramOnce = async () => {
    setPollingTg(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "poll_telegram_once" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed syncing Telegram updates");
      if (Array.isArray(data.pending)) setPending(data.pending);
      setScanMsg(
        data.processed > 0
          ? `Processed ${data.processed} Telegram interaction(s) and updated post statuses!`
          : "No new button taps or commands in Telegram right now."
      );
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed syncing Telegram updates");
    } finally {
      setPollingTg(false);
    }
  };

  const handleIngest = async (urlToIngest: string) => {
    if (!urlToIngest.startsWith("http")) return;
    setIngesting(true);
    setErrorMsg("");
    setScanMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ingest_url",
          url: urlToIngest,
          boardSlug: ingestBoard,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ingest failed");
      if (data.alreadyExists) {
        setScanMsg(`Already exists in database: ${data.post.title}`);
      } else {
        setPending((prev) => [data.post, ...prev]);
        setScanMsg(`Drafted "${data.post.title}" into Telegram approval queue!`);
        setIngestUrl("");
      }
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Ingest failed");
    } finally {
      setIngesting(false);
    }
  };

  const handleWebSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webQuery.trim()) return;
    setSearchingWeb(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "web_search", query: webQuery }),
      });
      const data = await res.json();
      setWebHits(data.hits || []);
    } catch {
      setErrorMsg("Web search failed");
    } finally {
      setSearchingWeb(false);
    }
  };

  const approveOrReject = async (postId: string, status: "published" | "rejected") => {
    const res = await fetch(`/api/admin/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setPending((prev) => prev.filter((p) => p.id !== postId));
      setScanMsg(
        status === "published"
          ? "Approved & published live onto JKExamHub + sitemap!"
          : "Draft rejected."
      );
      router.refresh();
    }
  };

  const sendToTelegram = async (postId: string) => {
    setErrorMsg("");
    const res = await fetch("/api/admin/automation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send_telegram", postId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed sending to Telegram");
    } else {
      setPending((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, telegramMessageId: data.messageId } : p))
      );
      setScanMsg("Approval card + attached PDF sent to your Telegram!");
    }
  };

  const registerWebhook = async () => {
    setErrorMsg("");
    const res = await fetch("/api/admin/automation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_webhook" }),
    });
    const data = await res.json();
    if (!res.ok || data.ok === false) {
      setErrorMsg(data.error || data.description || "Webhook registration failed");
    } else {
      setScanMsg("Telegram Webhook registered successfully!");
    }
  };

  return (
    <div className="space-y-8">
      {/* Feedback Banners */}
      {scanMsg && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
          {scanMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Top Row: Portal Crawler + Telegram Setup */}
      <div className="grid gap-5 lg:grid-cols-[1.05fr_1.25fr]">
        {/* Portal Crawler Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
              <Bot className="h-4 w-4" /> Autonomous Portal Crawler + PDF Mirror
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-lg font-extrabold">
              Scan Official J&amp;K Websites
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Crawls JKSSB, JKBOPEE, JKPSC, J&amp;K High Court, Kashmir Univ, Jammu Univ &amp; SKUAST, downloads official PDFs, extracts key dates, and queues drafts for approval.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={scanning}
                onClick={runScanNow}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {scanning ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Scanning Portals...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Scan All 8 Portals Now
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/70">
                <label
                  htmlFor="sync-interval-select"
                  className="text-[11px] font-bold text-slate-600 dark:text-slate-300"
                >
                  Auto-Sync:
                </label>
                <select
                  id="sync-interval-select"
                  disabled={savingInterval}
                  value={syncIntervalMinutes}
                  onChange={(e) => handleSaveInterval(Number(e.target.value))}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-900 outline-none ring-1 ring-slate-200 focus:ring-blue-500 dark:bg-slate-900 dark:text-white dark:ring-slate-700"
                >
                  {SYNC_INTERVAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              {syncIntervalMinutes === 0
                ? "Automatic cloud sync is currently paused; use Scan All 8 Portals Now anytime."
                : `Cloud scheduler checks automatically every ${
                    syncIntervalMinutes >= 60
                      ? `${syncIntervalMinutes / 60} hour${syncIntervalMinutes >= 120 ? "s" : ""}`
                      : `${syncIntervalMinutes} minutes`
                  } (no redeploy needed).`}
            </p>
          </div>
        </div>

        {/* Telegram Bot Setup & Control Center */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-base font-extrabold">
                <Send className="h-4 w-4 text-sky-600" /> Telegram Approval Bot Setup
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {botUsername
                  ? `Connected as @${botUsername}`
                  : tgConfig.configured
                  ? `Active · Token ${tgConfig.maskedBotToken} · Admin Chat ${tgConfig.adminChatId}`
                  : "Connect your @BotFather bot in 30 seconds to approve posts directly from Telegram."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  tgConfig.configured
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {tgConfig.configured ? "Connected" : "Needs Setup"}
              </span>
              <button
                type="button"
                onClick={() => setShowTgSetup((s) => !s)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold hover:border-blue-400 dark:border-slate-700"
              >
                <Settings2 className="h-3.5 w-3.5" />
                {showTgSetup ? "Hide Setup" : "Configure"}
              </button>
            </div>
          </div>

          {/* Operational Action Bar */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!tgConfig.configured || testingTg}
              onClick={handleTestTelegram}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-700 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Send className="h-3.5 w-3.5 text-sky-600" />
              {testingTg ? "Sending..." : "Send Test Alert"}
            </button>

            <button
              type="button"
              disabled={!tgConfig.configured || sendingBatchTg || unsentCount === 0}
              onClick={handleSendAllPendingToTelegram}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-45"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {sendingBatchTg
                ? "Sending Batch..."
                : `Send Unsent Drafts (${unsentCount})`}
            </button>

            {isHttpsSite ? (
              <button
                type="button"
                disabled={!tgConfig.configured}
                onClick={registerWebhook}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-45"
              >
                Register Production Webhook
              </button>
            ) : (
              <button
                type="button"
                disabled={!tgConfig.botTokenSet || pollingTg}
                onClick={handlePollTelegramOnce}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-500/20 disabled:opacity-45 dark:text-emerald-300"
                title="Checks Telegram for any Approve/Reject button taps made while running locally"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${pollingTg ? "animate-spin" : ""}`} />
                {pollingTg ? "Syncing Taps..." : "Sync Telegram Button Taps"}
              </button>
            )}
          </div>

          {/* Interactive Guided Setup Form */}
          {showTgSetup && (
            <form
              onSubmit={handleSaveTelegram}
              className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="rounded-lg bg-sky-500/10 px-3 py-2 text-[11px] leading-relaxed text-sky-900 dark:text-sky-200">
                <strong>3-Step Setup:</strong> 1) Message <code>@BotFather</code> on Telegram with{" "}
                <code>/newbot</code> and paste the token below. 2) Open your new bot and tap{" "}
                <strong>Start</strong>. 3) Click <strong>Detect Chat ID</strong>, select yourself, and hit{" "}
                <strong>Save &amp; Verify Bot</strong>.
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Bot Token {tgConfig.botTokenSet && `(Currently set: ${tgConfig.maskedBotToken})`}
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type={showToken ? "text" : "password"}
                        value={botTokenInput}
                        onChange={(e) => setBotTokenInput(e.target.value)}
                        placeholder={
                          tgConfig.botTokenSet
                            ? "Leave blank to keep existing token, or paste new token"
                            : "1234567890:AAH..."
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 pr-9 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        aria-label={showToken ? "Hide token" : "Show token"}
                      >
                        {showToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={detectingChats || (!botTokenInput && !tgConfig.botTokenSet)}
                      onClick={handleDetectChats}
                      className="shrink-0 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-[11px] font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-45 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
                    >
                      {detectingChats ? "Checking..." : "Detect Chat ID"}
                    </button>
                  </div>
                </div>

                {detectedChats.length > 0 && (
                  <div className="sm:col-span-2 rounded-xl border border-blue-200 bg-white p-2.5 dark:border-blue-900 dark:bg-slate-900">
                    <div className="mb-1.5 text-[10px] font-bold uppercase text-slate-500">
                      Detected Telegram Chats (Click to select Admin Chat ID):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {detectedChats.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            if (c.type === "channel") {
                              setChannelIdInput(c.id);
                            } else {
                              setAdminChatIdInput(c.id);
                            }
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800"
                        >
                          {c.label} ({c.type}) · <code>{c.id}</code>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Admin Chat ID (Required)
                  </label>
                  <input
                    type="text"
                    required
                    value={adminChatIdInput}
                    onChange={(e) => setAdminChatIdInput(e.target.value)}
                    placeholder="e.g. 987654321"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Public Channel ID (Optional auto-broadcast)
                  </label>
                  <input
                    type="text"
                    value={channelIdInput}
                    onChange={(e) => setChannelIdInput(e.target.value)}
                    placeholder="e.g. @jkexamhub or -100..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-[10px] text-slate-500">
                    {isHttpsSite
                      ? `Production HTTPS detected (${siteUrl}) — webhook ready.`
                      : "Running locally: run `npm run bot` or click 'Sync Telegram Button Taps' above."}
                  </div>
                  <button
                    type="submit"
                    disabled={savingTg}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    {savingTg ? "Verifying & Saving..." : "Save & Verify Bot"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Pending Approval Queue + Telegram Message Preview */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/30 p-6 space-y-4 dark:border-amber-900/40 dark:bg-amber-950/10">
        <div>
          <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold">
            Telegram Approval Queue ({pending.length})
          </h2>
          <p className="text-xs text-slate-500">
            Every scraped notice lands here first. Tap Approve inside Telegram — or preview &amp; approve directly below.
          </p>
        </div>

        {pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-300 bg-white p-8 text-center text-xs text-slate-500 dark:border-amber-800 dark:bg-slate-900">
            No pending drafts right now. Click &ldquo;Scan All 8 Portals Now&rdquo; or ingest a URL below.
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {pending.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-white dark:bg-blue-600">
                      {p.boardShortName} · {p.type}
                    </span>
                    <span className="text-slate-400">
                      {p.telegramMessageId ? "Sent to Telegram ✓" : "Local Preview Ready"}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{p.excerpt}</p>

                  {/* Mini Telegram Card Preview */}
                  <div className="mt-3 rounded-xl border border-sky-200/70 bg-sky-50/60 p-3 text-[11px] text-slate-700 dark:border-sky-900/40 dark:bg-sky-950/20 dark:text-slate-300">
                    <div className="font-bold text-sky-800 dark:text-sky-300">
                      Telegram Card Preview
                    </div>
                    <div className="mt-1">
                      📎 {p.attachments.length > 0 ? p.attachments[0].fileName : "Official Notice Link"}
                    </div>
                    <div className="mt-2 flex gap-1.5 text-[10px] font-bold">
                      <span className="rounded bg-white px-2 py-0.5 shadow-2xs dark:bg-slate-800">
                        ✅ Approve &amp; Publish
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 shadow-2xs dark:bg-slate-800">
                        ❌ Reject
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => approveOrReject(p.id, "published")}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => sendToTelegram(p.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700"
                  >
                    <Send className="h-3.5 w-3.5" /> Send to Telegram
                  </button>
                  <Link
                    href={`/admin/posts/${p.id}`}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold hover:border-blue-400 dark:border-slate-700"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => approveOrReject(p.id, "rejected")}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Internet Search Discovery + Direct URL Ingestor */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-base font-extrabold">
            <Link2 className="h-4 w-4 text-blue-600" /> Direct URL / PDF Ingestor
          </h2>
          <p className="text-xs text-slate-500">
            Paste any official PDF or notification webpage URL — the agent downloads the file, extracts text, and prepares a Telegram approval card.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              value={ingestUrl}
              onChange={(e) => setIngestUrl(e.target.value)}
              placeholder="https://jkssb.nic.in/Pdf/..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              value={ingestBoard}
              onChange={(e) => setIngestBoard(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
            >
              {boards.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.shortName}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={ingesting || !ingestUrl}
              onClick={() => handleIngest(ingestUrl)}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600"
            >
              {ingesting ? "Ingesting..." : "Ingest URL"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-base font-extrabold">
            <Globe className="h-4 w-4 text-emerald-600" /> Web Search Discovery
          </h2>
          <form onSubmit={handleWebSearch} className="flex gap-2">
            <input
              value={webQuery}
              onChange={(e) => setWebQuery(e.target.value)}
              placeholder="Search web for JKSSB / JKBOPEE / JKAS PDFs..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={searchingWeb}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
            >
              <Search className="h-3.5 w-3.5" /> {searchingWeb ? "..." : "Search Web"}
            </button>
          </form>

          {webHits.length > 0 && (
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-100 dark:divide-slate-800 dark:border-slate-800">
              {webHits.map((hit, i) => (
                <div key={i} className="flex items-center justify-between gap-2 p-2.5 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{hit.title}</div>
                    <div className="text-[10px] text-slate-400 truncate">{hit.url}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleIngest(hit.url)}
                    className="shrink-0 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    + Draft
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monitored Official Sources */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 font-[family-name:var(--font-jakarta)] text-base font-extrabold">
          Monitored Official J&amp;K Portals ({sources.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-800">
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 pr-4">Board</th>
                <th className="py-2.5 pr-4">Last Checked</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Drafts Found</th>
                <th className="py-2.5 text-right">Enabled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sources.map((src) => (
                <tr key={src.id}>
                  <td className="py-3 pr-4">
                    <div className="font-bold">{src.name}</div>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline"
                    >
                      {src.url.slice(0, 52)} <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                  <td className="py-3 pr-4 font-semibold">{src.boardShortName}</td>
                  <td className="py-3 pr-4 text-slate-500">
                    {src.lastCheckedAt ? formatDateIN(src.lastCheckedAt) : "Not run yet"}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        src.lastStatus === "ok"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : src.lastStatus === "error"
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {src.lastStatus.toUpperCase()}
                    </span>
                    {src.lastError && (
                      <div className="mt-1 text-[10px] text-rose-500 max-w-xs truncate">
                        {src.lastError}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-bold">{src.itemsFoundCount}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSource(src)}
                      className={`rounded-lg px-3 py-1 text-[11px] font-bold ${
                        src.enabled
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {src.enabled ? "Active" : "Paused"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Run History */}
      {runs.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 font-[family-name:var(--font-jakarta)] text-base font-extrabold">
            Recent Automation Runs
          </h2>
          <div className="space-y-2 text-xs">
            {runs.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-3.5 py-2.5 dark:border-slate-800"
              >
                <div>
                  <span className="font-bold uppercase text-blue-600">[{r.triggerType}]</span>{" "}
                  <span className="font-medium">{r.summary}</span>
                </div>
                <span className="text-[11px] text-slate-400">{formatDateIN(r.startedAt)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
