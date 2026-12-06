import { NextRequest } from "next/server";
import { getDbRepository } from "@/lib/db";
import { SEED_POSTS } from "@/lib/db/seed-data";
import { buildSimplePdfBuffer } from "@/lib/db/seed-pdfs";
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

    // Serverless fallback for seed PDFs when local disk doesn't have /data/uploads/seed
    if (rel[0] === "seed" && rel[1]) {
      const seedMatch = SEED_POSTS.find((p) => p.seedPdf?.fileName === rel[1]);
      if (seedMatch?.seedPdf) {
        const buf = buildSimplePdfBuffer(seedMatch.seedPdf.title, seedMatch.seedPdf.lines);
        const disposition = inline
          ? `inline; filename="${attachment.fileName}"`
          : `attachment; filename="${attachment.fileName}"`;
        return new Response(new Uint8Array(buf), {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Length": String(buf.byteLength),
            "Content-Disposition": disposition,
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }

    // Fallback to parent post's verified officialUrl if local file is absent
    const parentPost = await repo.getPostById(attachment.postId);
    if (parentPost?.officialUrl) {
      return Response.redirect(parentPost.officialUrl, 302);
    }

    return new Response("File not found", { status: 404 });
  }

  // Otherwise redirect to external / Supabase Storage public URL
  return Response.redirect(attachment.fileUrl, 302);
}
