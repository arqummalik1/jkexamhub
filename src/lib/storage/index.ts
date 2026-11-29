import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getEnv, getStorageBucket, isSupabaseAdminConfigured } from "../env";

export interface StoredFileResult {
  fileName: string;
  originalName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  assetKind: "image" | "document";
}

const UPLOAD_ROOT = path.join(process.cwd(), "data", "uploads");

function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return base || `file-${Date.now()}`;
}

export function detectAssetKind(mimeType: string, fileName: string): "image" | "document" {
  if (mimeType.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(fileName)) {
    return "image";
  }
  return "document";
}

export async function saveUploadedBuffer(options: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder?: "images" | "attachments" | "scraped";
}): Promise<StoredFileResult> {
  const folder = options.folder || (options.mimeType.startsWith("image/") ? "images" : "attachments");
  const safeBase = sanitizeFileName(options.originalName);
  const hash = crypto.randomBytes(4).toString("hex");
  const uniqueName = `${Date.now()}-${hash}-${safeBase}`;
  const assetKind = detectAssetKind(options.mimeType, safeBase);

  if (isSupabaseAdminConfigured()) {
    const supabase = createClient(
      getEnv("NEXT_PUBLIC_SUPABASE_URL"),
      getEnv("SUPABASE_SERVICE_ROLE_KEY"),
      { auth: { persistSession: false } }
    );
    const bucket = getStorageBucket();
    const objectPath = `${folder}/${uniqueName}`;
    const { error } = await supabase.storage.from(bucket).upload(objectPath, options.buffer, {
      contentType: options.mimeType,
      upsert: true,
    });
    if (!error) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
      return {
        fileName: uniqueName,
        originalName: options.originalName,
        fileUrl: data.publicUrl,
        mimeType: options.mimeType,
        fileSize: options.buffer.byteLength,
        assetKind,
      };
    }
    console.warn("[Storage] Supabase upload failed, falling back to local disk:", error.message);
  }

  const targetDir = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, uniqueName);
  fs.writeFileSync(targetPath, options.buffer);

  return {
    fileName: uniqueName,
    originalName: options.originalName,
    fileUrl: `/api/files/${folder}/${uniqueName}`,
    mimeType: options.mimeType,
    fileSize: options.buffer.byteLength,
    assetKind,
  };
}

export function resolveLocalUploadPath(segments: string[]): string | null {
  if (!segments || segments.length === 0) return null;
  const cleaned = segments.filter((s) => s && !s.includes("..") && !s.includes("\0"));
  if (cleaned.length !== segments.length) return null;
  const full = path.resolve(UPLOAD_ROOT, ...cleaned);
  if (!full.startsWith(path.resolve(UPLOAD_ROOT))) return null;
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  return full;
}
