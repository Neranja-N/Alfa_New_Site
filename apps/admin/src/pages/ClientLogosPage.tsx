import { useEffect, useState } from "react";
import {
  Image as ImageIcon,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  CheckCircle2,
} from "lucide-react";
import { adminFetch, API_BASE, getToken, STOREFRONT_URL } from "../lib/api";

interface ClientLogoItem {
  id: number;
  name: string;
  logo_url: string;
  is_visible: boolean;
  sort_order: number;
}

const API_ORIGIN = API_BASE.replace(/\/$/, "");
const STOREFRONT_ORIGIN = STOREFRONT_URL.replace(/\/$/, "");

function resolveClientLogoUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/clients/")) return `${STOREFRONT_ORIGIN}${url}`;
  return `${API_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
}

export function ClientLogosPage() {
  const [logos, setLogos] = useState<ClientLogoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editing, setEditing] = useState<Partial<ClientLogoItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ logos: ClientLogoItem[] }>("/admin/client-logos");
      setLogos(res.logos || []);
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to load client logos",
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
      name: "",
      logo_url: "",
      is_visible: true,
      sort_order: logos.length + 1,
    });
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const token = getToken();
      const resp = await fetch(`${API_ORIGIN}/api/v1/admin/client-logos/upload`, {
        method: "POST",
        headers: token
          ? { Authorization: `Bearer ${token}`, Accept: "application/json" }
          : { Accept: "application/json" },
        body: fd,
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.url) {
        throw new Error(data.message || "Logo upload failed");
      }
      setEditing((prev) => (prev ? { ...prev, logo_url: data.url } : prev));
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not upload logo",
      });
    } finally {
      setUploading(false);
    }
  };

  const saveLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.logo_url) {
      setMsg({ type: "err", text: "Please upload a client logo image first." });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      if (editing.id) {
        await adminFetch(`/admin/client-logos/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(editing),
        });
        setMsg({ type: "ok", text: "Client logo updated." });
      } else {
        await adminFetch("/admin/client-logos", {
          method: "POST",
          body: JSON.stringify(editing),
        });
        setMsg({ type: "ok", text: "Client logo added." });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save client logo",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item: ClientLogoItem) => {
    try {
      await adminFetch(`/admin/client-logos/${item.id}/visibility`, { method: "PATCH" });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not update visibility",
      });
    }
  };

  const removeLogo = async (item: ClientLogoItem) => {
    if (!window.confirm(`Remove "${item.name}" from Clients & Institutions?`)) return;
    try {
      await adminFetch(`/admin/client-logos/${item.id}`, { method: "DELETE" });
      setMsg({ type: "ok", text: `"${item.name}" removed.` });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    }
  };

  const visibleCount = logos.filter((l) => l.is_visible).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Clients &amp; Institutions Logos
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Add, reorder, hide, or remove client logos displayed on the About Us page. Changes appear automatically on the website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-energy rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Client Logo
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

      {/* Logos Grid */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">
            Active Logos ({visibleCount} visible of {logos.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading client logos...
          </div>
        ) : logos.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 space-y-3">
            <ImageIcon className="h-8 w-8 mx-auto text-slate-500" />
            <p>No client logos added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {logos.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 space-y-3 transition ${
                  item.is_visible
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-white/5 bg-white/[0.01] opacity-50"
                }`}
              >
                {/* Logo Preview Card */}
                <div className="flex h-24 w-full items-center justify-center rounded-xl border border-white/15 bg-white p-3">
                  <img
                    src={resolveClientLogoUrl(item.logo_url)}
                    alt={item.name}
                    className="h-16 w-full object-contain"
                  />
                </div>

                {/* Name + Actions */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{item.name}</span>
                      {item.is_visible && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">
                      Order #{item.sort_order}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(item)}
                      title={item.is_visible ? "Hide from About Us" : "Show on About Us"}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      {item.is_visible ? (
                        <Eye className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      title="Edit logo"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-amber-300 cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLogo(item)}
                      title="Delete logo"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={saveLogo}
            className="glass-strong w-full max-w-md rounded-3xl p-6 space-y-4 border border-white/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                {editing.id ? "Edit Client Logo" : "Add Client Logo"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Client / Institution Name *</label>
                <input
                  required
                  value={editing.name || ""}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. SriLankan Airlines"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">Logo Image (PNG, JPG, WebP, or SVG) *</label>
                {editing.logo_url && (
                  <div className="mb-2.5 flex h-24 w-full items-center justify-center rounded-xl border border-white/15 bg-white p-3">
                    <img
                      src={resolveClientLogoUrl(editing.logo_url)}
                      alt={editing.name || "Preview"}
                      className="h-16 w-full object-contain"
                    />
                  </div>
                )}
                <label className="btn-glass w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-amber-300 cursor-pointer inline-flex items-center justify-center gap-2">
                  <Upload className="h-4 w-4" />
                  {uploading
                    ? "Uploading..."
                    : editing.logo_url
                    ? "Replace Logo Image"
                    : "Upload Logo Image"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f);
                    }}
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="w-28">
                  <label className="block text-slate-400 mb-1">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.sort_order ?? 0}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={editing.is_visible ?? true}
                    onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })}
                    className="accent-emerald-400"
                  />
                  Visible on About Us
                </label>
              </div>
            </div>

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
                disabled={saving || uploading}
                className="btn-energy rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Logo"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
