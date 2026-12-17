import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Images,
  Search,
  ExternalLink,
  CheckCircle2,
  Eye,
  Clock,
  Tag,
  ImagePlus,
  Globe,
} from "lucide-react";
import { adminFetch, mediaUrl, STOREFRONT_URL } from "../lib/api";
import { RichTextEditor } from "../components/RichTextEditor";

interface BlogRow {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featured_image?: string | null;
  gallery?: string[];
  category: string;
  tags?: string[];
  status: "draft" | "published";
  reading_time_min?: number;
  views_count: number;
  published_at?: string;
  seo_title?: string | null;
  seo_description?: string | null;
}

interface BlogStats {
  total: number;
  published: number;
  draft: number;
  views: number;
}

const BLOG_CATEGORIES = [
  "Power Engineering",
  "UPS Systems",
  "Solar Energy",
  "Battery Care",
  "Isolation Transformers",
  "HVAC & Efficiency",
  "Guides & Tips",
];

export function BlogPage() {
  const [posts, setPosts] = useState<BlogRow[]>([]);
  const [stats, setStats] = useState<BlogStats>({ total: 0, published: 0, draft: 0, views: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<Partial<BlogRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [newTag, setNewTag] = useState("");
  const [insertReq, setInsertReq] = useState<{ url: string; caption?: string; seq: number } | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    const res = await adminFetch<{ data: BlogRow[]; stats?: BlogStats }>(`/admin/blog?${params.toString()}`);
    setPosts(res.data || []);
    if (res.stats) setStats(res.stats);
  };

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load articles"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const openNew = () => {
    setError("");
    setNewTag("");
    setEditing({
      title: "",
      slug: "",
      category: "Power Engineering",
      status: "published",
      content: "",
      excerpt: "",
      featured_image: "",
      gallery: [],
      tags: [],
      seo_title: "",
      seo_description: "",
    });
  };

  const openEdit = (p: BlogRow) => {
    setError("");
    setNewTag("");
    setEditing({
      ...p,
      content: p.content === "<p></p>" ? "" : p.content || "",
      gallery: [...(p.gallery || [])],
      tags: [...(p.tags || [])],
    });
  };

  const uploadBlogImage = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await adminFetch<{ url: string }>("/admin/blog/upload-image", {
      method: "POST",
      body: fd,
    });
    return res.url;
  };

  const handleFeaturedUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const url = await uploadBlogImage(file);
      setEditing((prev) => (prev ? { ...prev, featured_image: url } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Featured image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleReferenceUpload = async (files: FileList) => {
    setUploading(true);
    setError("");
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) {
        const u = await uploadBlogImage(f);
        urls.push(u);
      }
      setEditing((prev) => {
        if (!prev) return prev;
        const merged = Array.from(new Set([...(prev.gallery || []), ...urls]));
        return {
          ...prev,
          featured_image: prev.featured_image || urls[0] || "",
          gallery: merged,
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reference image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addTag = () => {
    const val = newTag.trim();
    if (!val || !editing) return;
    if (!(editing.tags || []).includes(val)) {
      setEditing({ ...editing, tags: [...(editing.tags || []), val] });
    }
    setNewTag("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const stripped = (editing.content || "").replace(/<[^>]+>/g, "").trim();
    const hasImg = (editing.content || "").includes("<img");
    if (!stripped && !hasImg) {
      setError("Please write your article content before saving.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        ...editing,
        tags: (editing.tags || []).filter((t) => t.trim()),
        gallery: (editing.gallery || []).filter((g) => g.trim()),
      };
      if (editing.id) {
        await adminFetch(`/admin/blog/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        setFeedback("Article updated and synced live.");
      } else {
        await adminFetch("/admin/blog", { method: "POST", body: JSON.stringify(payload) });
        setFeedback("New article published to the Knowledge Hub.");
      }
      setEditing(null);
      await load();
      setTimeout(() => setFeedback(""), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: BlogRow) => {
    if (!confirm(`Delete article "${p.title}"?`)) return;
    await adminFetch(`/admin/blog/${p.id}`, { method: "DELETE" });
    setFeedback("Article deleted.");
    await load();
    setTimeout(() => setFeedback(""), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Blog &amp; Knowledge Hub CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create and edit SEO-ready technical articles with featured covers, inline &amp; reference image galleries, tags, and visual formatting.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="btn-energy rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Articles", value: stats.total, tone: "text-white" },
          { label: "Published Live", value: stats.published, tone: "text-emerald-400" },
          { label: "Drafts", value: stats.draft, tone: "text-amber-400" },
          { label: "Total Reads", value: stats.views.toLocaleString(), tone: "text-cyan-400" },
        ].map((kpi) => (
          <div key={kpi.label} className="glass rounded-2xl p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">{kpi.label}</div>
            <div className={`mt-1 font-display text-2xl font-bold ${kpi.tone}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
        </div>
      )}
      {error && !editing && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Search & Filter */}
      <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles by title, category, or excerpt..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs text-white focus:border-amber-400/50 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-xs text-white"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((p) => (
          <div key={p.id} className="glass rounded-3xl p-4 flex flex-col sm:flex-row gap-4 border border-white/10 hover:border-amber-400/30 transition">
            <div className="relative h-32 sm:h-28 sm:w-36 rounded-2xl overflow-hidden bg-slate-950 shrink-0 border border-white/10">
              <img src={mediaUrl(p.featured_image)} alt={p.title} className="h-full w-full object-cover" />
              {(p.gallery?.length || 0) > 0 && (
                <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/70 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-mono text-cyan-300 inline-flex items-center gap-1">
                  <Images className="h-2.5 w-2.5" /> {p.gallery?.length}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                  <span className="text-emerald-400">{p.category}</span>
                  <span className="text-white/20">•</span>
                  <span className={p.status === "published" ? "text-amber-300 uppercase" : "text-slate-400 uppercase"}>
                    {p.status}
                  </span>
                  <span className="text-white/20">•</span>
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {p.views_count}
                  </span>
                  {p.reading_time_min && (
                    <span className="text-slate-500 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {p.reading_time_min}m
                    </span>
                  )}
                </div>
                <h3 className="font-display text-sm font-bold text-white line-clamp-2 mt-1">{p.title}</h3>
                {p.excerpt && <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{p.excerpt}</p>}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="btn-glass rounded-lg px-2.5 py-1 text-[11px] inline-flex items-center gap-1 text-amber-300 cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="btn-glass rounded-lg px-2.5 py-1 text-[11px] inline-flex items-center gap-1 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
                {p.status === "published" && (
                  <a
                    href={`${STOREFRONT_URL}/blog/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-cyan-300 hover:underline inline-flex items-center gap-1"
                  >
                    View Live <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full-Featured Blog Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSave}
            className="glass-strong w-full max-w-5xl max-h-[93vh] overflow-y-auto rounded-3xl p-6 space-y-5 text-xs"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {editing.id ? "Edit Blog Article" : "Compose New Blog Article"}
                </h2>
                <p className="text-[11px] text-slate-400">
                  Add a featured cover, sub/reference images, formatted content, tags, and SEO metadata.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl p-1.5 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            {/* Title, Slug, Category, Status */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-8">
                <label className="block text-[11px] text-slate-400 mb-1">Article Title *</label>
                <input
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g., How to Choose the Ideal Online UPS for Medical & Server Rooms"
                  className="w-full rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-white text-sm focus:border-amber-400/50 focus:outline-none"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-[11px] text-slate-400 mb-1">URL Slug (optional)</label>
                <input
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-xl border border-white/12 bg-white/5 px-3 py-2.5 text-white font-mono text-xs"
                />
              </div>

              <div className="md:col-span-6">
                <label className="block text-[11px] text-slate-400 mb-1">Category</label>
                <input
                  list="alfa-blog-categories"
                  value={editing.category || ""}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Power Engineering"
                  className="w-full rounded-xl border border-white/12 bg-white/5 px-3 py-2.5 text-white"
                />
                <datalist id="alfa-blog-categories">
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div className="md:col-span-6">
                <label className="block text-[11px] text-slate-400 mb-1">Publishing Status</label>
                <select
                  value={editing.status || "published"}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "published" })}
                  className="w-full rounded-xl border border-white/12 bg-[#0b1328] px-3 py-2.5 text-white"
                >
                  <option value="published">Published (Visible on Storefront)</option>
                  <option value="draft">Draft (Hidden from Public)</option>
                </select>
              </div>
            </div>

            {/* Featured Image + Sub/Reference Images Manager */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Featured Image */}
              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-sm font-semibold text-white">Featured Cover Image</div>
                  <label className="btn-glass rounded-xl px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer text-amber-300">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Cover"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFeaturedUpload(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/10 flex items-center justify-center">
                  {editing.featured_image ? (
                    <>
                      <img
                        src={mediaUrl(editing.featured_image)}
                        alt="Featured cover"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, featured_image: "" })}
                        className="absolute top-2 right-2 rounded-lg bg-black/75 p-1.5 text-rose-400 hover:bg-black cursor-pointer"
                        title="Remove cover"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-slate-500 text-[11px]">Upload a cover photo (JPG, PNG, WebP)</span>
                  )}
                </div>

                <input
                  value={editing.featured_image || ""}
                  onChange={(e) => setEditing({ ...editing, featured_image: e.target.value })}
                  placeholder="Or paste cover image URL (/media/blog/...)"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono text-[11px]"
                />
              </div>

              {/* Sub / Reference Images Gallery */}
              <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-semibold text-white">Sub &amp; Reference Images</div>
                    <p className="text-[11px] text-slate-400">
                      Upload diagrams or supporting photos — display as gallery or click <strong className="text-cyan-300">Insert in Body</strong>.
                    </p>
                  </div>
                  <label className="btn-glass rounded-xl px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer text-cyan-300">
                    <Images className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Add Reference Images"}
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) handleReferenceUpload(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                {(editing.gallery || []).length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {(editing.gallery || []).map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="rounded-xl border border-white/12 bg-slate-950/70 overflow-hidden flex flex-col"
                      >
                        <div className="h-20 w-full overflow-hidden bg-slate-900">
                          <img src={mediaUrl(imgUrl)} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div className="p-1.5 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setInsertReq({
                                url: imgUrl,
                                caption: `Figure ${idx + 1}`,
                                seq: Date.now(),
                              })
                            }
                            className="flex-1 rounded-md bg-cyan-400/15 hover:bg-cyan-400/25 text-cyan-300 px-1.5 py-1 text-[10px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                            title="Insert image into article body"
                          >
                            <ImagePlus className="h-3 w-3" /> Insert
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                gallery: (editing.gallery || []).filter((_, i) => i !== idx),
                              })
                            }
                            className="rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 p-1 cursor-pointer"
                            title="Remove reference image"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 min-h-[120px] rounded-2xl border border-dashed border-white/15 bg-white/[0.02] flex flex-col items-center justify-center text-center p-4 text-slate-500 gap-1.5">
                    <Images className="h-6 w-6 text-slate-600" />
                    <span className="text-[11px]">No sub/reference images added yet.</span>
                    <span className="text-[10px]">Upload multiple diagrams, product photos, or charts here.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Visual Rich Text Editor (Zero raw <p></p> tags!) */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-slate-300">
                Article Body * <span className="text-slate-500 font-normal">(Format headings, bold, lists, quotes, links &amp; inline images visually)</span>
              </label>
              <RichTextEditor
                value={editing.content || ""}
                onChange={(html) => setEditing((prev) => (prev ? { ...prev, content: html } : prev))}
                onUploadInlineImage={async (file) => {
                  const url = await uploadBlogImage(file);
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          gallery: Array.from(new Set([...(prev.gallery || []), url])),
                        }
                      : prev
                  );
                  return url;
                }}
                insertImageRequest={insertReq}
                placeholder="Write your article here... Use the toolbar above to add H2/H3 headings, bullet lists, quotes, links, or insert inline reference images."
                minHeightClass="min-h-[280px]"
              />
            </div>

            {/* Excerpt & Tags */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7">
                <label className="block text-[11px] text-slate-400 mb-1">Short Summary / Excerpt</label>
                <textarea
                  rows={3}
                  value={editing.excerpt || ""}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  placeholder="Concise 1–2 sentence preview shown on blog listing cards (auto-generated if left blank)..."
                  className="w-full rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-white"
                />
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-white">
                  <Tag className="h-3.5 w-3.5 text-amber-400" /> Article Tags
                </div>
                <div className="flex gap-2">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="e.g., Online UPS, Sri Lanka"
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-white"
                  />
                  <button type="button" onClick={addTag} className="btn-glass rounded-xl px-3 py-1.5 text-amber-300 cursor-pointer">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(editing.tags || []).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] text-amber-200"
                    >
                      #{t}
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, tags: (editing.tags || []).filter((x) => x !== t) })}
                        className="hover:text-rose-300 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* SEO Controls */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
              <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-emerald-300">
                <Globe className="h-3.5 w-3.5" /> SEO Metadata (Optional — auto-filled if blank)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    SEO Title ({(editing.seo_title || "").length}/70)
                  </label>
                  <input
                    value={editing.seo_title || ""}
                    onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                    placeholder="Custom search engine title..."
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    SEO Meta Description ({(editing.seo_description || "").length}/160)
                  </label>
                  <input
                    value={editing.seo_description || ""}
                    onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
                    placeholder="Concise search snippet description..."
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn-glass rounded-xl px-4 py-2.5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="btn-energy rounded-xl px-6 py-2.5 cursor-pointer"
              >
                {saving ? "Saving..." : editing.id ? "Update Article" : "Publish Article"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
