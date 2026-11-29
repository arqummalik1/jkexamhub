import { isSupabaseAdminConfigured } from "../env";
import type { DbRepository } from "./repo-interface";
import { SqliteRepository } from "./sqlite";
import { SupabaseRepository } from "./supabase-repo";

let repoInstance: DbRepository | null = null;

export function getDbRepository(): DbRepository {
  if (repoInstance) return repoInstance;
  repoInstance = isSupabaseAdminConfigured()
    ? new SupabaseRepository()
    : new SqliteRepository();
  return repoInstance;
}

export function getStorageModeLabel(): "supabase" | "sqlite-local" {
  return isSupabaseAdminConfigured() ? "supabase" : "sqlite-local";
}

export type { AdminStats, DbRepository } from "./repo-interface";
