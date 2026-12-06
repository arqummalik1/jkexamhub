import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "../env";
import { saveUploadedBuffer } from "../storage";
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
import { buildSimplePdfBuffer } from "./seed-pdfs";

let client: SupabaseClient | null = null;
let seededChecked = false;

function getServiceClient(): SupabaseClient {
  if (client) return client;
  client = createClient(
    getEnv("NEXT_PUBLIC_SUPABASE_URL"),
    getEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  return client;
}

function mapAttachment(row: Record<string, unknown>): PostAttachment {
  return {
    id: String(row.id),
    postId: String(row.post_id),
    title: String(row.title),
    fileName: String(row.file_name),
    fileUrl: String(row.file_url),
    mimeType: String(row.mime_type || "application/pdf"),
    fileSize: Number(row.file_size || 0),
    kind: row.kind as PostAttachment["kind"],
    downloadCount: Number(row.download_count || 0),
    createdAt: String(row.created_at),
  };
}

function mapPost(row: Record<string, unknown>): Post {
  const board = (row.boards || {}) as Record<string, unknown>;
  const attachments = Array.isArray(row.attachments)
    ? (row.attachments as Array<Record<string, unknown>>).map(mapAttachment)
    : [];

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle || ""),
    excerpt: String(row.excerpt || ""),
    contentHtml: String(row.content_html || ""),
    boardId: String(row.board_id),
    boardSlug: board.slug ? String(board.slug) : undefined,
    boardName: board.name ? String(board.name) : undefined,
    boardShortName: board.short_name ? String(board.short_name) : undefined,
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
    galleryImages: (row.gallery_images as Post["galleryImages"]) || [],
    keyDates: (row.key_dates as Post["keyDates"]) || [],
    tables: (row.tables as Post["tables"]) || [],
    syllabusSections: (row.syllabus_sections as Post["syllabusSections"]) || [],
    faqs: (row.faqs as Post["faqs"]) || [],
    tags: (row.tags as Post["tags"]) || [],
    authorName: String(row.author_name || "JKExamHub Editorial Desk"),
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
    seoKeywords: row.seo_keywords ? String(row.seo_keywords) : null,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    sourceHash: row.source_hash ? String(row.source_hash) : null,
    telegramMessageId: row.telegram_message_id ? String(row.telegram_message_id) : null,
    viewCount: Number(row.view_count || 0),
    attachments,
    publishedAt: row.published_at ? String(row.published_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class SupabaseRepository implements DbRepository {
  async ensureSeeded(): Promise<void> {
    if (seededChecked) return;
    const sb = getServiceClient();
    const { count, error } = await sb.from("boards").select("id", { count: "exact", head: true });
    if (error) {
      throw new Error(`Supabase schema check failed: ${error.message}`);
    }
    if ((count ?? 0) > 0) {
      seededChecked = true;
      return;
    }

    const { data: insertedBoards, error: boardErr } = await sb
      .from("boards")
      .insert(
        SEED_BOARDS.map((b) => ({
          slug: b.slug,
          name: b.name,
          short_name: b.shortName,
          description: b.description,
          official_url: b.officialUrl,
          accent_color: b.accentColor,
          icon_name: b.iconName,
          sort_order: b.sortOrder,
        }))
      )
      .select("id, slug");

    if (boardErr || !insertedBoards) {
      throw new Error(`Failed seeding boards: ${boardErr?.message}`);
    }

    const map = new Map<string, string>(
      insertedBoards.map((b) => [String(b.slug), String(b.id)])
    );

    await sb.from("automation_sources").insert(
      SEED_AUTOMATION_SOURCES.map((s) => ({
        key: s.key,
        name: s.name,
        board_id: map.get(s.boardSlug),
        url: s.url,
        scraper_type: s.scraperType,
        default_post_type: s.defaultPostType,
        enabled: s.enabled,
      }))
    );

    for (const p of SEED_POSTS) {
      const boardId = map.get(p.boardSlug);
      if (!boardId) continue;
      const attachments: NonNullable<PostInput["attachments"]> = [];
      if (p.seedPdf) {
        const buf = buildSimplePdfBuffer(p.seedPdf.title, p.seedPdf.lines);
        const stored = await saveUploadedBuffer({
          buffer: buf,
          originalName: p.seedPdf.fileName,
          mimeType: "application/pdf",
          folder: "attachments",
        });
        attachments.push({
          title: p.seedPdf.title,
          fileName: stored.fileName,
          fileUrl: stored.fileUrl,
          mimeType: "application/pdf",
          fileSize: stored.fileSize,
          kind: p.seedPdf.kind,
        });
      }
      await this.createPost({ ...p, boardId, attachments });
    }

    for (const m of SEED_MOCK_TESTS) {
      const boardId = map.get(m.boardSlug);
      if (!boardId) continue;
      await this.createMockTest({ ...m, boardId });
    }

    seededChecked = true;
  }

  async listBoards(): Promise<Board[]> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data: boards, error } = await sb
      .from("boards")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !boards) return [];

    const { data: postRows } = await sb
      .from("posts")
      .select("board_id")
      .eq("status", "published");

    const counts = new Map<string, number>();
    for (const r of postRows || []) {
      const bid = String(r.board_id);
      counts.set(bid, (counts.get(bid) || 0) + 1);
    }

    return boards.map((b) => ({
      id: String(b.id),
      slug: String(b.slug),
      name: String(b.name),
      shortName: String(b.short_name),
      description: String(b.description || ""),
      officialUrl: String(b.official_url),
      accentColor: String(b.accent_color || "#1769ff"),
      iconName: String(b.icon_name || "Landmark"),
      sortOrder: Number(b.sort_order || 0),
      postCount: counts.get(String(b.id)) || 0,
    }));
  }

  async getBoardBySlug(slug: string): Promise<Board | null> {
    const boards = await this.listBoards();
    return boards.find((b) => b.slug === slug) || null;
  }

  async listPosts(filters?: PostFilters): Promise<Post[]> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    let query = sb
      .from("posts")
      .select("*, boards!inner(slug, name, short_name), attachments(*)")
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "all") {
      query = query.eq("status", filters.status);
    }
    if (filters?.boardSlug && filters.boardSlug !== "all") {
      query = query.eq("boards.slug", filters.boardSlug);
    }
    if (filters?.type && filters.type !== "all") {
      query = query.eq("type", filters.type);
    }
    if (filters?.category && filters.category !== "all") {
      query = query.ilike("category", filters.category);
    }
    if (filters?.featuredOnly) {
      query = query.eq("is_featured", true);
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim();
      query = query.or(
        `title.ilike.%${q}%,excerpt.ilike.%${q}%,category.ilike.%${q}%,advt_number.ilike.%${q}%`
      );
    }

    const limit = filters?.limit ?? 50;
    const offset = filters?.offset ?? 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;
    if (error || !data) return [];
    return data.map((row) => mapPost(row as Record<string, unknown>));
  }

  async countPosts(filters?: PostFilters): Promise<number> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    let query = sb.from("posts").select("id, boards!inner(slug)", { count: "exact", head: true });
    if (filters?.status && filters.status !== "all") query = query.eq("status", filters.status);
    if (filters?.boardSlug && filters.boardSlug !== "all") {
      query = query.eq("boards.slug", filters.boardSlug);
    }
    if (filters?.type && filters.type !== "all") query = query.eq("type", filters.type);
    if (filters?.featuredOnly) query = query.eq("is_featured", true);
    const { count } = await query;
    return count ?? 0;
  }

  async getPostBySlug(slug: string): Promise<Post | null> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("posts")
      .select("*, boards(slug, name, short_name), attachments(*)")
      .eq("slug", slug)
      .maybeSingle();
    return data ? mapPost(data as Record<string, unknown>) : null;
  }

  async getPostById(id: string): Promise<Post | null> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("posts")
      .select("*, boards(slug, name, short_name), attachments(*)")
      .eq("id", id)
      .maybeSingle();
    return data ? mapPost(data as Record<string, unknown>) : null;
  }

  async findPostBySourceHash(sourceHash: string): Promise<Post | null> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("posts")
      .select("*, boards(slug, name, short_name), attachments(*)")
      .eq("source_hash", sourceHash)
      .maybeSingle();
    return data ? mapPost(data as Record<string, unknown>) : null;
  }

  async createPost(input: PostInput): Promise<Post> {
    const sb = getServiceClient();
    const baseSlug = slugify(input.slug || input.title);
    let candidate = baseSlug;
    let i = 2;
    while (true) {
      const { data: clash } = await sb
        .from("posts")
        .select("id")
        .eq("slug", candidate)
        .maybeSingle();
      if (!clash) break;
      candidate = `${baseSlug}-${i++}`;
    }

    const now = new Date().toISOString();
    const { data, error } = await sb
      .from("posts")
      .insert({
        slug: candidate,
        title: input.title,
        subtitle: input.subtitle || "",
        excerpt: input.excerpt,
        content_html: input.contentHtml,
        board_id: input.boardId,
        type: input.type,
        category: input.category || "General",
        status: input.status,
        exam_status: input.examStatus || "active",
        is_featured: Boolean(input.isFeatured),
        advt_number: input.advtNumber || null,
        vacancies: input.vacancies || null,
        qualification: input.qualification || null,
        age_limit: input.ageLimit || null,
        application_fee: input.applicationFee || null,
        salary: input.salary || null,
        last_date: input.lastDate || null,
        exam_date: input.examDate || null,
        official_url: input.officialUrl || null,
        apply_url: input.applyUrl || null,
        cover_image: input.coverImage || null,
        gallery_images: input.galleryImages || [],
        key_dates: input.keyDates || [],
        tables: input.tables || [],
        syllabus_sections: input.syllabusSections || [],
        faqs: input.faqs || [],
        tags: input.tags || [],
        author_name: input.authorName || "JKExamHub Editorial Desk",
        seo_title: input.seoTitle || null,
        seo_description: input.seoDescription || null,
        seo_keywords: input.seoKeywords || null,
        source_url: input.sourceUrl || null,
        source_hash: input.sourceHash || null,
        telegram_message_id: input.telegramMessageId || null,
        published_at: input.status === "published" ? now : null,
      })
      .select("id")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to insert post");

    if (input.attachments && input.attachments.length > 0) {
      for (const att of input.attachments) {
        await this.addAttachment(String(data.id), att);
      }
    }

    const post = await this.getPostById(String(data.id));
    if (!post) throw new Error("Failed to reload inserted post");
    return post;
  }

  async updatePost(id: string, input: Partial<PostInput>): Promise<Post | null> {
    const existing = await this.getPostById(id);
    if (!existing) return null;
    const sb = getServiceClient();

    const nextStatus = input.status ?? existing.status;
    const nextPublishedAt =
      nextStatus === "published" && !existing.publishedAt
        ? new Date().toISOString()
        : existing.publishedAt;

    const patch: Record<string, unknown> = {
      title: input.title ?? existing.title,
      subtitle: input.subtitle ?? existing.subtitle,
      excerpt: input.excerpt ?? existing.excerpt,
      content_html: input.contentHtml ?? existing.contentHtml,
      board_id: input.boardId ?? existing.boardId,
      type: input.type ?? existing.type,
      category: input.category ?? existing.category,
      status: nextStatus,
      exam_status: input.examStatus ?? existing.examStatus,
      is_featured: input.isFeatured ?? existing.isFeatured,
      advt_number: input.advtNumber !== undefined ? input.advtNumber : existing.advtNumber,
      vacancies: input.vacancies !== undefined ? input.vacancies : existing.vacancies,
      qualification: input.qualification !== undefined ? input.qualification : existing.qualification,
      age_limit: input.ageLimit !== undefined ? input.ageLimit : existing.ageLimit,
      application_fee:
        input.applicationFee !== undefined ? input.applicationFee : existing.applicationFee,
      salary: input.salary !== undefined ? input.salary : existing.salary,
      last_date: input.lastDate !== undefined ? input.lastDate : existing.lastDate,
      exam_date: input.examDate !== undefined ? input.examDate : existing.examDate,
      official_url: input.officialUrl !== undefined ? input.officialUrl : existing.officialUrl,
      apply_url: input.applyUrl !== undefined ? input.applyUrl : existing.applyUrl,
      cover_image: input.coverImage !== undefined ? input.coverImage : existing.coverImage,
      gallery_images: input.galleryImages ?? existing.galleryImages,
      key_dates: input.keyDates ?? existing.keyDates,
      tables: input.tables ?? existing.tables,
      syllabus_sections: input.syllabusSections ?? existing.syllabusSections,
      faqs: input.faqs ?? existing.faqs,
      tags: input.tags ?? existing.tags,
      author_name: input.authorName ?? existing.authorName,
      seo_title: input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
      seo_description:
        input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
      seo_keywords: input.seoKeywords !== undefined ? input.seoKeywords : existing.seoKeywords,
      source_url: input.sourceUrl !== undefined ? input.sourceUrl : existing.sourceUrl,
      telegram_message_id:
        input.telegramMessageId !== undefined
          ? input.telegramMessageId
          : existing.telegramMessageId,
      published_at: nextPublishedAt,
    };
    if (input.slug && input.slug !== existing.slug) {
      patch.slug = slugify(input.slug);
    }

    await sb.from("posts").update(patch).eq("id", id);

    if (input.attachments) {
      await sb.from("attachments").delete().eq("post_id", id);
      for (const att of input.attachments) {
        await this.addAttachment(id, att);
      }
    }

    return this.getPostById(id);
  }

  async deletePost(id: string): Promise<boolean> {
    const sb = getServiceClient();
    const { error } = await sb.from("posts").delete().eq("id", id);
    return !error;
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
    const sb = getServiceClient();
    const { data, error } = await sb
      .from("attachments")
      .insert({
        post_id: postId,
        title: attachment.title,
        file_name: attachment.fileName,
        file_url: attachment.fileUrl,
        mime_type: attachment.mimeType || "application/pdf",
        file_size: attachment.fileSize || 0,
        kind: attachment.kind || "official_pdf",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to add attachment");
    return mapAttachment(data as Record<string, unknown>);
  }

  async deleteAttachment(attachmentId: string): Promise<boolean> {
    const sb = getServiceClient();
    const { error } = await sb.from("attachments").delete().eq("id", attachmentId);
    return !error;
  }

  async incrementAttachmentDownload(attachmentId: string): Promise<PostAttachment | null> {
    const sb = getServiceClient();
    const { data: current } = await sb
      .from("attachments")
      .select("*")
      .eq("id", attachmentId)
      .maybeSingle();
    if (!current) return null;
    const { data } = await sb
      .from("attachments")
      .update({ download_count: Number(current.download_count || 0) + 1 })
      .eq("id", attachmentId)
      .select("*")
      .single();
    return data ? mapAttachment(data as Record<string, unknown>) : null;
  }

  async incrementPostView(postId: string): Promise<void> {
    const sb = getServiceClient();
    const { data } = await sb.from("posts").select("view_count").eq("id", postId).maybeSingle();
    if (data) {
      await sb
        .from("posts")
        .update({ view_count: Number(data.view_count || 0) + 1 })
        .eq("id", postId);
    }
  }

  async listMediaAssets(): Promise<MediaAsset[]> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data || []).map((r) => ({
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
    const sb = getServiceClient();
    const { data, error } = await sb
      .from("media_assets")
      .insert({
        file_name: asset.fileName,
        original_name: asset.originalName,
        file_url: asset.fileUrl,
        mime_type: asset.mimeType,
        file_size: asset.fileSize,
        asset_kind: asset.assetKind,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to record media asset");
    return {
      id: String(data.id),
      fileName: String(data.file_name),
      originalName: String(data.original_name),
      fileUrl: String(data.file_url),
      mimeType: String(data.mime_type),
      fileSize: Number(data.file_size || 0),
      assetKind: data.asset_kind as MediaAsset["assetKind"],
      createdAt: String(data.created_at),
    };
  }

  async deleteMediaAsset(id: string): Promise<boolean> {
    const sb = getServiceClient();
    const { error } = await sb.from("media_assets").delete().eq("id", id);
    return !error;
  }

  async listMockTests(includeUnpublished = false): Promise<MockTest[]> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    let q = sb
      .from("mock_tests")
      .select("*, boards(slug, short_name), mock_questions(id)")
      .order("created_at", { ascending: false });
    if (!includeUnpublished) q = q.eq("is_published", true);
    const { data } = await q;
    return (data || []).map((r) => {
      const board = (r.boards || {}) as Record<string, unknown>;
      const qs = Array.isArray(r.mock_questions) ? r.mock_questions : [];
      return {
        id: String(r.id),
        slug: String(r.slug),
        title: String(r.title),
        description: String(r.description || ""),
        boardId: String(r.board_id),
        boardSlug: board.slug ? String(board.slug) : undefined,
        boardShortName: board.short_name ? String(board.short_name) : undefined,
        durationMinutes: Number(r.duration_minutes),
        totalMarks: Number(r.total_marks),
        negativeMarking: Number(r.negative_marking),
        difficulty: r.difficulty as MockTest["difficulty"],
        isPublished: Boolean(r.is_published),
        attemptsCount: Number(r.attempts_count || 0),
        questionCount: qs.length,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    });
  }

  async getMockTestBySlug(slug: string): Promise<MockTest | null> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("mock_tests")
      .select("*, boards(slug, short_name), mock_questions(*)")
      .eq("slug", slug)
      .maybeSingle();
    if (!data) return null;
    const board = (data.boards || {}) as Record<string, unknown>;
    const rawQs = Array.isArray(data.mock_questions)
      ? (data.mock_questions as Array<Record<string, unknown>>)
      : [];
    const questions: MockQuestion[] = rawQs
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
      .map((q) => ({
        id: String(q.id),
        testId: String(q.test_id),
        question: String(q.question),
        options: (q.options as string[]) || [],
        correctIndex: Number(q.correct_index),
        explanation: String(q.explanation || ""),
        subject: String(q.subject || "General"),
        sortOrder: Number(q.sort_order || 0),
      }));

    return {
      id: String(data.id),
      slug: String(data.slug),
      title: String(data.title),
      description: String(data.description || ""),
      boardId: String(data.board_id),
      boardSlug: board.slug ? String(board.slug) : undefined,
      boardShortName: board.short_name ? String(board.short_name) : undefined,
      durationMinutes: Number(data.duration_minutes),
      totalMarks: Number(data.total_marks),
      negativeMarking: Number(data.negative_marking),
      difficulty: data.difficulty as MockTest["difficulty"],
      isPublished: Boolean(data.is_published),
      attemptsCount: Number(data.attempts_count || 0),
      questionCount: questions.length,
      questions,
      createdAt: String(data.created_at),
      updatedAt: String(data.updated_at),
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
    const sb = getServiceClient();
    const slug = `${slugify(input.title)}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await sb
      .from("mock_tests")
      .insert({
        slug,
        title: input.title,
        description: input.description,
        board_id: input.boardId,
        duration_minutes: input.durationMinutes,
        total_marks: input.totalMarks,
        negative_marking: input.negativeMarking,
        difficulty: input.difficulty,
        is_published: input.isPublished !== false,
      })
      .select("id")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to create mock test");

    await sb.from("mock_questions").insert(
      input.questions.map((q, idx) => ({
        test_id: data.id,
        question: q.question,
        options: q.options,
        correct_index: q.correctIndex,
        explanation: q.explanation,
        subject: q.subject || "General",
        sort_order: idx + 1,
      }))
    );

    const created = await this.getMockTestBySlug(slug);
    if (!created) throw new Error("Failed to fetch created mock test");
    return created;
  }

  async incrementMockAttempt(testId: string): Promise<void> {
    const sb = getServiceClient();
    const { data } = await sb
      .from("mock_tests")
      .select("attempts_count")
      .eq("id", testId)
      .maybeSingle();
    if (data) {
      await sb
        .from("mock_tests")
        .update({ attempts_count: Number(data.attempts_count || 0) + 1 })
        .eq("id", testId);
    }
  }

  async listAutomationSources(): Promise<AutomationSource[]> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("automation_sources")
      .select("*, boards(short_name)")
      .order("name", { ascending: true });
    return (data || []).map((r) => {
      const board = (r.boards || {}) as Record<string, unknown>;
      return {
        id: String(r.id),
        key: String(r.key),
        name: String(r.name),
        boardId: String(r.board_id),
        boardShortName: board.short_name ? String(board.short_name) : undefined,
        url: String(r.url),
        scraperType: String(r.scraper_type),
        defaultPostType: r.default_post_type as AutomationSource["defaultPostType"],
        enabled: Boolean(r.enabled),
        lastCheckedAt: r.last_checked_at ? String(r.last_checked_at) : null,
        lastStatus: r.last_status as AutomationSource["lastStatus"],
        lastError: r.last_error ? String(r.last_error) : null,
        itemsFoundCount: Number(r.items_found_count || 0),
      };
    });
  }

  async toggleAutomationSource(id: string, enabled: boolean): Promise<AutomationSource | null> {
    const sb = getServiceClient();
    await sb.from("automation_sources").update({ enabled }).eq("id", id);
    const list = await this.listAutomationSources();
    return list.find((s) => s.id === id) || null;
  }

  async updateAutomationSourceStatus(
    id: string,
    status: "ok" | "error",
    itemsFound: number,
    errorMsg?: string | null
  ): Promise<void> {
    const sb = getServiceClient();
    const { data } = await sb
      .from("automation_sources")
      .select("items_found_count")
      .eq("id", id)
      .maybeSingle();
    await sb
      .from("automation_sources")
      .update({
        last_checked_at: new Date().toISOString(),
        last_status: status,
        last_error: errorMsg || null,
        items_found_count: Number(data?.items_found_count || 0) + itemsFound,
      })
      .eq("id", id);
  }

  async listAutomationRuns(limit = 20): Promise<AutomationRunLog[]> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const { data } = await sb
      .from("automation_runs")
      .select("*")
      .order("started_at", { ascending: false })
      .limit(limit);
    return (data || []).map((r) => ({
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
    const sb = getServiceClient();
    const { data: r } = await sb
      .from("automation_runs")
      .select("*")
      .eq("execution_id", executionId)
      .maybeSingle();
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
    const sb = getServiceClient();
    const { data, error } = await sb
      .from("automation_runs")
      .insert({
        execution_id: input.executionId,
        trigger_type: input.triggerType,
        status: "running",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to create automation run");
    return {
      id: String(data.id),
      executionId: String(data.execution_id),
      triggerType: data.trigger_type as AutomationRunLog["triggerType"],
      status: data.status as AutomationRunLog["status"],
      sourcesChecked: 0,
      newItemsFound: 0,
      draftsCreated: 0,
      telegramSent: 0,
      summary: "",
      startedAt: String(data.started_at),
      finishedAt: null,
    };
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
    const sb = getServiceClient();
    const { data: r } = await sb
      .from("automation_runs")
      .update({
        status: update.status,
        sources_checked: update.sourcesChecked,
        new_items_found: update.newItemsFound,
        drafts_created: update.draftsCreated,
        telegram_sent: update.telegramSent,
        summary: update.summary,
        finished_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();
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
    const sb = getServiceClient();
    const { data, error } = await sb
      .from("app_settings")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error || !data) return null;
    return String(data.value);
  }

  async setSetting(key: string, value: string): Promise<void> {
    const sb = getServiceClient();
    const { error } = await sb
      .from("app_settings")
      .upsert(
        { key, value, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
    if (error) {
      throw new Error(`Failed saving setting "${key}": ${error.message}`);
    }
  }

  async getAdminStats(): Promise<AdminStats> {
    await this.ensureSeeded();
    const sb = getServiceClient();
    const [{ data: posts }, { data: atts }, { count: activeSources }, { count: mockTestCount }] =
      await Promise.all([
        sb.from("posts").select("status, view_count"),
        sb.from("attachments").select("download_count"),
        sb.from("automation_sources").select("id", { count: "exact", head: true }).eq("enabled", true),
        sb.from("mock_tests").select("id", { count: "exact", head: true }),
      ]);

    const postList = posts || [];
    const attList = atts || [];
    return {
      totalPublished: postList.filter((p) => p.status === "published").length,
      pendingApproval: postList.filter((p) => p.status === "pending_approval").length,
      totalDrafts: postList.filter((p) => p.status === "draft").length,
      totalAttachments: attList.length,
      totalDownloads: attList.reduce((acc, a) => acc + Number(a.download_count || 0), 0),
      totalViews: postList.reduce((acc, p) => acc + Number(p.view_count || 0), 0),
      activeSources: activeSources ?? 0,
      mockTestCount: mockTestCount ?? 0,
    };
  }
}
