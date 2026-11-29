import { NextRequest } from "next/server";
import { getDbRepository } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q") || "";
  const boardSlug = searchParams.get("board") || "all";
  const type = searchParams.get("type") || "all";
  const limit = Math.min(Number(searchParams.get("limit") || 30), 100);

  const repo = getDbRepository();
  const [posts, boards, mockTests] = await Promise.all([
    repo.listPosts({
      status: "published",
      boardSlug,
      type,
      search: q,
      limit,
    }),
    repo.listBoards(),
    repo.listMockTests(),
  ]);

  const filteredMocks = q.trim()
    ? mockTests.filter(
        (m) =>
          m.title.toLowerCase().includes(q.toLowerCase()) ||
          m.description.toLowerCase().includes(q.toLowerCase())
      )
    : mockTests.slice(0, 5);

  return Response.json({
    posts: posts.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      type: p.type,
      category: p.category,
      examStatus: p.examStatus,
      boardSlug: p.boardSlug,
      boardShortName: p.boardShortName,
      lastDate: p.lastDate,
      publishedAt: p.publishedAt,
      attachmentCount: p.attachments.length,
    })),
    boards,
    mockTests: filteredMocks,
  });
}
