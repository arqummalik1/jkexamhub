import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type DatabaseType from "better-sqlite3";
import type {
  AutomationRunLog,
  AutomationSource,
  Board,
  MediaAsset,
  MockQuestion,
  MockTest,
  Post,
  PostAttachment,
  PostFilters,
  PostInput,
} from "../types";
import { slugify } from "../utils";
import type { AdminStats, DbRepository } from "./repo-interface";
import {
  SEED_AUTOMATION_SOURCES,
  SEED_BOARDS,
  SEED_MOCK_TESTS,
  SEED_POSTS,
} from "./seed-data";
import { ensureSeedPdfFile } from "./seed-pdfs";

let dbInstance: DatabaseType.Database | null = null;
let seeded = false;

function getDb(): DatabaseType.Database {
  if (dbInstance) return dbInstance;
  // Dynamic require keeps better-sqlite3 strictly out of Vercel cloud bundles when Supabase is active
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const BetterSqlite3 = require("better-sqlite3") as typeof DatabaseType;
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "jkexamhub.db");
  const db = new BetterSqlite3(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  initSchema(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseType.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS boards (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      official_url TEXT NOT NULL,
      accent_color TEXT NOT NULL DEFAULT '#1769ff',
      icon_name TEXT NOT NULL DEFAULT 'Landmark',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      excerpt TEXT NOT NULL DEFAULT '',
      content_html TEXT NOT NULL DEFAULT '',
      board_id TEXT NOT NULL REFERENCES boards(id),
      type TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      status TEXT NOT NULL DEFAULT 'draft',
      exam_status TEXT NOT NULL DEFAULT 'active',
      is_featured INTEGER NOT NULL DEFAULT 0,
      advt_number TEXT,
      vacancies TEXT,
      qualification TEXT,
      age_limit TEXT,
      application_fee TEXT,
      salary TEXT,
      last_date TEXT,
      exam_date TEXT,
      official_url TEXT,
      apply_url TEXT,
      cover_image TEXT,
      gallery_images TEXT NOT NULL DEFAULT '[]',
      key_dates TEXT NOT NULL DEFAULT '[]',
      tables_json TEXT NOT NULL DEFAULT '[]',
      syllabus_sections TEXT NOT NULL DEFAULT '[]',
      faqs TEXT NOT NULL DEFAULT '[]',
      tags TEXT NOT NULL DEFAULT '[]',
      author_name TEXT NOT NULL DEFAULT 'JKExamHub Editorial Desk',
      seo_title TEXT,
      seo_description TEXT,
      seo_keywords TEXT,
      source_url TEXT,
      source_hash TEXT UNIQUE,
      telegram_message_id TEXT,
      view_count INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sqlite_posts_status ON posts(status, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sqlite_posts_board ON posts(board_id, type, status);

    CREATE TABLE IF NOT EXISTS attachments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'application/pdf',
      file_size INTEGER NOT NULL DEFAULT 0,
      kind TEXT NOT NULL DEFAULT 'official_pdf',
      download_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      asset_kind TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      board_id TEXT NOT NULL REFERENCES boards(id),
      duration_minutes INTEGER NOT NULL DEFAULT 20,
      total_marks REAL NOT NULL DEFAULT 20,
      negative_marking REAL NOT NULL DEFAULT 0.25,
      difficulty TEXT NOT NULL DEFAULT 'Exam-Level',
      is_published INTEGER NOT NULL DEFAULT 1,
      attempts_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mock_questions (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT 'General',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS automation_sources (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      board_id TEXT NOT NULL REFERENCES boards(id),
      url TEXT NOT NULL,
      scraper_type TEXT NOT NULL,
      default_post_type TEXT NOT NULL DEFAULT 'notification',
      enabled INTEGER NOT NULL DEFAULT 1,
      last_checked_at TEXT,
      last_status TEXT NOT NULL DEFAULT 'idle',
      last_error TEXT,
      items_found_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS automation_runs (
      id TEXT PRIMARY KEY,
      execution_id TEXT NOT NULL UNIQUE,
      trigger_type TEXT NOT NULL,
      status TEXT NOT NULL,
      sources_checked INTEGER NOT NULL DEFAULT 0,
      new_items_found INTEGER NOT NULL DEFAULT 0,
      drafts_created INTEGER NOT NULL DEFAULT 0,
      telegram_sent INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL DEFAULT '',
      started_at TEXT NOT NULL,
      finished_at TEXT
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapAttachmentRow(row: Record<string, unknown>): PostAttachment {
  return {
    id: String(row.id),
    postId: String(row.post_id),
    title: String(row.title),
    fileName: String(row.file_name),
    fileUrl: String(row.file_url),
    mimeType: String(row.mime_type),
    fileSize: Number(row.file_size || 0),
    kind: row.kind as PostAttachment["kind"],
    downloadCount: Number(row.download_count || 0),
    createdAt: String(row.created_at),
  };
}

function mapPostRow(
  db: DatabaseType.Database,
  row: Record<string, unknown>
): Post {
  const attRows = db
    .prepare("SELECT * FROM attachments WHERE post_id = ? ORDER BY created_at ASC")
    .all(String(row.id)) as Array<Record<string, unknown>>;

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle || ""),
    excerpt: String(row.excerpt || ""),
    contentHtml: String(row.content_html || ""),
    boardId: String(row.board_id),
    boardSlug: row.board_slug ? String(row.board_slug) : undefined,
    boardName: row.board_name ? String(row.board_name) : undefined,
    boardShortName: row.board_short_name ? String(row.board_short_name) : undefined,
    type: row.type as Post["type"],
    category: String(row.category || "General"),
    status: row.status as Post["status"],
    examStatus: row.exam_status as Post["examStatus"],
    isFeatured: Boolean(row.is_featured),
    advtNumber: row.advt_number ? String(row.advt_number) : null,
    vacancies: row.vacancies ? String(row.vacancies) : null,
    qualification: row.qualification ? String(row.qualification) : null,
    ageLimit: row.age_limit ? String(row.age_limit) : null,
    applicationFee: row.application_fee ? String(row.application_fee) : null,
    salary: row.salary ? String(row.salary) : null,
    lastDate: row.last_date ? String(row.last_date) : null,
    examDate: row.exam_date ? String(row.exam_date) : null,
    officialUrl: row.official_url ? String(row.official_url) : null,
    applyUrl: row.apply_url ? String(row.apply_url) : null,
    coverImage: row.cover_image ? String(row.cover_image) : null,
    galleryImages: parseJson(row.gallery_images as string, []),
    keyDates: parseJson(row.key_dates as string, []),
    tables: parseJson(row.tables_json as string, []),
    syllabusSections: parseJson(row.syllabus_sections as string, []),
    faqs: parseJson(row.faqs as string, []),
    tags: parseJson(row.tags as string, []),
    authorName: String(row.author_name || "JKExamHub Editorial Desk"),
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
    seoKeywords: row.seo_keywords ? String(row.seo_keywords) : null,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    sourceHash: row.source_hash ? String(row.source_hash) : null,
    telegramMessageId: row.telegram_message_id ? String(row.telegram_message_id) : null,
    viewCount: Number(row.view_count || 0),
    attachments: attRows.map(mapAttachmentRow),
    publishedAt: row.published_at ? String(row.published_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function buildFilterWhere(filters?: PostFilters): { sql: string; params: unknown[] } {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters?.status && filters.status !== "all") {
    clauses.push("p.status = ?");
    params.push(filters.status);
  }
  if (filters?.boardSlug && filters.boardSlug !== "all") {
    clauses.push("b.slug = ?");
    params.push(filters.boardSlug);
  }
  if (filters?.type && filters.type !== "all") {
    clauses.push("p.type = ?");
    params.push(filters.type);
  }
  if (filters?.category && filters.category !== "all") {
    clauses.push("LOWER(p.category) = LOWER(?)");
    params.push(filters.category);
  }
  if (filters?.featuredOnly) {
    clauses.push("p.is_featured = 1");
  }
  if (filters?.search && filters.search.trim()) {
    const term = `%${filters.search.trim()}%`;
    clauses.push(
      "(p.title LIKE ? OR p.excerpt LIKE ? OR p.category LIKE ? OR p.tags LIKE ? OR COALESCE(p.advt_number, '') LIKE ? OR b.name LIKE ?)"
    );
    params.push(term, term, term, term, term, term);
  }

  return {
    sql: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

function ensureUniqueSlug(db: DatabaseType.Database, baseSlug: string, excludeId?: string): string {
  let candidate = baseSlug || `post-${Date.now()}`;
  let idx = 2;
  while (true) {
    const row = excludeId
      ? db.prepare("SELECT id FROM posts WHERE slug = ? AND id != ?").get(candidate, excludeId)
      : db.prepare("SELECT id FROM posts WHERE slug = ?").get(candidate);
    if (!row) return candidate;
    candidate = `${baseSlug}-${idx++}`;
  }
}

export class SqliteRepository implements DbRepository {
  async ensureSeeded(): Promise<void> {
    if (seeded) return;
    const db = getDb();
    const countRow = db.prepare("SELECT COUNT(*) as cnt FROM boards").get() as { cnt: number };
    if (countRow.cnt > 0) {
      seeded = true;
      return;
    }

    const now = new Date().toISOString();
    const boardSlugToId = new Map<string, string>();

    const insertBoard = db.prepare(`
      INSERT INTO boards (id, slug, name, short_name, description, official_url, accent_color, icon_name, sort_order, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertSource = db.prepare(`
      INSERT INTO automation_sources (id, key, name, board_id, url, scraper_type, default_post_type, enabled, last_status, items_found_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'idle', 0)
    `);

    const tx = db.transaction(() => {
      for (const b of SEED_BOARDS) {
        const id = crypto.randomUUID();
        boardSlugToId.set(b.slug, id);
        insertBoard.run(
          id,
          b.slug,
          b.name,
          b.shortName,
          b.description,
          b.officialUrl,
          b.accentColor,
          b.iconName,
          b.sortOrder,
          now
        );
      }

      for (const src of SEED_AUTOMATION_SOURCES) {
        const boardId = boardSlugToId.get(src.boardSlug);
        if (!boardId) continue;
        insertSource.run(
          crypto.randomUUID(),
          src.key,
          src.name,
          boardId,
          src.url,
          src.scraperType,
          src.defaultPostType,
          src.enabled ? 1 : 0
        );
      }
    });
    tx();

    for (let i = 0; i < SEED_POSTS.length; i++) {
      const entry = SEED_POSTS[i];
      const boardId = boardSlugToId.get(entry.boardSlug);
      if (!boardId) continue;

      const attachments = [];
      if (entry.seedPdf) {
        const pdf = ensureSeedPdfFile(
          entry.seedPdf.fileName,
          entry.seedPdf.title,
          entry.seedPdf.lines
        );
        attachments.push({
          title: entry.seedPdf.title,
          fileName: entry.seedPdf.fileName,
          fileUrl: pdf.fileUrl,
          mimeType: "application/pdf",
          fileSize: pdf.fileSize,
          kind: entry.seedPdf.kind,
        });
      }

      await this.createPost({
        ...entry,
        boardId,
        attachments,
      });
    }

    for (const m of SEED_MOCK_TESTS) {
      const boardId = boardSlugToId.get(m.boardSlug);
      if (!boardId) continue;
      await this.createMockTest({
        title: m.title,
        description: m.description,
        boardId,
        durationMinutes: m.durationMinutes,
        totalMarks: m.totalMarks,
        negativeMarking: m.negativeMarking,
        difficulty: m.difficulty,
        isPublished: m.isPublished,
        questions: m.questions,
      });
    }

    seeded = true;
  }

  async listBoards(): Promise<Board[]> {
    await this.ensureSeeded();
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT b.*, COUNT(p.id) as post_count
        FROM boards b
        LEFT JOIN posts p ON p.board_id = b.id AND p.status = 'published'
        GROUP BY b.id
        ORDER BY b.sort_order ASC
      `)
      .all() as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      shortName: String(r.short_name),
      description: String(r.description || ""),
      officialUrl: String(r.official_url),
      accentColor: String(r.accent_color || "#1769ff"),
      iconName: String(r.icon_name || "Landmark"),
      sortOrder: Number(r.sort_order || 0),
      postCount: Number(r.post_count || 0),
    }));
  }

  async getBoardBySlug(slug: string): Promise<Board | null> {
    const boards = await this.listBoards();
    return boards.find((b) => b.slug === slug) || null;
  }

  async listPosts(filters?: PostFilters): Promise<Post[]> {
    await this.ensureSeeded();
    const db = getDb();
    const { sql, params } = buildFilterWhere(filters);
    const limit = filters?.limit ?? 50;
    const offset = filters?.offset ?? 0;

    const rows = db
      .prepare(`
        SELECT p.*, b.slug as board_slug, b.name as board_name, b.short_name as board_short_name
        FROM posts p
        JOIN boards b ON b.id = p.board_id
        ${sql}
        ORDER BY p.is_featured DESC, COALESCE(p.published_at, p.created_at) DESC
        LIMIT ? OFFSET ?
      `)
      .all(...params, limit, offset) as Array<Record<string, unknown>>;

    return rows.map((r) => mapPostRow(db, r));
  }

  async countPosts(filters?: PostFilters): Promise<number> {
    await this.ensureSeeded();
    const db = getDb();
    const { sql, params } = buildFilterWhere(filters);
    const row = db
      .prepare(`SELECT COUNT(*) as cnt FROM posts p JOIN boards b ON b.id = p.board_id ${sql}`)
      .get(...params) as { cnt: number };
    return Number(row?.cnt || 0);
  }

  async getPostBySlug(slug: string): Promise<Post | null> {
    await this.ensureSeeded();
    const db = getDb();
    const row = db
      .prepare(`
        SELECT p.*, b.slug as board_slug, b.name as board_name, b.short_name as board_short_name
        FROM posts p
        JOIN boards b ON b.id = p.board_id
        WHERE p.slug = ?
      `)
      .get(slug) as Record<string, unknown> | undefined;
    return row ? mapPostRow(db, row) : null;
  }

  async getPostById(id: string): Promise<Post | null> {
    await this.ensureSeeded();
    const db = getDb();
    const row = db
      .prepare(`
        SELECT p.*, b.slug as board_slug, b.name as board_name, b.short_name as board_short_name
        FROM posts p
        JOIN boards b ON b.id = p.board_id
        WHERE p.id = ?
      `)
      .get(id) as Record<string, unknown> | undefined;
    return row ? mapPostRow(db, row) : null;
  }

  async findPostBySourceHash(sourceHash: string): Promise<Post | null> {
    await this.ensureSeeded();
    const db = getDb();
    const row = db
      .prepare(`
        SELECT p.*, b.slug as board_slug, b.name as board_name, b.short_name as board_short_name
        FROM posts p
        JOIN boards b ON b.id = p.board_id
        WHERE p.source_hash = ?
      `)
      .get(sourceHash) as Record<string, unknown> | undefined;
    return row ? mapPostRow(db, row) : null;
  }

  async createPost(input: PostInput): Promise<Post> {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug(db, slugify(input.slug || input.title));
    const publishedAt = input.status === "published" ? now : null;

    db.prepare(`
      INSERT INTO posts (
        id, slug, title, subtitle, excerpt, content_html, board_id, type, category,
        status, exam_status, is_featured, advt_number, vacancies, qualification,
        age_limit, application_fee, salary, last_date, exam_date, official_url,
        apply_url, cover_image, gallery_images, key_dates, tables_json,
        syllabus_sections, faqs, tags, author_name, seo_title, seo_description,
        seo_keywords, source_url, source_hash, telegram_message_id, view_count,
        published_at, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, 0,
        ?, ?, ?
      )
    `).run(
      id,
      slug,
      input.title,
      input.subtitle || "",
      input.excerpt,
      input.contentHtml,
      input.boardId,
      input.type,
      input.category || "General",
      input.status,
      input.examStatus || "active",
      input.isFeatured ? 1 : 0,
      input.advtNumber || null,
      input.vacancies || null,
      input.qualification || null,
      input.ageLimit || null,
      input.applicationFee || null,
      input.salary || null,
      input.lastDate || null,
      input.examDate || null,
      input.officialUrl || null,
      input.applyUrl || null,
      input.coverImage || null,
      JSON.stringify(input.galleryImages || []),
      JSON.stringify(input.keyDates || []),
      JSON.stringify(input.tables || []),
      JSON.stringify(input.syllabusSections || []),
      JSON.stringify(input.faqs || []),
      JSON.stringify(input.tags || []),
      input.authorName || "JKExamHub Editorial Desk",
      input.seoTitle || null,
      input.seoDescription || null,
      input.seoKeywords || null,
      input.sourceUrl || null,
      input.sourceHash || null,
      input.telegramMessageId || null,
      publishedAt,
      now,
      now
    );

    if (input.attachments && input.attachments.length > 0) {
      for (const att of input.attachments) {
        await this.addAttachment(id, att);
      }
    }

    const created = await this.getPostById(id);
    if (!created) throw new Error("Failed to read created post");
    return created;
  }

  async updatePost(id: string, input: Partial<PostInput>): Promise<Post | null> {
    const existing = await this.getPostById(id);
    if (!existing) return null;
    const db = getDb();
    const now = new Date().toISOString();

    const nextSlug =
      input.slug && input.slug !== existing.slug
        ? ensureUniqueSlug(db, slugify(input.slug), id)
        : existing.slug;

    const nextStatus = input.status ?? existing.status;
    const nextPublishedAt =
      nextStatus === "published" && !existing.publishedAt ? now : existing.publishedAt;

    db.prepare(`
      UPDATE posts SET
        slug = ?, title = ?, subtitle = ?, excerpt = ?, content_html = ?,
        board_id = ?, type = ?, category = ?, status = ?, exam_status = ?,
        is_featured = ?, advt_number = ?, vacancies = ?, qualification = ?,
        age_limit = ?, application_fee = ?, salary = ?, last_date = ?,
        exam_date = ?, official_url = ?, apply_url = ?, cover_image = ?,
        gallery_images = ?, key_dates = ?, tables_json = ?, syllabus_sections = ?,
        faqs = ?, tags = ?, author_name = ?, seo_title = ?, seo_description = ?,
        seo_keywords = ?, source_url = ?, telegram_message_id = ?,
        published_at = ?, updated_at = ?
      WHERE id = ?
    `).run(
      nextSlug,
      input.title ?? existing.title,
      input.subtitle ?? existing.subtitle,
      input.excerpt ?? existing.excerpt,
      input.contentHtml ?? existing.contentHtml,
      input.boardId ?? existing.boardId,
      input.type ?? existing.type,
      input.category ?? existing.category,
      nextStatus,
      input.examStatus ?? existing.examStatus,
      (input.isFeatured ?? existing.isFeatured) ? 1 : 0,
      input.advtNumber !== undefined ? input.advtNumber : existing.advtNumber,
      input.vacancies !== undefined ? input.vacancies : existing.vacancies,
      input.qualification !== undefined ? input.qualification : existing.qualification,
      input.ageLimit !== undefined ? input.ageLimit : existing.ageLimit,
      input.applicationFee !== undefined ? input.applicationFee : existing.applicationFee,
      input.salary !== undefined ? input.salary : existing.salary,
      input.lastDate !== undefined ? input.lastDate : existing.lastDate,
      input.examDate !== undefined ? input.examDate : existing.examDate,
      input.officialUrl !== undefined ? input.officialUrl : existing.officialUrl,
      input.applyUrl !== undefined ? input.applyUrl : existing.applyUrl,
      input.coverImage !== undefined ? input.coverImage : existing.coverImage,
      JSON.stringify(input.galleryImages ?? existing.galleryImages),
      JSON.stringify(input.keyDates ?? existing.keyDates),
      JSON.stringify(input.tables ?? existing.tables),
      JSON.stringify(input.syllabusSections ?? existing.syllabusSections),
      JSON.stringify(input.faqs ?? existing.faqs),
      JSON.stringify(input.tags ?? existing.tags),
      input.authorName ?? existing.authorName,
      input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
      input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
      input.seoKeywords !== undefined ? input.seoKeywords : existing.seoKeywords,
      input.sourceUrl !== undefined ? input.sourceUrl : existing.sourceUrl,
      input.telegramMessageId !== undefined ? input.telegramMessageId : existing.telegramMessageId,
      nextPublishedAt,
      now,
      id
    );

    if (input.attachments) {
      db.prepare("DELETE FROM attachments WHERE post_id = ?").run(id);
      for (const att of input.attachments) {
        await this.addAttachment(id, att);
      }
    }

    return this.getPostById(id);
  }

  async deletePost(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM posts WHERE id = ?").run(id);
    return res.changes > 0;
  }

  async addAttachment(
    postId: string,
    attachment: {
      title: string;
      fileName: string;
      fileUrl: string;
      mimeType: string;
      fileSize: number;
      kind: PostAttachment["kind"];
    }
  ): Promise<PostAttachment> {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO attachments (id, post_id, title, file_name, file_url, mime_type, file_size, kind, download_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    `).run(
      id,
      postId,
      attachment.title,
      attachment.fileName,
      attachment.fileUrl,
      attachment.mimeType || "application/pdf",
      attachment.fileSize || 0,
      attachment.kind || "official_pdf",
      now
    );

    const row = db.prepare("SELECT * FROM attachments WHERE id = ?").get(id) as Record<
      string,
      unknown
    >;
    return mapAttachmentRow(row);
  }

  async deleteAttachment(attachmentId: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM attachments WHERE id = ?").run(attachmentId);
    return res.changes > 0;
  }

  async incrementAttachmentDownload(attachmentId: string): Promise<PostAttachment | null> {
    const db = getDb();
    db.prepare("UPDATE attachments SET download_count = download_count + 1 WHERE id = ?").run(
      attachmentId
    );
    const row = db.prepare("SELECT * FROM attachments WHERE id = ?").get(attachmentId) as
      | Record<string, unknown>
      | undefined;
    return row ? mapAttachmentRow(row) : null;
  }

  async incrementPostView(postId: string): Promise<void> {
    const db = getDb();
    db.prepare("UPDATE posts SET view_count = view_count + 1 WHERE id = ?").run(postId);
  }

  async listMediaAssets(): Promise<MediaAsset[]> {
    await this.ensureSeeded();
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 100")
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      fileName: String(r.file_name),
      originalName: String(r.original_name),
      fileUrl: String(r.file_url),
      mimeType: String(r.mime_type),
      fileSize: Number(r.file_size || 0),
      assetKind: r.asset_kind as MediaAsset["assetKind"],
      createdAt: String(r.created_at),
    }));
  }

  async recordMediaAsset(asset: Omit<MediaAsset, "id" | "createdAt">): Promise<MediaAsset> {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO media_assets (id, file_name, original_name, file_url, mime_type, file_size, asset_kind, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      asset.fileName,
      asset.originalName,
      asset.fileUrl,
      asset.mimeType,
      asset.fileSize,
      asset.assetKind,
      now
    );
    return { id, ...asset, createdAt: now };
  }

  async deleteMediaAsset(id: string): Promise<boolean> {
    const db = getDb();
    const res = db.prepare("DELETE FROM media_assets WHERE id = ?").run(id);
    return res.changes > 0;
  }

  async listMockTests(includeUnpublished = false): Promise<MockTest[]> {
    await this.ensureSeeded();
    const db = getDb();
    const where = includeUnpublished ? "" : "WHERE t.is_published = 1";
    const rows = db
      .prepare(`
        SELECT t.*, b.slug as board_slug, b.short_name as board_short_name, COUNT(q.id) as question_count
        FROM mock_tests t
        JOIN boards b ON b.id = t.board_id
        LEFT JOIN mock_questions q ON q.test_id = t.id
        ${where}
        GROUP BY t.id
        ORDER BY t.created_at DESC
      `)
      .all() as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      title: String(r.title),
      description: String(r.description || ""),
      boardId: String(r.board_id),
      boardSlug: String(r.board_slug),
      boardShortName: String(r.board_short_name),
      durationMinutes: Number(r.duration_minutes),
      totalMarks: Number(r.total_marks),
      negativeMarking: Number(r.negative_marking),
      difficulty: r.difficulty as MockTest["difficulty"],
      isPublished: Boolean(r.is_published),
      attemptsCount: Number(r.attempts_count || 0),
      questionCount: Number(r.question_count || 0),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
  }

  async getMockTestBySlug(slug: string): Promise<MockTest | null> {
    await this.ensureSeeded();
    const db = getDb();
    const row = db
      .prepare(`
        SELECT t.*, b.slug as board_slug, b.short_name as board_short_name
        FROM mock_tests t
        JOIN boards b ON b.id = t.board_id
        WHERE t.slug = ?
      `)
      .get(slug) as Record<string, unknown> | undefined;
    if (!row) return null;

    const qRows = db
      .prepare("SELECT * FROM mock_questions WHERE test_id = ? ORDER BY sort_order ASC")
      .all(String(row.id)) as Array<Record<string, unknown>>;

    const questions: MockQuestion[] = qRows.map((q) => ({
      id: String(q.id),
      testId: String(q.test_id),
      question: String(q.question),
      options: parseJson<string[]>(q.options as string, []),
      correctIndex: Number(q.correct_index),
      explanation: String(q.explanation || ""),
      subject: String(q.subject || "General"),
      sortOrder: Number(q.sort_order || 0),
    }));

    return {
      id: String(row.id),
      slug: String(row.slug),
      title: String(row.title),
      description: String(row.description || ""),
      boardId: String(row.board_id),
      boardSlug: String(row.board_slug),
      boardShortName: String(row.board_short_name),
      durationMinutes: Number(row.duration_minutes),
      totalMarks: Number(row.total_marks),
      negativeMarking: Number(row.negative_marking),
      difficulty: row.difficulty as MockTest["difficulty"],
      isPublished: Boolean(row.is_published),
      attemptsCount: Number(row.attempts_count || 0),
      questionCount: questions.length,
      questions,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  async createMockTest(input: {
    title: string;
    description: string;
    boardId: string;
    durationMinutes: number;
    totalMarks: number;
    negativeMarking: number;
    difficulty: MockTest["difficulty"];
    isPublished?: boolean;
    questions: Array<{
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      subject: string;
    }>;
  }): Promise<MockTest> {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const baseSlug = slugify(input.title);
    let slug = baseSlug;
    let idx = 2;
    while (db.prepare("SELECT id FROM mock_tests WHERE slug = ?").get(slug)) {
      slug = `${baseSlug}-${idx++}`;
    }

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO mock_tests (id, slug, title, description, board_id, duration_minutes, total_marks, negative_marking, difficulty, is_published, attempts_count, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `).run(
        id,
        slug,
        input.title,
        input.description,
        input.boardId,
        input.durationMinutes,
        input.totalMarks,
        input.negativeMarking,
        input.difficulty,
        input.isPublished === false ? 0 : 1,
        now,
        now
      );

      const insQ = db.prepare(`
        INSERT INTO mock_questions (id, test_id, question, options, correct_index, explanation, subject, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      input.questions.forEach((q, qIdx) => {
        insQ.run(
          crypto.randomUUID(),
          id,
          q.question,
          JSON.stringify(q.options),
          q.correctIndex,
          q.explanation,
          q.subject || "General",
          qIdx + 1
        );
      });
    });
    tx();

    const created = await this.getMockTestBySlug(slug);
    if (!created) throw new Error("Failed to create mock test");
    return created;
  }

  async incrementMockAttempt(testId: string): Promise<void> {
    const db = getDb();
    db.prepare("UPDATE mock_tests SET attempts_count = attempts_count + 1 WHERE id = ?").run(
      testId
    );
  }

  async listAutomationSources(): Promise<AutomationSource[]> {
    await this.ensureSeeded();
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT s.*, b.short_name as board_short_name
        FROM automation_sources s
        JOIN boards b ON b.id = s.board_id
        ORDER BY s.name ASC
      `)
      .all() as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      id: String(r.id),
      key: String(r.key),
      name: String(r.name),
      boardId: String(r.board_id),
      boardShortName: String(r.board_short_name),
      url: String(r.url),
      scraperType: String(r.scraper_type),
      defaultPostType: r.default_post_type as AutomationSource["defaultPostType"],
      enabled: Boolean(r.enabled),
      lastCheckedAt: r.last_checked_at ? String(r.last_checked_at) : null,
      lastStatus: r.last_status as AutomationSource["lastStatus"],
      lastError: r.last_error ? String(r.last_error) : null,
      itemsFoundCount: Number(r.items_found_count || 0),
    }));
  }

  async toggleAutomationSource(id: string, enabled: boolean): Promise<AutomationSource | null> {
    const db = getDb();
    db.prepare("UPDATE automation_sources SET enabled = ? WHERE id = ?").run(enabled ? 1 : 0, id);
    const list = await this.listAutomationSources();
    return list.find((s) => s.id === id) || null;
  }

  async updateAutomationSourceStatus(
    id: string,
    status: "ok" | "error",
    itemsFound: number,
    errorMsg?: string | null
  ): Promise<void> {
    const db = getDb();
    db.prepare(`
      UPDATE automation_sources
      SET last_checked_at = ?, last_status = ?, last_error = ?, items_found_count = items_found_count + ?
      WHERE id = ?
    `).run(new Date().toISOString(), status, errorMsg || null, itemsFound, id);
  }

  async listAutomationRuns(limit = 20): Promise<AutomationRunLog[]> {
    await this.ensureSeeded();
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM automation_runs ORDER BY started_at DESC LIMIT ?")
      .all(limit) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      executionId: String(r.execution_id),
      triggerType: r.trigger_type as AutomationRunLog["triggerType"],
      status: r.status as AutomationRunLog["status"],
      sourcesChecked: Number(r.sources_checked || 0),
      newItemsFound: Number(r.new_items_found || 0),
      draftsCreated: Number(r.drafts_created || 0),
      telegramSent: Number(r.telegram_sent || 0),
      summary: String(r.summary || ""),
      startedAt: String(r.started_at),
      finishedAt: r.finished_at ? String(r.finished_at) : null,
    }));
  }

  async getAutomationRunByExecutionId(executionId: string): Promise<AutomationRunLog | null> {
    await this.ensureSeeded();
    const db = getDb();
    const r = db
      .prepare("SELECT * FROM automation_runs WHERE execution_id = ?")
      .get(executionId) as Record<string, unknown> | undefined;
    if (!r) return null;
    return {
      id: String(r.id),
      executionId: String(r.execution_id),
      triggerType: r.trigger_type as AutomationRunLog["triggerType"],
      status: r.status as AutomationRunLog["status"],
      sourcesChecked: Number(r.sources_checked || 0),
      newItemsFound: Number(r.new_items_found || 0),
      draftsCreated: Number(r.drafts_created || 0),
      telegramSent: Number(r.telegram_sent || 0),
      summary: String(r.summary || ""),
      startedAt: String(r.started_at),
      finishedAt: r.finished_at ? String(r.finished_at) : null,
    };
  }

  async createAutomationRun(input: {
    executionId: string;
    triggerType: AutomationRunLog["triggerType"];
  }): Promise<AutomationRunLog> {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO automation_runs (id, execution_id, trigger_type, status, sources_checked, new_items_found, drafts_created, telegram_sent, summary, started_at)
      VALUES (?, ?, ?, 'running', 0, 0, 0, 0, '', ?)
    `).run(id, input.executionId, input.triggerType, now);
    const created = await this.getAutomationRunByExecutionId(input.executionId);
    if (!created) throw new Error("Failed to create automation run");
    return created;
  }

  async finishAutomationRun(
    id: string,
    update: {
      status: "completed" | "failed";
      sourcesChecked: number;
      newItemsFound: number;
      draftsCreated: number;
      telegramSent: number;
      summary: string;
    }
  ): Promise<AutomationRunLog | null> {
    const db = getDb();
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE automation_runs
      SET status = ?, sources_checked = ?, new_items_found = ?, drafts_created = ?, telegram_sent = ?, summary = ?, finished_at = ?
      WHERE id = ?
    `).run(
      update.status,
      update.sourcesChecked,
      update.newItemsFound,
      update.draftsCreated,
      update.telegramSent,
      update.summary,
      now,
      id
    );
    const r = db.prepare("SELECT * FROM automation_runs WHERE id = ?").get(id) as
      | Record<string, unknown>
      | undefined;
    if (!r) return null;
    return {
      id: String(r.id),
      executionId: String(r.execution_id),
      triggerType: r.trigger_type as AutomationRunLog["triggerType"],
      status: r.status as AutomationRunLog["status"],
      sourcesChecked: Number(r.sources_checked || 0),
      newItemsFound: Number(r.new_items_found || 0),
      draftsCreated: Number(r.drafts_created || 0),
      telegramSent: Number(r.telegram_sent || 0),
      summary: String(r.summary || ""),
      startedAt: String(r.started_at),
      finishedAt: r.finished_at ? String(r.finished_at) : null,
    };
  }

  async getSetting(key: string): Promise<string | null> {
    const db = getDb();
    const row = db
      .prepare("SELECT value FROM app_settings WHERE key = ?")
      .get(key) as { value?: string } | undefined;
    return row?.value ?? null;
  }

  async setSetting(key: string, value: string): Promise<void> {
    const db = getDb();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO app_settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(key, value, now);
  }

  async getAdminStats(): Promise<AdminStats> {
    await this.ensureSeeded();
    const db = getDb();
    const stats = db
      .prepare(`
        SELECT
          SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as total_published,
          SUM(CASE WHEN status = 'pending_approval' THEN 1 ELSE 0 END) as pending_approval,
          SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as total_drafts,
          COALESCE(SUM(view_count), 0) as total_views
        FROM posts
      `)
      .get() as Record<string, unknown>;

    const att = db
      .prepare("SELECT COUNT(*) as cnt, COALESCE(SUM(download_count), 0) as dl FROM attachments")
      .get() as Record<string, unknown>;

    const src = db
      .prepare("SELECT COUNT(*) as cnt FROM automation_sources WHERE enabled = 1")
      .get() as Record<string, unknown>;

    const mocks = db.prepare("SELECT COUNT(*) as cnt FROM mock_tests").get() as Record<
      string,
      unknown
    >;

    return {
      totalPublished: Number(stats.total_published || 0),
      pendingApproval: Number(stats.pending_approval || 0),
      totalDrafts: Number(stats.total_drafts || 0),
      totalAttachments: Number(att.cnt || 0),
      totalDownloads: Number(att.dl || 0),
      totalViews: Number(stats.total_views || 0),
      activeSources: Number(src.cnt || 0),
      mockTestCount: Number(mocks.cnt || 0),
    };
  }
}
