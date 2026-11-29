import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository } from "@/lib/db";
import type { PostInput } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const repo = getDbRepository();
  const post = await repo.getPostById(id);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = (await req.json()) as Partial<PostInput>;
    const repo = getDbRepository();
    const updated = await repo.updatePost(id, body);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

    revalidatePath("/");
    revalidatePath("/notifications");
    revalidatePath("/syllabus");
    revalidatePath("/study-material");
    revalidatePath("/sitemap.xml");
    revalidatePath(`/posts/${updated.slug}`);

    return NextResponse.json({ post: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const repo = getDbRepository();
  const existing = await repo.getPostById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await repo.deletePost(id);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath(`/posts/${existing.slug}`);
  return NextResponse.json({ ok: true });
}
