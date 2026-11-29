import fs from "node:fs";
import path from "node:path";
import { getEnv, isTelegramConfigured } from "../src/lib/env";
import { fetchTelegramUpdates, handleTelegramUpdate } from "../src/lib/telegram/bot";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));

  if (!getEnv("TELEGRAM_BOT_TOKEN")) {
    console.error("Missing TELEGRAM_BOT_TOKEN in .env.local. Create a bot via @BotFather first.");
    process.exit(1);
  }

  console.log(
    `[JKExamHub Telegram Bot] Polling active (adminChatConfigured=${isTelegramConfigured()})...`
  );

  let offset: number | undefined;
  while (true) {
    try {
      const res = await fetchTelegramUpdates(offset);
      if (res.ok && Array.isArray(res.result)) {
        for (const update of res.result) {
          offset = update.update_id + 1;
          await handleTelegramUpdate(update);
        }
      }
    } catch (err) {
      console.error("[Telegram Poll Error]", err instanceof Error ? err.message : err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

main();
