"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  Board,
  ExamLiveStatus,
  FaqItem,
  GalleryImage,
  KeyDateRow,
  Post,
  PostAttachment,
  PostStatus,
  PostType,
  SyllabusSubject,
  TableSection,
} from "@/lib/types";
import { formatBytes, POST_TYPE_META } from "@/lib/utils";

interface DraftAttachment {
  title: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  kind: PostAttachment["kind"];
}

export function PostEditorForm({
  boards,
  initialPost,
}: {
  boards: Board[];
  initialPost?: Post | null;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialPost);

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [subtitle, setSubtitle] = useState(initialPost?.subtitle || "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [boardId, setBoardId] = useState(initialPost?.boardId || boards[0]?.id || "");
  const [type, setType] = useState<PostType>(initialPost?.type || "notification");
  const [category, setCategory] = useState(initialPost?.category || "Recruitment");
  const [status, setStatus] = useState<PostStatus>(initialPost?.status || "published");
  const [examStatus, setExamStatus] = useState<ExamLiveStatus>(
    initialPost?.examStatus || "active"
  );
  const [isFeatured, setIsFeatured] = useState(initialPost?.isFeatured || false);

  const [advtNumber, setAdvtNumber] = useState(initialPost?.advtNumber || "");
  const [vacancies, setVacancies] = useState(initialPost?.vacancies || "");
  const [qualification, setQualification] = useState(initialPost?.qualification || "");
  const [ageLimit, setAgeLimit] = useState(initialPost?.ageLimit || "");
  const [applicationFee, setApplicationFee] = useState(initialPost?.applicationFee || "");
  const [salary, setSalary] = useState(initialPost?.salary || "");
  const [lastDate, setLastDate] = useState(
    initialPost?.lastDate ? initialPost.lastDate.slice(0, 10) : ""
  );
  const [officialUrl, setOfficialUrl] = useState(initialPost?.officialUrl || "");
  const [applyUrl, setApplyUrl] = useState(initialPost?.applyUrl || "");

  const [coverImage, setCoverImage] = useState(initialPost?.coverImage || "");
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(
    initialPost?.galleryImages || []
  );
  const [attachments, setAttachments] = useState<DraftAttachment[]>(
    initialPost?.attachments.map((a) => ({
      title: a.title,
      fileName: a.fileName,
      fileUrl: a.fileUrl,
      mimeType: a.mimeType,
      fileSize: a.fileSize,
      kind: a.kind,
    })) || []
  );

  const [contentHtml, setContentHtml] = useState(
    initialPost?.contentHtml ||
      "<p>Enter complete exam details, official notification summary, and eligibility notes here.</p>\n<h2>Key Highlights</h2>\n<ul>\n  <li>Verify advertisement &amp; item number before applying.</li>\n</ul>"
  );
  const [previewHtml, setPreviewHtml] = useState(false);

  const [keyDates, setKeyDates] = useState<KeyDateRow[]>(initialPost?.keyDates || []);
  const [faqs, setFaqs] = useState<FaqItem[]>(initialPost?.faqs || []);
  const [syllabusSections, setSyllabusSections] = useState<SyllabusSubject[]>(
    initialPost?.syllabusSections || []
  );
  const [tables, setTables] = useState<TableSection[]>(initialPost?.tables || []);

  const [tagsText, setTagsText] = useState((initialPost?.tags || []).join(", "));
  const [authorName, setAuthorName] = useState(
    initialPost?.authorName || "JKExamHub Editorial Desk"
  );
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialPost?.seoDescription || "");
  const [seoKeywords, setSeoKeywords] = useState(initialPost?.seoKeywords || "");

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function uploadSingleFile(file: File, folder: "images" | "attachments") {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.asset as {
      fileName: string;
      originalName: string;
      fileUrl: string;
      mimeType: string;
      fileSize: number;
    };
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError("");
    try {
      const asset = await uploadSingleFile(file, "images");
      setCoverImage(asset.fileUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    setError("");
    try {
      for (const file of files) {
        const asset = await uploadSingleFile(file, "images");
        setGalleryImages((prev) => [
          ...prev,
          { url: asset.fileUrl, alt: asset.originalName.replace(/\.[^.]+$/, ""), caption: "" },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gallery upload failed");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingFiles(true);
    setError("");
    try {
      for (const file of files) {
        const asset = await uploadSingleFile(file, "attachments");
        const defaultKind: PostAttachment["kind"] =
          type === "syllabus"
            ? "syllabus_pdf"
            : type === "study_material"
            ? "study_notes"
            : type === "pyq"
            ? "pyq_paper"
            : "official_pdf";

        setAttachments((prev) => [
          ...prev,
          {
            title: asset.originalName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            fileName: asset.fileName,
            fileUrl: asset.fileUrl,
            mimeType: asset.mimeType,
            fileSize: asset.fileSize,
            kind: defaultKind,
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Attachment upload failed");
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");

    const payload = {
      title,
      slug: slug || undefined,
      subtitle,
      excerpt: excerpt || subtitle || title,
      contentHtml,
      boardId,
      type,
      category,
      status,
      examStatus,
      isFeatured,
      advtNumber: advtNumber || null,
      vacancies: vacancies || null,
      qualification: qualification || null,
      ageLimit: ageLimit || null,
      applicationFee: applicationFee || null,
      salary: salary || null,
      lastDate: lastDate ? `${lastDate}T23:59:00+05:30` : null,
      officialUrl: officialUrl || null,
      applyUrl: applyUrl || null,
      coverImage: coverImage || null,
      galleryImages,
      keyDates,
      tables,
      syllabusSections,
      faqs,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      authorName,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      seoKeywords: seoKeywords || null,
      attachments,
    };

    try {
      const endpoint = isEditing ? `/api/admin/posts/${initialPost!.id}` : "/api/admin/posts";
      const method = isEditing ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save post");
        setSaving(false);
        return;
      }

      setSuccessMsg(isEditing ? "Post updated successfully!" : "Post created successfully!");
      setSaving(false);
      if (!isEditing && data.post?.id) {
        router.push(`/admin/posts/${data.post.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while saving post");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-xl font-extrabold">
            {isEditing ? "Edit Post / Material" : "Publish New Exam Content"}
          </h1>
          <p className="text-xs text-slate-500">
            Supports cover images, inline galleries, PDFs/attachments, syllabus checklists &amp; rich SEO.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {initialPost?.status === "published" && (
            <a
              href={`/posts/${initialPost.slug}`}
              target="_blank"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:text-slate-200"
            >
              View Live ↗
            </a>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Post"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {successMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Left Main Content Column */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-slate-500">
              1. Headline &amp; Summary
            </h2>

            <div>
              <label className="mb-1 block text-xs font-bold">Post Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., JKSSB Junior Assistant Notification 2026: 450 Posts, Syllabus & PDF"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">URL Slug (auto if blank)</label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="jkssb-junior-assistant-2026"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Category Tag</label>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Recruitment, Revenue, Medical, GK..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">Subtitle</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short subtitle shown below H1..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">Excerpt / Card Summary *</label>
              <textarea
                rows={2}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Cover Image & Gallery Uploader */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-slate-500">
                2. Images &amp; Visual Gallery
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold">Featured Cover Image</label>
                <div className="flex gap-2">
                  <input
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="/images/covers/jkssb-cover.svg or upload ->"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-950"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-blue-600 dark:bg-blue-600">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingCover ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {coverImage && (
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="mt-2 h-28 w-full rounded-xl border border-slate-200 object-cover dark:border-slate-800"
                  />
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">
                  Inline Gallery Images ({galleryImages.length})
                </label>
                <label className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 text-center text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                  <ImageIcon className="mb-1.5 h-5 w-5 text-blue-600" />
                  {uploadingGallery ? "Uploading images..." : "Click to upload post images (multiple)"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {galleryImages.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-3">
                {galleryImages.map((img, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 p-2 dark:border-slate-800"
                  >
                    <img src={img.url} alt={img.alt} className="h-20 w-full rounded-lg object-cover" />
                    <input
                      value={img.caption || ""}
                      onChange={(e) =>
                        setGalleryImages((prev) =>
                          prev.map((g, idx) => (idx === i ? { ...g, caption: e.target.value } : g))
                        )
                      }
                      placeholder="Caption..."
                      className="mt-1.5 w-full rounded border border-slate-200 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() => setGalleryImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="mt-1 text-[11px] font-bold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Downloadable Attachments & PDFs */}
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 space-y-4 dark:border-blue-900/50 dark:bg-blue-950/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  <Paperclip className="h-4 w-4" /> 3. Downloadable Materials &amp; Attachments
                </h2>
                <p className="text-xs text-slate-500">
                  Upload PDFs, Syllabus documents, Study Notes, PYQs, or ZIP bundles.
                </p>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700">
                <Upload className="h-3.5 w-3.5" />
                {uploadingFiles ? "Uploading..." : "Upload PDF / Files"}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.txt,application/pdf"
                  multiple
                  onChange={handleAttachmentUpload}
                  className="hidden"
                />
              </label>
            </div>

            {attachments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-blue-200 bg-white/70 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/60">
                No files attached yet. Upload official notice PDFs or study notes above.
              </div>
            ) : (
              <div className="space-y-2.5">
                {attachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                  >
                    <FileText className="h-5 w-5 shrink-0 text-blue-600" />
                    <div className="grid flex-1 gap-2 sm:grid-cols-2">
                      <input
                        value={att.title}
                        onChange={(e) =>
                          setAttachments((prev) =>
                            prev.map((a, i) => (i === idx ? { ...a, title: e.target.value } : a))
                          )
                        }
                        placeholder="Display title"
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                      />
                      <select
                        value={att.kind}
                        onChange={(e) =>
                          setAttachments((prev) =>
                            prev.map((a, i) =>
                              i === idx
                                ? { ...a, kind: e.target.value as PostAttachment["kind"] }
                                : a
                            )
                          )
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="official_pdf">Official Notice PDF</option>
                        <option value="syllabus_pdf">Syllabus PDF</option>
                        <option value="study_notes">Study Notes / Revision Sheet</option>
                        <option value="pyq_paper">Previous Year Paper</option>
                        <option value="admit_card">Admit Card / Instructions</option>
                        <option value="other">Other Attachment</option>
                      </select>
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {formatBytes(att.fileSize)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rich Content Editor */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-slate-500">
                4. Detailed Content (HTML)
              </h2>
              <button
                type="button"
                onClick={() => setPreviewHtml((p) => !p)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold text-blue-600 dark:border-slate-700"
              >
                {previewHtml ? "Edit Source" : "Live Preview"}
              </button>
            </div>

            {previewHtml ? (
              <div
                className="jk-prose min-h-[240px] rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />
            ) : (
              <textarea
                rows={12}
                value={contentHtml}
                onChange={(e) => setContentHtml(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3.5 font-mono text-xs leading-relaxed outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
              />
            )}
          </div>

          {/* Key Dates & FAQs Builders */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Important Dates Rows
                </h3>
                <button
                  type="button"
                  onClick={() => setKeyDates((p) => [...p, { label: "", date: "", note: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Date
                </button>
              </div>
              <div className="space-y-2">
                {keyDates.map((kd, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                    <input
                      value={kd.label}
                      onChange={(e) =>
                        setKeyDates((p) => p.map((r, idx) => (idx === i ? { ...r, label: e.target.value } : r)))
                      }
                      placeholder="Event (e.g. Last Date)"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                    <input
                      value={kd.date}
                      onChange={(e) =>
                        setKeyDates((p) => p.map((r, idx) => (idx === i ? { ...r, date: e.target.value } : r)))
                      }
                      placeholder="Date (e.g. 15 Dec 2026)"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                    <input
                      value={kd.note || ""}
                      onChange={(e) =>
                        setKeyDates((p) => p.map((r, idx) => (idx === i ? { ...r, note: e.target.value } : r)))
                      }
                      placeholder="Remark"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() => setKeyDates((p) => p.filter((_, idx) => idx !== i))}
                      className="text-rose-500 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  FAQs (Generates FAQPage JSON-LD Schema)
                </h3>
                <button
                  type="button"
                  onClick={() => setFaqs((p) => [...p, { question: "", answer: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Add FAQ
                </button>
              </div>
              <div className="space-y-2.5">
                {faqs.map((f, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-3 space-y-2 dark:border-slate-800">
                    <div className="flex gap-2">
                      <input
                        value={f.question}
                        onChange={(e) =>
                          setFaqs((p) => p.map((r, idx) => (idx === i ? { ...r, question: e.target.value } : r)))
                        }
                        placeholder="Question"
                        className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                      />
                      <button
                        type="button"
                        onClick={() => setFaqs((p) => p.filter((_, idx) => idx !== i))}
                        className="text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={f.answer}
                      onChange={(e) =>
                        setFaqs((p) => p.map((r, idx) => (idx === i ? { ...r, answer: e.target.value } : r)))
                      }
                      placeholder="Clear answer"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Interactive Syllabus Subjects ({syllabusSections.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setSyllabusSections((p) => [
                      ...p,
                      { name: "New Subject", marks: 20, topics: ["Topic 1", "Topic 2"] },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Subject
                </button>
              </div>
              <div className="space-y-3">
                {syllabusSections.map((sec, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-3 space-y-2 dark:border-slate-800">
                    <div className="flex gap-2">
                      <input
                        value={sec.name}
                        onChange={(e) =>
                          setSyllabusSections((p) =>
                            p.map((s, idx) => (idx === i ? { ...s, name: e.target.value } : s))
                          )
                        }
                        placeholder="Subject Name"
                        className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                      />
                      <input
                        type="number"
                        value={sec.marks}
                        onChange={(e) =>
                          setSyllabusSections((p) =>
                            p.map((s, idx) => (idx === i ? { ...s, marks: Number(e.target.value) } : s))
                          )
                        }
                        placeholder="Marks"
                        className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                      <button
                        type="button"
                        onClick={() => setSyllabusSections((p) => p.filter((_, idx) => idx !== i))}
                        className="text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={sec.topics.join("\n")}
                      onChange={(e) =>
                        setSyllabusSections((p) =>
                          p.map((s, idx) =>
                            idx === i
                              ? { ...s, topics: e.target.value.split("\n").map((t) => t.trim()).filter(Boolean) }
                              : s
                          )
                        )
                      }
                      placeholder="One topic per line"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                ))}
              </div>
            </div>

            {tables.length > 0 && (
              <div className="border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
                Contains {tables.length} structured table(s).{" "}
                <button
                  type="button"
                  onClick={() => setTables([])}
                  className="text-rose-600 underline"
                >
                  Clear tables
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Publishing, Exam Details & SEO Preview */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-slate-500">
              Classification &amp; Status
            </h2>

            <div>
              <label className="mb-1 block text-xs font-bold">Exam Board / Authority *</label>
              <select
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              >
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName} — {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Content Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as PostType)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                >
                  {(Object.keys(POST_TYPE_META) as PostType[]).map((t) => (
                    <option key={t} value={t}>
                      {POST_TYPE_META[t].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Publishing Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PostStatus)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="published">Published (Live)</option>
                  <option value="pending_approval">Pending Telegram Approval</option>
                  <option value="draft">Draft</option>
                  <option value="rejected">Rejected</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="mb-1 block text-xs font-bold">Exam Deadline Badge</label>
                <select
                  value={examStatus}
                  onChange={(e) => setExamStatus(e.target.value as ExamLiveStatus)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="active">Active</option>
                  <option value="extended">Date Extended</option>
                  <option value="closing_soon">Closing Soon</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded text-blue-600"
                />
                Pin as Featured
              </label>
            </div>
          </div>

          {/* Exam Snapshot Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-slate-500">
              Snapshot Metadata
            </h2>

            {[
              ["Advertisement No.", advtNumber, setAdvtNumber, "Advt No. 09 of 2026"],
              ["Vacancies", vacancies, setVacancies, "e.g., 2,863 Posts"],
              ["Qualification", qualification, setQualification, "Graduation / 10+2 / Matric"],
              ["Age Limit", ageLimit, setAgeLimit, "18–40 Years"],
              ["Application Fee", applicationFee, setApplicationFee, "₹550 / ₹450"],
              ["Salary / Pay Scale", salary, setSalary, "Level-4 (₹25,500–₹81,100)"],
              ["Official Portal URL", officialUrl, setOfficialUrl, "https://jkssb.nic.in/"],
              ["Apply Online URL", applyUrl, setApplyUrl, "https://jkssb.nic.in/"],
            ].map(([label, val, setter, ph]) => (
              <div key={String(label)}>
                <label className="mb-1 block text-[11px] font-bold text-slate-500">
                  {String(label)}
                </label>
                <input
                  value={String(val)}
                  onChange={(e) =>
                    (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)
                  }
                  placeholder={String(ph)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ))}

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                Application Last Date
              </label>
              <input
                type="date"
                value={lastDate}
                onChange={(e) => setLastDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                Tags (comma separated)
              </label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="JKSSB, Syllabus 2026, PDF"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">Author</label>
              <input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Live Google SERP Preview & SEO Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold uppercase tracking-wider text-slate-500">
                SEO &amp; Google SERP Preview
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                jkexamhub.in/posts/{slug || "auto-slug"}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-blue-700 dark:text-blue-400 line-clamp-1">
                {seoTitle || title || "Post Title Preview"}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {seoDescription || excerpt || "Meta description preview shown in Google Search results."}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                SEO Title ({(seoTitle || title).length}/65 chars)
              </label>
              <input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Leave blank to use Post Title"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                SEO Meta Description ({(seoDescription || excerpt).length}/160 chars)
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Leave blank to use Excerpt"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                SEO Keywords
              </label>
              <input
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="jkssb syllabus, jkssb pdf, jkbopee 2026"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
