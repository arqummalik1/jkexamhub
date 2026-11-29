import { NextRequest } from "next/server";
import { getDbRepository } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const repo = getDbRepository();
  const test = await repo.getMockTestBySlug(slug);
  if (!test) return Response.json({ ok: false }, { status: 404 });
  await repo.incrementMockAttempt(test.id);
  return Response.json({ ok: true });
}
