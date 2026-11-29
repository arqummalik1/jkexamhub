export type BoardSlug =
  | "jkssb"
  | "jkbopee"
  | "jkpsc"
  | "jk-high-court"
  | "jk-universities"
  | "jk-bank-others";

export type PostType =
  | "notification"
  | "syllabus"
  | "study_material"
  | "pyq"
  | "result"
  | "answer_key"
  | "admit_card"
  | "guide";

export type PostStatus = "draft" | "pending_approval" | "published" | "rejected" | "archived";

export type ExamLiveStatus = "active" | "extended" | "closing_soon" | "closed" | "upcoming";

export interface Board {
  id: string;
  slug: BoardSlug | string;
  name: string;
  shortName: string;
  description: string;
  officialUrl: string;
  accentColor: string;
  iconName: string;
  sortOrder: number;
  postCount?: number;
}

export interface KeyDateRow {
  label: string;
  date: string;
  note?: string;
}

export interface TableSection {
  title: string;
  columns: string[];
  rows: string[][];
}

export interface SyllabusSubject {
  name: string;
  marks: number;
  questions?: number;
  topics: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface GalleryImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface PostAttachment {
  id: string;
  postId: string;
  title: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  kind: "official_pdf" | "syllabus_pdf" | "study_notes" | "pyq_paper" | "admit_card" | "other";
  downloadCount: number;
  createdAt: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  contentHtml: string;
  boardId: string;
  boardSlug?: string;
  boardName?: string;
  boardShortName?: string;
  type: PostType;
  category: string;
  status: PostStatus;
  examStatus: ExamLiveStatus;
  isFeatured: boolean;
  advtNumber: string | null;
  vacancies: string | null;
  qualification: string | null;
  ageLimit: string | null;
  applicationFee: string | null;
  salary: string | null;
  lastDate: string | null;
  examDate: string | null;
  officialUrl: string | null;
  applyUrl: string | null;
  coverImage: string | null;
  galleryImages: GalleryImage[];
  keyDates: KeyDateRow[];
  tables: TableSection[];
  syllabusSections: SyllabusSubject[];
  faqs: FaqItem[];
  tags: string[];
  authorName: string;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
  sourceUrl: string | null;
  sourceHash: string | null;
  telegramMessageId: string | null;
  viewCount: number;
  attachments: PostAttachment[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MockQuestion {
  id: string;
  testId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subject: string;
  sortOrder: number;
}

export interface MockTest {
  id: string;
  slug: string;
  title: string;
  description: string;
  boardId: string;
  boardSlug?: string;
  boardShortName?: string;
  durationMinutes: number;
  totalMarks: number;
  negativeMarking: number;
  difficulty: "Easy" | "Moderate" | "Exam-Level";
  isPublished: boolean;
  attemptsCount: number;
  questions?: MockQuestion[];
  questionCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AutomationSource {
  id: string;
  key: string;
  name: string;
  boardId: string;
  boardShortName?: string;
  url: string;
  scraperType: string;
  defaultPostType: PostType;
  enabled: boolean;
  lastCheckedAt: string | null;
  lastStatus: "idle" | "ok" | "error";
  lastError: string | null;
  itemsFoundCount: number;
}

export interface AutomationRunLog {
  id: string;
  executionId: string;
  triggerType: "cron" | "manual" | "antigravity" | "url_ingest";
  status: "running" | "completed" | "failed";
  sourcesChecked: number;
  newItemsFound: number;
  draftsCreated: number;
  telegramSent: number;
  summary: string;
  startedAt: string;
  finishedAt: string | null;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  originalName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  assetKind: "image" | "document";
  createdAt: string;
}

export interface PostFilters {
  boardSlug?: string;
  type?: PostType | string;
  status?: PostStatus | string;
  category?: string;
  search?: string;
  featuredOnly?: boolean;
  limit?: number;
  offset?: number;
}

export interface PostInput {
  slug?: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  contentHtml: string;
  boardId: string;
  type: PostType;
  category: string;
  status: PostStatus;
  examStatus?: ExamLiveStatus;
  isFeatured?: boolean;
  advtNumber?: string | null;
  vacancies?: string | null;
  qualification?: string | null;
  ageLimit?: string | null;
  applicationFee?: string | null;
  salary?: string | null;
  lastDate?: string | null;
  examDate?: string | null;
  officialUrl?: string | null;
  applyUrl?: string | null;
  coverImage?: string | null;
  galleryImages?: GalleryImage[];
  keyDates?: KeyDateRow[];
  tables?: TableSection[];
  syllabusSections?: SyllabusSubject[];
  faqs?: FaqItem[];
  tags?: string[];
  authorName?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  sourceUrl?: string | null;
  sourceHash?: string | null;
  telegramMessageId?: string | null;
  attachments?: Array<{
    title: string;
    fileName: string;
    fileUrl: string;
    mimeType: string;
    fileSize: number;
    kind: PostAttachment["kind"];
  }>;
}
