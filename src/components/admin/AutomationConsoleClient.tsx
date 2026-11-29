"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  Globe,
  Link2,
  Play,
  RefreshCw,
  Search,
  Send,
  XCircle,
} from "lucide-react";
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

export function AutomationConsoleClient({
  initialSources,
  initialRuns,
  initialPending,
  boards,
  telegramConfigured,
  siteUrl,
}: {
  initialSources: AutomationSource[];
  initialRuns: AutomationRunLog[];
  initialPending: Post[];
  boards: Board[];
  telegramConfigured: boolean;
  siteUrl: string;
}) {
  const router = useRouter();
  const [sources, setSources] = useState(initialSources);
  const [runs, setRuns] = useState(initialRuns);
  const [pending, setPending] = useState(initialPending);

  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // URL Ingestor & Web Search
  const [ingestUrl, setIngestUrl] = useState("");
  const [ingestBoard, setIngestBoard] = useState(boards[0]?.slug || "jkssb");
  const [ingesting, setIngesting] = useState(false);

  const [webQuery, setWebQuery] = useState("JKSSB notification 2026 pdf");
  const [webHits, setWebHits] = useState<WebHit[]>([]);
  const [searchingWeb, setSearchingWeb] = useState(false);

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
      {/* Top Status & Controls */}
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                <Bot className="h-4 w-4" /> Autonomous Portal Crawler + PDF Mirror
              </div>
              <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-lg font-extrabold">
                Scan Official J&amp;K Websites
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Crawls JKSSB, JKBOPEE, JKPSC, J&amp;K High Court, Kashmir Univ, Jammu Univ &amp; SKUAST, downloads official PDFs, extracts key dates, and queues drafts for Telegram approval.
              </p>
            </div>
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
          </div>

          {scanMsg && (
            <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
              {scanMsg}
            </div>
          )}
          {errorMsg && (
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Telegram Bot Connection Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-base font-extrabold">
              <Send className="h-4 w-4 text-sky-600" /> Telegram Approval Bot
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                telegramConfigured
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
            >
              {telegramConfigured ? "Token Configured" : "Awaiting Token"}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Set <code className="text-blue-600">TELEGRAM_BOT_TOKEN</code> &amp;{" "}
            <code className="text-blue-600">TELEGRAM_ADMIN_CHAT_ID</code> in{" "}
            <code>.env.local</code> (or Vercel). Locally, run{" "}
            <code className="font-bold">npm run bot</code>. For HTTPS webhook mode (current URL: <code>{siteUrl}</code>), click below:
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={registerWebhook}
              className="rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700"
            >
              Register Production Webhook
            </button>
            <code className="rounded-xl bg-slate-100 px-3 py-2 text-[11px] dark:bg-slate-800">
              Schedule: Every 30 mins
            </code>
          </div>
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
