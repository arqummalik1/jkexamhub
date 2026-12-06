import { revalidatePath } from "next/cache";
import { handleSchedule } from "@vercel/schedules";
import { runAutomationPipeline } from "@/lib/automation/pipeline";
import { getDbRepository } from "@/lib/db";
import { sendPostApprovalToTelegram } from "@/lib/telegram/bot";

export const POST = handleSchedule(async (metadata) => {
  const repo = getDbRepository();
  const intervalRaw = await repo.getSetting("automation_interval_minutes");
  const intervalMinutes = intervalRaw !== null ? Number(intervalRaw) : 30;

  if (!Number.isFinite(intervalMinutes) || intervalMinutes <= 0) {
    console.log(
      `[Vercel Schedule ${metadata.name}] execution=${metadata.executionId}: Skipped (auto-sync paused in Admin)`
    );
    return;
  }

  // Respect Admin-configured sync interval (e.g. 15, 30, 60, 120, 360, 720, 1440 mins)
  // on top of the 15-min Vercel Schedule heartbeat (with 2-min jitter cushion).
  if (intervalMinutes > 15) {
    const recentRuns = await repo.listAutomationRuns(10);
    const lastCronRun = recentRuns.find(
      (r) => r.triggerType === "cron" && r.status === "completed"
    );
    if (lastCronRun) {
      const elapsedMs = Date.now() - new Date(lastCronRun.startedAt).getTime();
      const minGapMs = Math.max(0, intervalMinutes - 2) * 60_000;
      if (elapsedMs < minGapMs) {
        const remainingMins = Math.ceil((minGapMs - elapsedMs) / 60_000);
        console.log(
          `[Vercel Schedule ${metadata.name}] execution=${metadata.executionId}: Skipped (${remainingMins}m remaining for ${intervalMinutes}m cadence)`
        );
        return;
      }
    }
  }

  const res = await runAutomationPipeline({
    triggerType: "cron",
    executionId: metadata.executionId,
    maxNewPerSource: 3,
    sendToTelegram: sendPostApprovalToTelegram,
  });

  if (res.createdPosts.length > 0) {
    revalidatePath("/admin");
    revalidatePath("/admin/automation");
  }

  console.log(
    `[Vercel Schedule ${metadata.name}] execution=${metadata.executionId}: ${res.run.summary}`
  );
});
