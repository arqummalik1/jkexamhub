import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository } from "@/lib/db";
import type { PostInput } from "@/lib/types";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const repo = getDbRepository();
  const posts = await repo.listPosts({
    status: searchParams.get("status") || "all",
    boardSlug: searchParams.get("board") || "all",
    type: searchParams.get("type") || "all",
    search: searchParams.get("q") || "",
    limit: 100,
  });

  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as PostInput;
    if (!body.title || !body.boardId) {
      return NextResponse.json(
        { error: "Title and Exam Board are required" },
        { status: 400 }
      );
    }

    const repo = getDbRepository();
    const created = await repo.createPost({
      ...body,
      excerpt: body.excerpt || body.subtitle || body.title,
      contentHtml: body.contentHtml || `<p>${body.excerpt || body.title}</p>`,
    });

    revalidatePath("/");
    revalidatePath("/notifications");
    revalidatePath("/syllabus");
    revalidatePath("/study-material");
    revalidatePath("/sitemap.xml");
    revalidatePath(`/posts/${created.slug}`);

    return NextResponse.json({ post: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create post";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
