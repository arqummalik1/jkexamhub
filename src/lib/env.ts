import fs from "node:fs";
import path from "node:path";

export function getEnv(name: string): string {
  return (process.env[name] || "").trim();
}

export function isSupabaseConfigured(): boolean {
  const url = getEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  return Boolean(url && (serviceKey || anonKey));
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getEnv("NEXT_PUBLIC_SUPABASE_URL") && getEnv("SUPABASE_SERVICE_ROLE_KEY"));
}

export function isTelegramConfigured(): boolean {
  return Boolean(getEnv("TELEGRAM_BOT_TOKEN") && getEnv("TELEGRAM_ADMIN_CHAT_ID"));
}

export interface TelegramConfigSummary {
  configured: boolean;
  botTokenSet: boolean;
  maskedBotToken: string;
  adminChatId: string;
  channelId: string;
  webhookSecretSet: boolean;
}

export function getTelegramConfigSummary(): TelegramConfigSummary {
  const token = getEnv("TELEGRAM_BOT_TOKEN");
  const adminChatId = getEnv("TELEGRAM_ADMIN_CHAT_ID");
  const channelId = getEnv("TELEGRAM_CHANNEL_ID");
  const webhookSecret = getEnv("TELEGRAM_WEBHOOK_SECRET");

  let maskedBotToken = "";
  if (token) {
    maskedBotToken =
      token.length > 14 ? `${token.slice(0, 8)}••••${token.slice(-4)}` : "••••••••";
  }

  return {
    configured: Boolean(token && adminChatId),
    botTokenSet: Boolean(token),
    maskedBotToken,
    adminChatId,
    channelId,
    webhookSecretSet: Boolean(webhookSecret),
  };
}

/**
 * Updates runtime process.env immediately and persists values into .env.local
 * when running on a writable local filesystem. On serverless read-only environments
 * (e.g. Vercel), updates process.env in memory and returns savedToEnvLocal=false.
 */
export function persistLocalEnvVars(updates: Record<string, string>): {
  savedToEnvLocal: boolean;
} {
  for (const [key, value] of Object.entries(updates)) {
    if (value === "") {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }

  try {
    const envPath = path.join(process.cwd(), ".env.local");
    const existingLines = fs.existsSync(envPath)
      ? fs.readFileSync(envPath, "utf8").split(/\r?\n/)
      : [];

    const remainingKeys = new Set(Object.keys(updates));
    const nextLines = existingLines.map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      const eq = trimmed.indexOf("=");
      if (eq === -1) return line;
      const key = trimmed.slice(0, eq).trim();
      if (remainingKeys.has(key)) {
        remainingKeys.delete(key);
        return `${key}=${updates[key]}`;
      }
      return line;
    });

    for (const key of remainingKeys) {
      nextLines.push(`${key}=${updates[key]}`);
    }

    const content = nextLines.join("\n").replace(/\n+$/, "\n");
    fs.writeFileSync(envPath, content, "utf8");
    return { savedToEnvLocal: true };
  } catch {
    return { savedToEnvLocal: false };
  }
}

export function getSiteUrl(): string {
  const explicit = getEnv("NEXT_PUBLIC_SITE_URL");
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelUrl = getEnv("VERCEL_URL");
  if (vercelUrl) return `https://${vercelUrl.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

export function getAdminConfig() {
  return {
    email: getEnv("ADMIN_EMAIL") || "admin@jkexamhub.in",
    password: getEnv("ADMIN_PASSWORD") || "jkexamhub-admin",
    sessionSecret:
      getEnv("ADMIN_SESSION_SECRET") || "jkexamhub-dev-fallback-secret-change-in-production",
  };
}

export function getStorageBucket(): string {
  return getEnv("SUPABASE_STORAGE_BUCKET") || "jkexamhub-media";
}
