"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

export function QuickApprovalActions({ postId }: { postId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const act = async (status: "published" | "rejected") => {
    setBusy(true);
    await fetch(`/api/admin/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
      <button
        type="button"
        disabled={busy}
        onClick={() => act("published")}
        className="inline-flex whitespace-nowrap items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Publish
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => act("rejected")}
        className="inline-flex whitespace-nowrap items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
      >
        <XCircle className="h-3.5 w-3.5" /> Reject
      </button>
    </div>
  );
}
