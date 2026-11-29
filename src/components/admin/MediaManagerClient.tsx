"use client";

import { useState } from "react";
import { Check, Copy, FileText, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import type { MediaAsset } from "@/lib/types";
import { formatBytes, formatDateIN } from "@/lib/utils";

export function MediaManagerClient({ initialAssets }: { initialAssets: MediaAsset[] }) {
  const [assets, setAssets] = useState(initialAssets);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "image" | "document">("all");

  const uploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          setAssets((prev) => [data.asset, ...prev]);
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const copyUrl = async (asset: MediaAsset) => {
    await navigator.clipboard.writeText(asset.fileUrl);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const visible = assets.filter((a) => (filter === "all" ? true : a.assetKind === filter));

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/40 p-8 text-center transition hover:border-blue-500 dark:border-blue-800 dark:bg-blue-950/20">
        <Upload className="mb-2 h-7 w-7 text-blue-600" />
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {uploading ? "Uploading files..." : "Click to upload Images, PDFs, Study Notes, or ZIPs"}
        </span>
        <span className="mt-1 text-xs text-slate-500">
          Stored directly in Supabase Storage (when connected) or local media mirror (max 25 MB/file).
        </span>
        <input
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx,.zip,.txt"
          onChange={uploadFiles}
          className="hidden"
        />
      </label>

      <div className="flex gap-2">
        {(["all", "image", "document"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize ${
              filter === k
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-600 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300"
            }`}
          >
            {k === "all" ? `All (${assets.length})` : `${k}s`}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          No uploaded media files yet. Upload images or PDFs above to reuse across posts.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                {asset.assetKind === "image" ? (
                  <img
                    src={asset.fileUrl}
                    alt={asset.originalName}
                    className="h-36 w-full rounded-xl object-cover border border-slate-100 dark:border-slate-800"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                    <FileText className="h-10 w-10 text-blue-600" />
                  </div>
                )}
                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                  {asset.assetKind === "image" ? (
                    <ImageIcon className="h-3.5 w-3.5" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )}
                  {formatBytes(asset.fileSize)} · {formatDateIN(asset.createdAt)}
                </div>
                <p className="mt-1 truncate text-xs font-bold text-slate-900 dark:text-white">
                  {asset.originalName}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => copyUrl(asset)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600"
                >
                  {copiedId === asset.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied URL
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy URL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => remove(asset.id)}
                  className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
