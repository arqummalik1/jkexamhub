"use client";

import { useState } from "react";
import { Download, Eye, FileSpreadsheet, FileText, X } from "lucide-react";
import type { PostAttachment } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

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

  if (!attachments || attachments.length === 0) return null;

  return (
    <section
      id="downloads-and-attachments"
      className="my-8 rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/70 to-indigo-50/50 p-5 sm:p-6 dark:border-blue-900/50 dark:from-blue-950/30 dark:to-slate-900"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Self-Hosted Verified Mirror
          </span>
          <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-bold text-slate-900 dark:text-white">
            Downloadable Materials &amp; Official PDFs
          </h2>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-xs dark:bg-slate-800 dark:text-slate-300">
          {attachments.length} {attachments.length === 1 ? "Attachment" : "Attachments"}
        </span>
      </div>

      <div className="space-y-3">
        {attachments.map((att) => {
          const isPdf = att.mimeType.includes("pdf") || att.fileName.toLowerCase().endsWith(".pdf");
          return (
            <div
              key={att.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-white/80 bg-white/95 p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                  {isPdf ? <FileText className="h-5 w-5" /> : <FileSpreadsheet className="h-5 w-5" />}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {KIND_LABELS[att.kind] || "Document"}
                    </span>
                    <span className="text-xs text-slate-400">{formatBytes(att.fileSize)}</span>
                    <span className="text-xs text-slate-400">· {att.downloadCount} downloads</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {att.title}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">{att.fileName}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {isPdf && (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(att)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview PDF
                  </button>
                )}
                <a
                  href={`/api/attachments/${att.id}/download`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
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
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-white shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {previewItem.title}
                </h3>
                <p className="text-xs text-slate-500">{previewItem.fileName}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/attachments/${previewItem.id}/download`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={`/api/attachments/${previewItem.id}/download?inline=1`}
              title={previewItem.title}
              className="h-full w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </section>
  );
}
