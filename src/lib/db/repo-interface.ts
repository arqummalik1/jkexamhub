import type {
  AutomationRunLog,
  AutomationSource,
  Board,
  MediaAsset,
  MockTest,
  Post,
  PostAttachment,
  PostFilters,
  PostInput,
} from "../types";

export interface AdminStats {
  totalPublished: number;
  pendingApproval: number;
  totalDrafts: number;
  totalAttachments: number;
  totalDownloads: number;
  totalViews: number;
  activeSources: number;
  mockTestCount: number;
}

export interface DbRepository {
  ensureSeeded(): Promise<void>;
  listBoards(): Promise<Board[]>;
  getBoardBySlug(slug: string): Promise<Board | null>;
  listPosts(filters?: PostFilters): Promise<Post[]>;
  countPosts(filters?: PostFilters): Promise<number>;
  getPostBySlug(slug: string): Promise<Post | null>;
  getPostById(id: string): Promise<Post | null>;
  findPostBySourceHash(sourceHash: string): Promise<Post | null>;
  createPost(input: PostInput): Promise<Post>;
  updatePost(id: string, input: Partial<PostInput>): Promise<Post | null>;
  deletePost(id: string): Promise<boolean>;
  addAttachment(
    postId: string,
    attachment: {
      title: string;
      fileName: string;
      fileUrl: string;
      mimeType: string;
      fileSize: number;
      kind: PostAttachment["kind"];
    }
  ): Promise<PostAttachment>;
  deleteAttachment(attachmentId: string): Promise<boolean>;
  incrementAttachmentDownload(attachmentId: string): Promise<PostAttachment | null>;
  incrementPostView(postId: string): Promise<void>;
  listMediaAssets(): Promise<MediaAsset[]>;
  recordMediaAsset(asset: Omit<MediaAsset, "id" | "createdAt">): Promise<MediaAsset>;
  deleteMediaAsset(id: string): Promise<boolean>;
  listMockTests(includeUnpublished?: boolean): Promise<MockTest[]>;
  getMockTestBySlug(slug: string): Promise<MockTest | null>;
  createMockTest(input: {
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
  }): Promise<MockTest>;
  incrementMockAttempt(testId: string): Promise<void>;
  listAutomationSources(): Promise<AutomationSource[]>;
  toggleAutomationSource(id: string, enabled: boolean): Promise<AutomationSource | null>;
  updateAutomationSourceStatus(
    id: string,
    status: "ok" | "error",
    itemsFound: number,
    errorMsg?: string | null
  ): Promise<void>;
  listAutomationRuns(limit?: number): Promise<AutomationRunLog[]>;
  getAutomationRunByExecutionId(executionId: string): Promise<AutomationRunLog | null>;
  createAutomationRun(input: {
    executionId: string;
    triggerType: AutomationRunLog["triggerType"];
  }): Promise<AutomationRunLog>;
  finishAutomationRun(
    id: string,
    update: {
      status: "completed" | "failed";
      sourcesChecked: number;
      newItemsFound: number;
      draftsCreated: number;
      telegramSent: number;
      summary: string;
    }
  ): Promise<AutomationRunLog | null>;
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string): Promise<void>;
  getAdminStats(): Promise<AdminStats>;
}
