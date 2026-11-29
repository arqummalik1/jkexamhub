import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDbRepository } from "@/lib/db";
import type { MockTest } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const repo = getDbRepository();
  const tests = await repo.listMockTests(true);
  return NextResponse.json({ tests });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      title: string;
      description: string;
      boardId: string;
      durationMinutes: number;
      totalMarks: number;
      negativeMarking: number;
      difficulty: MockTest["difficulty"];
      questions: Array<{
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
        subject: string;
      }>;
    };

    if (!body.title || !body.boardId || !body.questions?.length) {
      return NextResponse.json(
        { error: "Title, board, and at least one question are required" },
        { status: 400 }
      );
    }

    const repo = getDbRepository();
    const created = await repo.createMockTest(body);
    revalidatePath("/mock-tests");
    return NextResponse.json({ test: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create mock test";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
