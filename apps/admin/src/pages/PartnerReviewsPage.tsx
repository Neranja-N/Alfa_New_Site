import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Star,
  X,
  Upload,
  CheckCircle2,
} from "lucide-react";
import { adminFetch, API_BASE, getToken } from "../lib/api";

interface PartnerReviewItem {
  id: number;
  author_name: string;
  role_title?: string | null;
  company_name: string;
  company_logo?: string | null;
  rating: number;
  project_tag?: string | null;
  quote: string;
  is_visible: boolean;
  sort_order: number;
}

const API_ORIGIN = API_BASE.replace(/\/$/, "");

function resolveMedia(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
}

export function PartnerReviewsPage() {
  const [reviews, setReviews] = useState<PartnerReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editing, setEditing] = useState<Partial<PartnerReviewItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ reviews: PartnerReviewItem[] }>("/admin/partner-reviews");
      setReviews(res.reviews || []);
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to load partner reviews",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing({
      author_name: "",
      role_title: "",
      company_name: "",
      company_logo: "",
      rating: 5,
      project_tag: "",
      quote: "",
      is_visible: true,
      sort_order: reviews.length + 1,
    });
  };

  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const token = getToken();
      const resp = await fetch(`${API_ORIGIN}/api/v1/admin/partner-reviews/upload-logo`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}`, Accept: "application/json" } : { Accept: "application/json" },
        body: fd,
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.url) {
        throw new Error(data.message || "Logo upload failed");
      }
      setEditing((prev) => (prev ? { ...prev, company_logo: data.url } : prev));
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not upload logo",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const saveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg(null);
    try {
      if (editing.id) {
        await adminFetch(`/admin/partner-reviews/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(editing),
        });
        setMsg({ type: "ok", text: "Partner review updated." });
      } else {
        await adminFetch("/admin/partner-reviews", {
          method: "POST",
          body: JSON.stringify(editing),
        });
        setMsg({ type: "ok", text: "Partner review added." });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save partner review",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (rev: PartnerReviewItem) => {
    try {
      await adminFetch(`/admin/partner-reviews/${rev.id}/visibility`, { method: "PATCH" });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not update visibility",
      });
    }
  };

  const removeReview = async (rev: PartnerReviewItem) => {
    if (!window.confirm(`Delete partner review from ${rev.company_name}?`)) return;
    try {
      await adminFetch(`/admin/partner-reviews/${rev.id}`, { method: "DELETE" });
      setMsg({ type: "ok", text: "Partner review deleted." });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    }
  };

  const visibleCount = reviews.filter((r) => r.is_visible).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Business Partner Reviews
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage corporate partner and vendor endorsements shown on the About Us page.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-energy rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Partner Review
        </button>
      </div>

      {msg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-medium flex items-center justify-between ${
            msg.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{msg.text}</span>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Partner Reviews Grid */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">
            Partner Endorsements ({visibleCount} visible of {reviews.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading partner reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 space-y-3">
            <Building2 className="h-8 w-8 mx-auto text-slate-500" />
            <p>No business partner reviews added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => {
              const logoSrc = resolveMedia(rev.company_logo);
              return (
                <div
                  key={rev.id}
                  className={`rounded-2xl border p-5 space-y-3.5 transition ${
                    rev.is_visible
                      ? "border-white/10 bg-white/[0.03]"
                      : "border-white/5 bg-white/[0.01] opacity-55"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {logoSrc ? (
                        <img
                          src={logoSrc}
                          alt={rev.company_name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-white/15 bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/12 font-display text-xs font-bold text-amber-300">
                          {rev.company_name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white flex items-center gap-1.5 truncate">
                          <span className="truncate">{rev.author_name}</span>
                          {rev.is_visible && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-amber-300/90 font-medium truncate">
                          {rev.company_name}
                        </div>
                        {rev.role_title && (
                          <div className="text-[11px] text-slate-400 truncate">
                            {rev.role_title}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleVisibility(rev)}
                        title={rev.is_visible ? "Hide from About Us" : "Show on About Us"}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        {rev.is_visible ? (
                          <Eye className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(rev)}
                        title="Edit review"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-amber-300 cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeReview(rev)}
                        title="Delete review"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    {rev.project_tag && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        {rev.project_tag}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed line-clamp-4">
                    {rev.quote}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={saveReview}
            className="glass-strong w-full max-w-lg rounded-3xl p-6 space-y-4 border border-white/15 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                {editing.id ? "Edit Partner Review" : "Add Partner Review"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Partner / Contact Name *</label>
                <input
                  required
                  value={editing.author_name || ""}
                  onChange={(e) => setEditing({ ...editing, author_name: e.target.value })}
                  placeholder="e.g. Mr. Himaz Ramiz"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Designation / Role</label>
                <input
                  value={editing.role_title || ""}
                  onChange={(e) => setEditing({ ...editing, role_title: e.target.value })}
                  placeholder="e.g. Managing Director"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-400 mb-1">Company / Vendor Name *</label>
                <input
                  required
                  value={editing.company_name || ""}
                  onChange={(e) => setEditing({ ...editing, company_name: e.target.value })}
                  placeholder="e.g. Global Consumer Products (Pvt) Ltd"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Project / Solution Tag</label>
                <input
                  value={editing.project_tag || ""}
                  onChange={(e) => setEditing({ ...editing, project_tag: e.target.value })}
                  placeholder="e.g. 10 kVA Online UPS"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Rating</label>
                  <select
                    value={editing.rating ?? 5}
                    onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-[#0a1226] px-2.5 py-2 text-amber-300 font-bold"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Order</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.sort_order ?? 0}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Optional Company Logo Upload */}
            <div className="text-xs space-y-2">
              <label className="block text-slate-400">Company Logo (Optional)</label>
              <div className="flex items-center gap-3">
                {editing.company_logo && (
                  <img
                    src={resolveMedia(editing.company_logo) || ""}
                    alt="Partner logo"
                    className="h-10 w-10 rounded-lg bg-white object-contain p-1 border border-white/15"
                  />
                )}
                <label className="btn-glass rounded-xl px-3 py-2 text-xs font-semibold text-amber-300 cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingLogo ? "Uploading..." : "Upload Logo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleLogoUpload(f);
                    }}
                  />
                </label>
                {editing.company_logo && (
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, company_logo: "" })}
                    className="text-[11px] text-rose-300 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Partner Testimonial *</label>
              <textarea
                required
                rows={4}
                value={editing.quote || ""}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                placeholder="Write the verified endorsement from this business partner or vendor..."
                className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.is_visible ?? true}
                onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })}
                className="accent-emerald-400"
              />
              Visible on About Us page
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn-glass rounded-xl px-4 py-2 text-xs text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-energy rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                {saving ? "Saving..." : "Save Review"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
