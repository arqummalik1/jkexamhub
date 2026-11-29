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
