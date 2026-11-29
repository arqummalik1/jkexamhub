import { NextRequest, NextResponse } from "next/server";
import { createAdminSessionCookie, verifyAdminCredentials } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim();
    const password = body.password || "";

    const valid = await verifyAdminCredentials(email, password);
    if (!valid) {
      return NextResponse.json({ error: "Invalid admin credentials" }, { status: 401 });
    }

    const cookie = createAdminSessionCookie(email);
    const res = NextResponse.json({ ok: true, email });
    res.cookies.set(cookie.name, cookie.value, cookie.options);
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
