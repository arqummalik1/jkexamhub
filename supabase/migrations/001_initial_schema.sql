-- ============================================================================
-- JKExamHub — Supabase PostgreSQL Schema, Indexes, RLS Policies & Storage
-- Follows Supabase Postgres Best Practices + RLS Security Checklist
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Exam Boards
CREATE TABLE IF NOT EXISTS public.boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  official_url TEXT NOT NULL,
  accent_color TEXT NOT NULL DEFAULT '#1769ff',
  icon_name TEXT NOT NULL DEFAULT 'Landmark',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Posts (Notifications, Syllabuses, Study Materials, PYQs, Results, Answer Keys, Admit Cards, Guides)
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL DEFAULT '',
  board_id UUID NOT NULL REFERENCES public.boards(id) ON DELETE RESTRICT,
  type TEXT NOT NULL CHECK (type IN ('notification', 'syllabus', 'study_material', 'pyq', 'result', 'answer_key', 'admit_card', 'guide')),
  category TEXT NOT NULL DEFAULT 'General',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'published', 'rejected', 'archived')),
  exam_status TEXT NOT NULL DEFAULT 'active' CHECK (exam_status IN ('active', 'extended', 'closing_soon', 'closed', 'upcoming')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  advt_number TEXT,
  vacancies TEXT,
  qualification TEXT,
  age_limit TEXT,
  application_fee TEXT,
  salary TEXT,
  last_date TIMESTAMPTZ,
  exam_date TIMESTAMPTZ,
  official_url TEXT,
  apply_url TEXT,
  cover_image TEXT,
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_dates JSONB NOT NULL DEFAULT '[]'::jsonb,
  tables JSONB NOT NULL DEFAULT '[]'::jsonb,
  syllabus_sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  author_name TEXT NOT NULL DEFAULT 'JKExamHub Editorial Desk',
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  source_url TEXT,
  source_hash TEXT UNIQUE,
  telegram_message_id TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_published_feed ON public.posts (status, published_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_board_type ON public.posts (board_id, type, status);
CREATE INDEX IF NOT EXISTS idx_posts_last_date ON public.posts (last_date) WHERE last_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_source_hash ON public.posts (source_hash) WHERE source_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_search ON public.posts USING GIN (
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(excerpt, '') || ' ' || coalesce(category, '') || ' ' || coalesce(advt_number, ''))
);

-- 3. Post Attachments (Downloadable PDFs, Study Notes, PYQs, Admit Cards)
CREATE TABLE IF NOT EXISTS public.attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/pdf',
  file_size BIGINT NOT NULL DEFAULT 0,
  kind TEXT NOT NULL DEFAULT 'official_pdf' CHECK (kind IN ('official_pdf', 'syllabus_pdf', 'study_notes', 'pyq_paper', 'admit_card', 'other')),
  download_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attachments_post_id ON public.attachments (post_id);

-- 4. Media Library Assets
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  asset_kind TEXT NOT NULL CHECK (asset_kind IN ('image', 'document')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Interactive Mock Tests & Questions
CREATE TABLE IF NOT EXISTS public.mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  board_id UUID NOT NULL REFERENCES public.boards(id) ON DELETE RESTRICT,
  duration_minutes INTEGER NOT NULL DEFAULT 20,
  total_marks NUMERIC(6,2) NOT NULL DEFAULT 20,
  negative_marking NUMERIC(4,2) NOT NULL DEFAULT 0.25,
  difficulty TEXT NOT NULL DEFAULT 'Exam-Level' CHECK (difficulty IN ('Easy', 'Moderate', 'Exam-Level')),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  attempts_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mock_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.mock_tests(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT 'General',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_mock_questions_test_id ON public.mock_questions (test_id, sort_order);

-- 6. Automation Sources & Idempotent Run Logs
CREATE TABLE IF NOT EXISTS public.automation_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  board_id UUID NOT NULL REFERENCES public.boards(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  scraper_type TEXT NOT NULL,
  default_post_type TEXT NOT NULL DEFAULT 'notification',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_checked_at TIMESTAMPTZ,
  last_status TEXT NOT NULL DEFAULT 'idle',
  last_error TEXT,
  items_found_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.automation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id TEXT NOT NULL UNIQUE,
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('cron', 'manual', 'antigravity', 'url_ingest')),
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  sources_checked INTEGER NOT NULL DEFAULT 0,
  new_items_found INTEGER NOT NULL DEFAULT 0,
  drafts_created INTEGER NOT NULL DEFAULT 0,
  telegram_sent INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- 7. Updated-at triggers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_posts_updated_at ON public.posts;
CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_mock_tests_updated_at ON public.mock_tests;
CREATE TRIGGER trg_mock_tests_updated_at
  BEFORE UPDATE ON public.mock_tests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Row Level Security (RLS)
ALTER TABLE public.boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_runs ENABLE ROW LEVEL SECURITY;

-- Public read policies (anon & authenticated can read published records only)
CREATE POLICY boards_public_read ON public.boards
  FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY posts_public_read ON public.posts
  FOR SELECT TO anon, authenticated
  USING (status = 'published');

CREATE POLICY attachments_public_read ON public.attachments
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = attachments.post_id AND p.status = 'published'
    )
  );

CREATE POLICY mock_tests_public_read ON public.mock_tests
  FOR SELECT TO anon, authenticated
  USING (is_published = TRUE);

CREATE POLICY mock_questions_public_read ON public.mock_questions
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.mock_tests t
      WHERE t.id = mock_questions.test_id AND t.is_published = TRUE
    )
  );

-- Note: Admin & automation writes run on the server using SUPABASE_SERVICE_ROLE_KEY
-- (which bypasses RLS safely on server-side routes protected by admin session/cron checks).
-- If you sign in with Supabase Auth and set app_metadata.role = 'admin', add:
CREATE POLICY posts_admin_all ON public.posts
  FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY attachments_admin_all ON public.attachments
  FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 9. Storage Bucket for Media & Downloadable PDFs (run in Supabase SQL Editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('jkexamhub-media', 'jkexamhub-media', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY jkexamhub_media_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'jkexamhub-media');

CREATE POLICY jkexamhub_media_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'jkexamhub-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY jkexamhub_media_admin_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'jkexamhub-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    bucket_id = 'jkexamhub-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY jkexamhub_media_admin_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'jkexamhub-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
