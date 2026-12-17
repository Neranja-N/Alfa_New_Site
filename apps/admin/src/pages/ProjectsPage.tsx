import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  X,
  Star,
  MapPin,
  Zap,
  Images,
  ExternalLink,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { adminFetch, mediaUrl, STOREFRONT_URL } from "../lib/api";
import { RichTextEditor } from "../components/RichTextEditor";

interface ProjectMetric {
  label: string;
  value: string;
}

interface ProjectRow {
  id: number;
  title: string;
  slug: string;
  category: string;
  client_name?: string | null;
  location?: string | null;
  capacity?: string | null;
  completed_date?: string | null;
  summary?: string | null;
  description?: string | null;
  highlights?: string[];
  equipment_used?: string[];
  metrics?: ProjectMetric[];
  featured_image?: string | null;
  gallery?: string[];
  is_featured: boolean;
  status: "draft" | "published";
  sort_order: number;
  views_count: number;
}

interface ProjectStats {
  total: number;
  published: number;
  featured: number;
  categories: number;
}

const DEFAULT_CATEGORIES = [
  "UPS Systems",
  "Solar Energy",
  "Air Conditioning",
  "Battery Backup",
  "Isolation Transformers",
  "Power Infrastructure",
];

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [stats, setStats] = useState<ProjectStats>({ total: 0, published: 0, featured: 0, categories: 0 });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<Partial<ProjectRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [newEquipment, setNewEquipment] = useState("");
  const [newHighlight, setNewHighlight] = useState("");

  const load = async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (statusFilter) params.set("status", statusFilter);
    const res = await adminFetch<{ data: ProjectRow[]; stats: ProjectStats }>(`/admin/projects?${params.toString()}`);
    setProjects(res.data || []);
    if (res.stats) setStats(res.stats);
  };

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load projects"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryFilter, statusFilter]);

  const openNew = () => {
    setError("");
    setNewEquipment("");
    setNewHighlight("");
    setEditing({
      title: "",
      slug: "",
      category: "UPS Systems",
      client_name: "",
      location: "Colombo, Sri Lanka",
      capacity: "",
      completed_date: new Date().toISOString().slice(0, 7),
      summary: "",
      description: "",
      highlights: [],
      equipment_used: [],
      metrics: [
        { label: "System Rating", value: "" },
        { label: "Sector", value: "" },
      ],
      featured_image: "",
      gallery: [],
      is_featured: false,
      status: "published",
      sort_order: projects.length + 1,
    });
  };

  const openEdit = (p: ProjectRow) => {
    setError("");
    setNewEquipment("");
    setNewHighlight("");
    setEditing({
      ...p,
      highlights: [...(p.highlights || [])],
      equipment_used: [...(p.equipment_used || [])],
      metrics: (p.metrics || []).map((m) => ({ ...m })),
      gallery: [...(p.gallery || [])],
    });
  };

  const uploadSingleImage = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await adminFetch<{ url: string }>("/admin/projects/upload-image", { method: "POST", body: fd });
    return res.url;
  };

  const handleCoverUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const url = await uploadSingleImage(file);
      setEditing((prev) => {
        if (!prev) return prev;
        const gallery = prev.gallery || [];
        return {
          ...prev,
          featured_image: url,
          gallery: gallery.includes(url) ? gallery : [url, ...gallery],
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cover upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (files: FileList) => {
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadSingleImage(file);
        uploaded.push(url);
      }
      setEditing((prev) => {
        if (!prev) return prev;
        const nextGallery = Array.from(new Set([...(prev.gallery || []), ...uploaded]));
        return {
          ...prev,
          featured_image: prev.featured_image || uploaded[0] || "",
          gallery: nextGallery,
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gallery upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...editing,
        metrics: (editing.metrics || []).filter((m) => m.label.trim() && m.value.trim()),
        highlights: (editing.highlights || []).filter((h) => h.trim()),
        equipment_used: (editing.equipment_used || []).filter((eq) => eq.trim()),
      };
      if (editing.id) {
        await adminFetch(`/admin/projects/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        setFeedback("Project updated and synced live to storefront.");
      } else {
        await adminFetch("/admin/projects", { method: "POST", body: JSON.stringify(payload) });
        setFeedback("New project created and published to portfolio.");
      }
      setEditing(null);
      await load();
      setTimeout(() => setFeedback(""), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: ProjectRow) => {
    if (!confirm(`Delete project "${p.title}"? This cannot be undone.`)) return;
    await adminFetch(`/admin/projects/${p.id}`, { method: "DELETE" });
    setFeedback("Project removed.");
    await load();
    setTimeout(() => setFeedback(""), 3500);
  };

  const toggleFeatured = async (p: ProjectRow) => {
    await adminFetch(`/admin/projects/${p.id}`, {
      method: "PUT",
      body: JSON.stringify({ ...p, is_featured: !p.is_featured }),
    });
    await load();
  };

  const addEquipment = () => {
    const val = newEquipment.trim();
    if (!val || !editing) return;
    setEditing({ ...editing, equipment_used: [...(editing.equipment_used || []), val] });
    setNewEquipment("");
  };

  const addHighlight = () => {
    const val = newHighlight.trim();
    if (!val || !editing) return;
    setEditing({ ...editing, highlights: [...(editing.highlights || []), val] });
    setNewHighlight("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Projects Portfolio Manager</h1>
          <p className="text-xs text-slate-400 mt-1">
            Add, edit, and showcase completed UPS, Solar, Isolation Transformer, and HVAC deployments live on alfa.lk.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="btn-energy rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> Add New Project
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Deployments", value: stats.total, tone: "text-white" },
          { label: "Published Live", value: stats.published, tone: "text-emerald-400" },
          { label: "Featured Spotlights", value: stats.featured, tone: "text-amber-400" },
          { label: "Engineering Sectors", value: stats.categories, tone: "text-cyan-400" },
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

      {/* Filters */}
      <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project title, client, or location..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs text-white focus:border-amber-400/50 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-xs text-white"
        >
          <option value="all">All Categories</option>
          {DEFAULT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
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

      {/* Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="glass rounded-3xl overflow-hidden flex flex-col border border-white/10 hover:border-amber-400/35 transition">
            <div className="relative h-44 bg-slate-950 overflow-hidden">
              <img
                src={mediaUrl(p.featured_image)}
                alt={p.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060b18] via-transparent to-black/30" />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-amber-400/20 border border-amber-400/40 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-mono uppercase text-amber-300">
                  {p.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase backdrop-blur-md border ${
                    p.status === "published"
                      ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                      : "bg-slate-700/60 border-white/15 text-slate-300"
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleFeatured(p)}
                title={p.is_featured ? "Unfeature" : "Feature spotlight"}
                className={`absolute top-3 right-3 rounded-xl p-1.5 backdrop-blur-md border transition ${
                  p.is_featured
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-black/40 text-slate-300 border-white/15 hover:text-amber-300"
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${p.is_featured ? "fill-current" : ""}`} />
              </button>
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-md rounded-lg px-2 py-0.5">
                  <Images className="h-3 w-3 text-cyan-400" /> {(p.gallery || []).length} photos
                </span>
                <span className="font-mono text-[10px] bg-black/50 backdrop-blur-md rounded-lg px-2 py-0.5">
                  {p.views_count} views
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-3">
              <div>
                <h3 className="font-display text-sm font-bold text-white line-clamp-2">{p.title}</h3>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
                  {p.client_name && (
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3 w-3 text-amber-400/80" /> {p.client_name}
                    </span>
                  )}
                  {p.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-cyan-400/80" /> {p.location}
                    </span>
                  )}
                </div>
                {p.capacity && (
                  <div className="mt-2 inline-flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                    <Zap className="h-3 w-3" /> {p.capacity}
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-400 line-clamp-2">{p.summary}</p>

              <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="btn-glass rounded-lg px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 text-amber-300"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="btn-glass rounded-lg px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
                {p.status === "published" && (
                  <a
                    href={`${STOREFRONT_URL}/projects/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-cyan-300 hover:underline inline-flex items-center gap-1"
                  >
                    Live <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="glass rounded-3xl p-10 text-center text-sm text-slate-400">
          No projects match your filters. Click <strong className="text-white">Add New Project</strong> to showcase a deployment.
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSave}
            className="glass-strong w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 space-y-5 text-xs"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {editing.id ? "Edit Project Deployment" : "Create New Project Deployment"}
                </h2>
                <p className="text-[11px] text-slate-400">Changes appear immediately on the storefront Projects showcase.</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl p-1.5 hover:bg-white/10">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            {/* Core Identity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="md:col-span-2">
                <label className="block text-[11px] text-slate-400 mb-1">Project Title *</label>
                <input
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g., Lanka Hospitals — 10 kVA Online UPS & Isolation Transformer"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Category *</label>
                <select
                  value={editing.category || "UPS Systems"}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2.5 text-white"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Status & Visibility</label>
                <div className="flex items-center gap-3">
                  <select
                    value={editing.status || "published"}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "published" })}
                    className="flex-1 rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2.5 text-white"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                  <label className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.is_featured)}
                      onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                      className="accent-amber-400"
                    />
                    Featured
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Client Name</label>
                <input
                  value={editing.client_name || ""}
                  onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                  placeholder="e.g., LECO / Lanka Hospitals"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Location</label>
                <input
                  value={editing.location || ""}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  placeholder="e.g., Colombo 05, Sri Lanka"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">System Capacity / Spec Badge</label>
                <input
                  value={editing.capacity || ""}
                  onChange={(e) => setEditing({ ...editing, capacity: e.target.value })}
                  placeholder="e.g., 10 kVA / 10 kW Online UPS"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Completion Date</label>
                  <input
                    value={editing.completed_date || ""}
                    onChange={(e) => setEditing({ ...editing, completed_date: e.target.value })}
                    placeholder="YYYY-MM"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.sort_order ?? 0}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white"
                  />
                </div>
              </div>
            </div>

            {/* Images Section */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-sm font-semibold text-white">Cover Photo &amp; Gallery</div>
                <div className="flex flex-wrap gap-2">
                  <label className="btn-glass rounded-xl px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer text-amber-300">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Cover"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])}
                    />
                  </label>
                  <label className="btn-glass rounded-xl px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer text-cyan-300">
                    <Images className="h-3.5 w-3.5" />
                    Add Gallery Photos
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => e.target.files?.length && handleGalleryUpload(e.target.files)}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div className="h-28 rounded-2xl overflow-hidden bg-slate-950 border border-white/10 flex items-center justify-center">
                  {editing.featured_image ? (
                    <img src={mediaUrl(editing.featured_image)} alt="Cover" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-slate-500 text-[11px]">No cover selected</span>
                  )}
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <input
                    value={editing.featured_image || ""}
                    onChange={(e) => setEditing({ ...editing, featured_image: e.target.value })}
                    placeholder="Cover Image URL (/media/projects/...)"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono text-[11px]"
                  />
                  {(editing.gallery || []).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {(editing.gallery || []).map((img, idx) => (
                        <div key={`${img}-${idx}`} className="relative group h-14 w-16 rounded-xl overflow-hidden border border-white/15">
                          <img src={mediaUrl(img)} alt="" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                gallery: (editing.gallery || []).filter((_, i) => i !== idx),
                              })
                            }
                            className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-rose-400 transition"
                            title="Remove photo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Summary & Detailed Case Study */}
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Executive Summary (shown on cards &amp; hero)</label>
                <textarea
                  rows={2}
                  value={editing.summary || ""}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  placeholder="Concise 1–2 sentence overview of the installation and outcome..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Full Engineering Case Study</label>
                <RichTextEditor
                  value={editing.description || ""}
                  onChange={(html) => setEditing((prev) => (prev ? { ...prev, description: html } : prev))}
                  onUploadInlineImage={uploadSingleImage}
                  placeholder="Describe the site challenges, engineering architecture, installation process, and verified outcomes..."
                  minHeightClass="min-h-[190px]"
                />
              </div>
            </div>

            {/* Key Engineering Highlights */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
              <div className="font-display text-sm font-semibold text-white">Key Engineering Highlights</div>
              <div className="flex gap-2">
                <input
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addHighlight(); } }}
                  placeholder="Add a key engineering milestone or outcome..."
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
                <button type="button" onClick={addHighlight} className="btn-glass rounded-xl px-3.5 py-2 text-amber-300">
                  Add
                </button>
              </div>
              <div className="space-y-1.5">
                {(editing.highlights || []).map((h, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-1.5 text-slate-200">
                    <span>• {h}</span>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, highlights: (editing.highlights || []).filter((_, i) => i !== idx) })}
                      className="text-rose-400 hover:text-rose-300"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Equipment Used & Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
                <div className="font-display text-sm font-semibold text-white">Equipment Deployed</div>
                <div className="flex gap-2">
                  <input
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addEquipment(); } }}
                    placeholder="e.g., 10 kVA Online UPS"
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                  />
                  <button type="button" onClick={addEquipment} className="btn-glass rounded-xl px-3 py-2 text-cyan-300">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(editing.equipment_used || []).map((eq, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-[11px] text-cyan-200">
                      {eq}
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, equipment_used: (editing.equipment_used || []).filter((_, i) => i !== idx) })}
                        className="hover:text-rose-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="font-display text-sm font-semibold text-white">Technical HUD Metrics</div>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, metrics: [...(editing.metrics || []), { label: "", value: "" }] })}
                    className="text-[11px] text-amber-300 hover:underline"
                  >
                    + Add Metric
                  </button>
                </div>
                <div className="space-y-2">
                  {(editing.metrics || []).map((m, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        value={m.label}
                        onChange={(e) => {
                          const next = [...(editing.metrics || [])];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setEditing({ ...editing, metrics: next });
                        }}
                        placeholder="Label (e.g., Transfer Time)"
                        className="w-1/2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-white"
                      />
                      <input
                        value={m.value}
                        onChange={(e) => {
                          const next = [...(editing.metrics || [])];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setEditing({ ...editing, metrics: next });
                        }}
                        placeholder="Value (e.g., 0 ms)"
                        className="w-1/2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, metrics: (editing.metrics || []).filter((_, i) => i !== idx) })}
                        className="text-rose-400 px-1"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-glass rounded-xl px-4 py-2.5">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="btn-energy rounded-xl px-6 py-2.5">
                {saving ? "Saving..." : editing.id ? "Update Project" : "Publish Project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
