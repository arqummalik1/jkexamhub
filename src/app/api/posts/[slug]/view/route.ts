import { NextRequest } from "next/server";
import { getDbRepository } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const repo = getDbRepository();
  const post = await repo.getPostBySlug(slug);
  if (!post) return Response.json({ ok: false }, { status: 404 });
  await repo.incrementPostView(post.id);
  return Response.json({ ok: true });
}
