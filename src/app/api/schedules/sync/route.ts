import { revalidatePath } from "next/cache";
import { handleSchedule } from "@vercel/schedules";
import { runAutomationPipeline } from "@/lib/automation/pipeline";
import { sendPostApprovalToTelegram } from "@/lib/telegram/bot";

export const POST = handleSchedule(async (metadata) => {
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
