import fs from "node:fs";
import path from "node:path";
import { runAutomationPipeline } from "../src/lib/automation/pipeline";
import { sendPostApprovalToTelegram } from "../src/lib/telegram/bot";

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
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  const result = await runAutomationPipeline({
    triggerType: "antigravity",
    maxNewPerSource: 2,
    sendToTelegram: sendPostApprovalToTelegram,
  });

  console.log(JSON.stringify({
    status: result.run.status,
    summary: result.run.summary,
    draftsCreated: result.createdPosts.map((p) => ({
      id: p.id,
      title: p.title,
      board: p.boardShortName,
      attachments: p.attachments.length,
    })),
    errors: result.errors,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
