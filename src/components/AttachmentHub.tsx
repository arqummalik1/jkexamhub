"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, ExternalLink, Eye, FileSpreadsheet, FileText, X } from "lucide-react";
import type { PostAttachment } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

function subscribeEmpty() {
  return () => {};
}

const KIND_LABELS: Record<PostAttachment["kind"], string> = {
  official_pdf: "Official Notice PDF",
  syllabus_pdf: "Official Syllabus PDF",
  study_notes: "Study Notes / Revision Sheet",
  pyq_paper: "Previous Year Paper",
  admit_card: "Admit Card / Instructions",
  other: "Downloadable Attachment",
};

export function AttachmentHub({ attachments }: { attachments: PostAttachment[] }) {
  const [previewItem, setPreviewItem] = useState<PostAttachment | null>(null);
  const canEmbedPdf = useSyncExternalStore(
    subscribeEmpty,
    () => typeof navigator !== "undefined" && navigator.pdfViewerEnabled !== false,
    () => false
  );

  if (!attachments || attachments.length === 0) return null;

  return (
    <section
      id="downloads-and-attachments"
      className="glass-panel my-8 rounded-3xl p-5 sm:p-7"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            Official Documents &amp; Notes
          </span>
          <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-xl font-bold text-[var(--ink)]">
            Downloadable Materials &amp; Official PDFs
          </h2>
        </div>
        <span className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--muted)]">
          {attachments.length} {attachments.length === 1 ? "Attachment" : "Attachments"}
        </span>
      </div>

      <div className="space-y-3">
        {attachments.map((att) => {
          const isPdf = att.mimeType.includes("pdf") || att.fileName.toLowerCase().endsWith(".pdf");
          return (
            <div
              key={att.id}
              className="hairline-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                  {isPdf ? <FileText className="h-5 w-5" /> : <FileSpreadsheet className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                      {KIND_LABELS[att.kind] || "Document"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-[var(--muted)]">
                      <span>{formatBytes(att.fileSize)}</span>
                      <span aria-hidden="true">&bull;</span>
                      <span>{att.downloadCount} downloads</span>
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[var(--ink)]">
                    {att.title}
                  </p>
                  <p className="truncate font-mono text-[11px] text-[var(--muted)]">{att.fileName}</p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                {isPdf && (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(att)}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-blue-500/40 hover:text-[var(--accent)] sm:flex-none"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview PDF
                  </button>
                )}
                <a
                  href={`/api/attachments/${att.id}/download`}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:flex-none"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline PDF Viewer Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs sm:p-6"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className={`glass-panel flex w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-2xl ${
              canEmbedPdf ? "h-[88vh]" : "max-h-[85vh]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-[var(--ink)]">
                  {previewItem.title}
                </h3>
                <p className="truncate text-xs text-[var(--muted)]">{previewItem.fileName}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={`/api/attachments/${previewItem.id}/download?inline=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${
                    canEmbedPdf ? "inline-flex" : "hidden sm:inline-flex"
                  } min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-blue-500/40 hover:text-[var(--accent)]`}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open Tab
                </a>
                <a
                  href={`/api/attachments/${previewItem.id}/download`}
                  className="inline-flex min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close PDF preview"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="relative flex-1 bg-white dark:bg-slate-950">
              {canEmbedPdf ? (
                <object
                  data={`/api/attachments/${previewItem.id}/download?inline=1`}
                  type="application/pdf"
                  aria-label={previewItem.title}
                  className="h-full w-full"
                >
                  <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                      <FileText className="h-7 w-7" />
                    </div>
                    <div className="max-w-md space-y-1.5">
                      <h4 className="font-[family-name:var(--font-jakarta)] text-base font-bold text-[var(--ink)]">
                        {previewItem.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-[var(--muted)]">
                        Inline PDF preview is not active in this browser view. Open the official PDF directly in a new tab or download it below.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <a
                        href={`/api/attachments/${previewItem.id}/download?inline=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-blue-500/40"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Open in New Tab
                      </a>
                      <a
                        href={`/api/attachments/${previewItem.id}/download`}
                        className="inline-flex min-h-[42px] whitespace-nowrap items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Download className="h-3.5 w-3.5" /> Download PDF
                      </a>
                    </div>
                  </div>
                </object>
              ) : (
                <div className="flex flex-col items-center justify-center gap-4 px-6 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                    <FileText className="h-7 w-7" />
                  </div>
                  <div className="max-w-md space-y-1.5">
                    <h4 className="font-[family-name:var(--font-jakarta)] text-base font-bold text-[var(--ink)]">
                      {previewItem.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--muted)]">
                      {formatBytes(previewItem.fileSize)} &bull; Ready for full-screen mobile or desktop viewing. Open in your native PDF viewer tab or download directly.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={`/api/attachments/${previewItem.id}/download?inline=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-blue-500/40"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Open in New Tab
                    </a>
                    <a
                      href={`/api/attachments/${previewItem.id}/download`}
                      className="inline-flex min-h-[42px] whitespace-nowrap items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Download className="h-3.5 w-3.5" /> Download PDF
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
