import type { MetadataRoute } from "next";
import { getDbRepository } from "@/lib/db";
import { getSiteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const repo = getDbRepository();

  const [boards, posts, mocks] = await Promise.all([
    repo.listBoards(),
    repo.listPosts({ status: "published", limit: 500 }),
    repo.listMockTests(),
  ]);

  const staticRoutes = [
    "",
    "/notifications",
    "/syllabus",
    "/study-material",
    "/previous-papers",
    "/results",
    "/answer-keys",
    "/admit-cards",
    "/mock-tests",
    "/boards",
    "/search",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "hourly" as const,
    priority: route === "" ? 1.0 : 0.85,
  }));

  const boardRoutes = boards.map((b) => ({
    url: `${siteUrl}/boards/${b.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.85,
  }));

  const postRoutes = posts.map((p) => ({
    url: `${siteUrl}/posts/${p.slug}`,
    lastModified: new Date(p.updatedAt || p.createdAt),
    changeFrequency: p.type === "notification" ? ("daily" as const) : ("weekly" as const),
    priority: p.isFeatured ? 0.95 : 0.8,
  }));

  const mockRoutes = mocks.map((m) => ({
    url: `${siteUrl}/mock-tests/${m.slug}`,
    lastModified: new Date(m.updatedAt || m.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...boardRoutes, ...postRoutes, ...mockRoutes];
}
