import { NextRequest } from "next/server";
import { getDbRepository } from "@/lib/db";
import { resolveLocalUploadPath } from "@/lib/storage";
import fs from "node:fs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const inline = req.nextUrl.searchParams.get("inline") === "1";
  const repo = getDbRepository();
  const attachment = await repo.incrementAttachmentDownload(id);
  if (!attachment) {
    return new Response("Attachment not found", { status: 404 });
  }

  // If served from local /api/files/..., stream directly with download header
  if (attachment.fileUrl.startsWith("/api/files/")) {
    const rel = attachment.fileUrl.replace("/api/files/", "").split("/");
    const fullPath = resolveLocalUploadPath(rel);
    if (fullPath) {
      const buf = fs.readFileSync(fullPath);
      const disposition = inline
        ? `inline; filename="${attachment.fileName}"`
        : `attachment; filename="${attachment.fileName}"`;
      return new Response(buf, {
        status: 200,
        headers: {
          "Content-Type": attachment.mimeType || "application/pdf",
          "Content-Length": String(buf.byteLength),
          "Content-Disposition": disposition,
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
  }

  // Otherwise redirect to external / Supabase Storage public URL
  return Response.redirect(attachment.fileUrl, 302);
}
