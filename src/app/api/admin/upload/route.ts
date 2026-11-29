import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository } from "@/lib/db";
import { saveUploadedBuffer } from "@/lib/storage";

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderInput = formData.get("folder");
    const folder =
      folderInput === "images" || folderInput === "attachments"
        ? folderInput
        : undefined;

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 25 MB upload limit" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await saveUploadedBuffer({
      buffer,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      folder,
    });

    const repo = getDbRepository();
    const recorded = await repo.recordMediaAsset(stored);
    return NextResponse.json({ asset: recorded }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
