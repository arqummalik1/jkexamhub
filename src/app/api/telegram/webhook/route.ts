import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { handleTelegramUpdate, type TelegramUpdate } from "@/lib/telegram/bot";

export async function POST(req: NextRequest) {
  const expectedSecret = getEnv("TELEGRAM_WEBHOOK_SECRET");
  const providedSecret = req.headers.get("x-telegram-bot-api-secret-token") || "";

  if (expectedSecret && providedSecret !== expectedSecret) {
    return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
  }

  try {
    const update = (await req.json()) as TelegramUpdate;
    await handleTelegramUpdate(update, (publishedPost) => {
      revalidatePath("/");
      revalidatePath("/notifications");
      revalidatePath("/syllabus");
      revalidatePath("/sitemap.xml");
      revalidatePath(`/posts/${publishedPost.slug}`);
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Webhook error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
