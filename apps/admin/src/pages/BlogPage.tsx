import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { adminFetch, mediaUrl } from "../lib/api";

interface BlogRow {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featured_image?: string | null;
  category: string;
  status: "draft" | "published";
  views_count: number;
  published_at?: string;
}

export function BlogPage() {
  const [posts, setPosts] = useState<BlogRow[]>([]);
  const [editing, setEditing] = useState<Partial<BlogRow> | null>(null);

  const load = async () => {
    const res = await adminFetch<{ data: BlogRow[] }>("/admin/blog");
    setPosts(res.data || []);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await adminFetch(`/admin/blog/${editing.id}`, { method: "PUT", body: JSON.stringify(editing) });
    } else {
      await adminFetch("/admin/blog", { method: "POST", body: JSON.stringify(editing) });
    }
    setEditing(null);
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this blog post?")) return;
    await adminFetch(`/admin/blog/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Blog &amp; Knowledge Hub CMS</h1>
          <p className="text-xs text-slate-400 mt-1">Manage SEO-friendly articles migrated from alfa.lk and publish new technical guides.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ title: "", category: "Power Engineering", status: "published", content: "<p></p>", excerpt: "" })}
          className="btn-energy rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((p) => (
          <div key={p.id} className="glass rounded-3xl p-4 flex gap-4">
            <img src={mediaUrl(p.featured_image)} alt="" className="h-24 w-28 rounded-2xl object-cover bg-slate-900 shrink-0" />
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400">
                  <span>{p.category}</span> • <span className="uppercase">{p.status}</span> • <span>{p.views_count} views</span>
                </div>
                <h3 className="font-display text-sm font-bold text-white line-clamp-2 mt-1">{p.title}</h3>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setEditing(p)} className="btn-glass rounded-lg px-2.5 py-1 text-[11px] inline-flex items-center gap-1 text-amber-300">
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button type="button" onClick={() => handleDelete(p.id)} className="btn-glass rounded-lg px-2.5 py-1 text-[11px] inline-flex items-center gap-1 text-rose-400">
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleSave} className="glass-strong w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h2 className="font-display text-lg font-bold text-white">{editing.id ? "Edit Article" : "Publish New Article"}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <input required value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Article Title" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input value={editing.category || ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="Category" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" />
              <select value={editing.status || "published"} onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "published" })} className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <textarea rows={2} value={editing.excerpt || ""} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} placeholder="Short SEO Excerpt" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" />
            <textarea required rows={8} value={editing.content || ""} onChange={(e) => setEditing({ ...editing, content: e.target.value })} placeholder="HTML Article Body..." className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-glass rounded-xl px-4 py-2">Cancel</button>
              <button type="submit" className="btn-energy rounded-xl px-5 py-2">Save Article</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
