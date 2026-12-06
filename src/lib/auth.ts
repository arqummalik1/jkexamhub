import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getAdminConfig, getEnv, getSiteUrl, isSupabaseConfigured } from "./env";
import { createClient } from "@supabase/supabase-js";

const COOKIE_NAME = "jkexamhub_admin_session";

function signToken(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createAdminSessionCookie(email: string): {
  name: string;
  value: string;
  options: {
    httpOnly: boolean;
    sameSite: "lax";
    secure: boolean;
    path: string;
    maxAge: number;
  };
} {
  const { sessionSecret } = getAdminConfig();
  const payload = {
    email,
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = signToken(payloadB64, sessionSecret);
  return {
    name: COOKIE_NAME,
    value: `${payloadB64}.${sig}`,
    options: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://"),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    },
  };
}

export function verifySessionCookieValue(raw?: string | null): { email: string } | null {
  if (!raw || !raw.includes(".")) return null;
  const [payloadB64, sig] = raw.split(".", 2);
  if (!payloadB64 || !sig) return null;
  const { sessionSecret } = getAdminConfig();
  const expected = signToken(payloadB64, sessionSecret);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
      role?: string;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) return null;
    if (parsed.role !== "admin") return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export async function verifyAdminCredentials(email: string, password: string): Promise<boolean> {
  const cfg = getAdminConfig();
  if (email.trim().toLowerCase() === cfg.email.toLowerCase() && password === cfg.password) {
    return true;
  }

  // Optional Supabase Auth admin login when configured with app_metadata.role = 'admin'
  if (isSupabaseConfigured() && getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")) {
    const sb = createClient(getEnv("NEXT_PUBLIC_SUPABASE_URL"), getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
      auth: { persistSession: false },
    });
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (!error && data.user?.app_metadata?.role === "admin") {
      return true;
    }
  }
  return false;
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const store = await cookies();
  const cookie = store.get(COOKIE_NAME);
  return verifySessionCookieValue(cookie?.value);
}

export function getClearAdminCookie() {
  return {
    name: COOKIE_NAME,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://"),
      path: "/",
      maxAge: 0,
    },
  };
}
