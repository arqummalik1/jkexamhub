import { getDbRepository } from "@/lib/db";
import { getPostHref } from "@/lib/utils";
import { Footer } from "./Footer";
import { MobileInstallPrompt } from "./MobileInstallPrompt";
import { Navbar } from "./Navbar";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const repo = getDbRepository();
  const [boards, topNotifications] = await Promise.all([
    repo.listBoards(),
    repo.listPosts({ status: "published", type: "notification", limit: 1 }),
  ]);

  const urgent = topNotifications[0];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        boards={boards}
        tickerText={urgent?.title}
        tickerHref={urgent ? getPostHref(urgent.slug) : "/notifications"}
      />
      <main className="flex-1">{children}</main>
      <MobileInstallPrompt />
      <Footer boards={boards} />
    </div>
  );
}
