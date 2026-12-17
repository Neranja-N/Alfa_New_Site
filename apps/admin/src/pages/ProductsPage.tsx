import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Upload, FileText, X, CheckCircle2, ExternalLink } from "lucide-react";
import { API_BASE, adminFetch, formatLKR, mediaUrl } from "../lib/api";

interface ProductRow {
  id: number;
  name: string;
  slug: string;
  sku?: string;
  category_id?: number | null;
  brand_id?: number | null;
  price: number;
  sale_price?: number | null;
  stock_status: string;
  stock_quantity?: number | null;
  weight_kg?: number | null;
  warranty?: string;
  primary_image?: string | null;
  spec_sheet_path?: string | null;
  short_description?: string;
  description?: string;
  specifications?: Array<{ group: string; label: string; value: string }>;
  is_featured: boolean;
  is_active: boolean;
  total_sales: number;
  category?: { id: number; name: string } | null;
  brand?: { id: number; name: string } | null;
}

interface MetaOption {
  id: number;
  name: string;
}

export function ProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<MetaOption[]>([]);
  const [brands, setBrands] = useState<MetaOption[]>([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partial<ProductRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingSpec, setUploadingSpec] = useState(false);
  const [specFeedback, setSpecFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    const [pRes, mRes] = await Promise.all([
      adminFetch<{ data: ProductRow[] }>(`/admin/products?q=${encodeURIComponent(search)}`),
      adminFetch<{ categories: MetaOption[]; brands: MetaOption[] }>("/admin/meta"),
    ]);
    setProducts(pRes.data || []);
    setCategories(mRes.categories || []);
    setBrands(mRes.brands || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openNew = () => {
    setEditing({
      name: "",
      sku: "",
      category_id: categories[0]?.id ?? null,
      brand_id: brands[0]?.id ?? null,
      price: 0,
      sale_price: null,
      stock_status: "instock",
      weight_kg: 5,
      warranty: "2 Years Official Warranty",
      short_description: "",
      description: "",
      specifications: [
        { group: "Electrical", label: "Rated Capacity", value: "" },
        { group: "Support", label: "Warranty", value: "2 Years Official Warranty" },
      ],
      is_featured: false,
      is_active: true,
    });
  };

  const handleUploadImage = async (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await adminFetch<{ url: string }>("/admin/products/upload-image", { method: "POST", body: fd });
    setEditing((prev) => ({ ...prev, primary_image: res.url }));
  };

  const handleUploadSpecPdf = async (productId: number, file: File) => {
    setUploadingSpec(true);
    setSpecFeedback(null);
    try {
      const fd = new FormData();
      fd.append("spec_sheet", file);
      const res = await adminFetch<{ message: string; spec_sheet_path: string; product?: ProductRow }>(
        `/admin/products/${productId}/spec-sheet`,
        { method: "POST", body: fd }
      );
      setEditing((prev) =>
        prev ? { ...prev, spec_sheet_path: res.spec_sheet_path } : prev
      );
      setSpecFeedback({ type: "ok", text: res.message || "Original custom PDF datasheet uploaded!" });
      setMessage("Custom technical PDF spec sheet uploaded and live on storefront!");
      await load();
    } catch (err) {
      setSpecFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to upload PDF datasheet.",
      });
    } finally {
      setUploadingSpec(false);
    }
  };

  const handleDeleteSpecPdf = async (productId: number) => {
    if (!confirm("Remove the uploaded custom PDF and revert to auto-generated datasheet?")) return;
    setUploadingSpec(true);
    setSpecFeedback(null);
    try {
      const res = await adminFetch<{ message: string }>(`/admin/products/${productId}/spec-sheet`, {
        method: "DELETE",
      });
      setEditing((prev) => (prev ? { ...prev, spec_sheet_path: null } : prev));
      setSpecFeedback({ type: "ok", text: res.message });
      await load();
    } catch (err) {
      setSpecFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to remove PDF datasheet.",
      });
    } finally {
      setUploadingSpec(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        ...editing,
        price: Number(editing.price || 0),
        sale_price: editing.sale_price ? Number(editing.sale_price) : null,
        weight_kg: editing.weight_kg ? Number(editing.weight_kg) : null,
      };
      if (editing.id) {
        await adminFetch(`/admin/products/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        setMessage("Product updated successfully.");
      } else {
        await adminFetch("/admin/products", { method: "POST", body: JSON.stringify(payload) });
        setMessage("New product added to catalog.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    await adminFetch(`/admin/products/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Products Pro Catalog</h1>
          <p className="text-xs text-slate-400 mt-1">Add, edit, remove products, manage retail LKR pricing, specs, and PDF datasheets.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-energy rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5">
          <Plus className="h-4 w-4" /> Add New Product
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex justify-between">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <div className="glass rounded-3xl p-5 space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or SKU..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-3 py-2.5 text-xs text-white focus:border-amber-400/50 focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
              <tr>
                <th className="py-3 pr-3">Product</th>
                <th className="py-3 pr-3">Category</th>
                <th className="py-3 pr-3">Retail Price (LKR)</th>
                <th className="py-3 pr-3">Stock</th>
                <th className="py-3 pr-3">Sales</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      <img src={mediaUrl(p.primary_image)} alt="" className="h-11 w-11 rounded-xl bg-white object-contain p-1 shrink-0" />
                      <div>
                        <div className="font-semibold text-white line-clamp-1 max-w-xs">{p.name}</div>
                        <div className="font-mono text-[10px] text-slate-400 flex items-center gap-1.5 flex-wrap">
                          <span>{p.sku || "—"} • {p.is_active ? "Active" : "Hidden"}</span>
                          {p.spec_sheet_path && (
                            <span className="rounded bg-emerald-500/15 border border-emerald-400/30 px-1.5 py-0.2 text-[9px] text-emerald-300">
                              Custom PDF
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-slate-300">{p.category?.name || "—"}</td>
                  <td className="py-3 pr-3 font-mono">
                    <div className="font-bold text-amber-400">{formatLKR(p.sale_price || p.price)}</div>
                    {p.sale_price ? <div className="text-[10px] text-slate-500 line-through">{formatLKR(p.price)}</div> : null}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                      {p.stock_status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-slate-300">{p.total_sales}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <a
                        href={`${API_BASE}/api/v1/products/${p.slug}/spec-sheet?v=${Date.now()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-glass rounded-lg p-2 text-emerald-300"
                        title={p.spec_sheet_path ? "Preview Original Uploaded PDF Datasheet" : "Preview Auto-Generated Spec Sheet PDF"}
                      >
                        <FileText className="h-3.5 w-3.5" />
                      </a>
                      <button type="button" onClick={() => { setSpecFeedback(null); setEditing(p); }} className="btn-glass rounded-lg p-2 text-amber-300" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => handleDelete(p.id, p.name)} className="btn-glass rounded-lg p-2 text-rose-400" title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleSave} className="glass-strong w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl font-bold text-white">
                {editing.id ? "Edit Product" : "Add New Product"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1">Product Title *</label>
                <input required value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">SKU</label>
                <input value={editing.sku || ""} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white font-mono" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Category</label>
                <select value={editing.category_id || ""} onChange={(e) => setEditing({ ...editing, category_id: Number(e.target.value) || null })} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2.5 text-white">
                  <option value="">Select Category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Retail Price (LKR) *</label>
                <input required type="number" step="0.01" value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white font-mono" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Sale Price (LKR, optional)</label>
                <input type="number" step="0.01" value={editing.sale_price ?? ""} onChange={(e) => setEditing({ ...editing, sale_price: e.target.value ? Number(e.target.value) : null })} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white font-mono" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Stock Status</label>
                <select value={editing.stock_status || "instock"} onChange={(e) => setEditing({ ...editing, stock_status: e.target.value })} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2.5 text-white">
                  <option value="instock">In Stock</option>
                  <option value="onbackorder">Available on Order</option>
                  <option value="outofstock">Out of Stock</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Warranty</label>
                <input value={editing.warranty || ""} onChange={(e) => setEditing({ ...editing, warranty: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white" />
              </div>

              {/* Image Upload */}
              <div>
                <label className="text-slate-400 block mb-1">Product Image Upload</label>
                <label className="btn-glass rounded-xl px-3 py-2.5 flex items-center gap-2 cursor-pointer">
                  <Upload className="h-4 w-4 text-amber-400" />
                  <span>{editing.primary_image ? "Replace Image" : "Upload JPG / PNG / WebP"}</span>
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0])} />
                </label>
              </div>

              {/* Custom Spec PDF Upload (for existing products) */}
              {editing.id && (
                <div className="sm:col-span-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white flex items-center gap-2">
                        <FileText className="h-4 w-4 text-emerald-400" />
                        Custom Technical Spec Sheet (PDF)
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {editing.spec_sheet_path
                          ? "Serving your original uploaded PDF datasheet on the storefront."
                          : "No custom PDF uploaded yet — storefront auto-generates a datasheet from specifications."}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase border ${
                        editing.spec_sheet_path
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                          : "border-white/15 bg-white/5 text-slate-400"
                      }`}
                    >
                      {editing.spec_sheet_path ? "Original PDF Active" : "Auto-Generated"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="btn-glass rounded-xl px-3.5 py-2 inline-flex items-center gap-2 cursor-pointer text-emerald-300">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadingSpec
                          ? "Uploading PDF..."
                          : editing.spec_sheet_path
                            ? "Replace Datasheet PDF"
                            : "Upload Original Datasheet PDF"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        disabled={uploadingSpec}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadSpecPdf(editing.id!, f);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    {editing.slug && (
                      <a
                        href={`${API_BASE}/api/v1/products/${editing.slug}/spec-sheet?v=${Date.now()}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-glass rounded-xl px-3 py-2 inline-flex items-center gap-1.5 text-cyan-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Preview Live PDF
                      </a>
                    )}

                    {editing.spec_sheet_path && (
                      <button
                        type="button"
                        disabled={uploadingSpec}
                        onClick={() => handleDeleteSpecPdf(editing.id!)}
                        className="btn-glass rounded-xl px-3 py-2 inline-flex items-center gap-1.5 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove Custom PDF
                      </button>
                    )}
                  </div>

                  {specFeedback && (
                    <div
                      className={`rounded-xl px-3 py-2 text-[11px] flex items-center gap-2 border ${
                        specFeedback.type === "ok"
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {specFeedback.type === "ok" && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      <span>{specFeedback.text}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1">Short Description</label>
                <textarea rows={2} value={editing.short_description || ""} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" />
              </div>

              {/* Dynamic Specifications Editor */}
              <div className="sm:col-span-2 space-y-2 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Technical Specifications (for Datasheet &amp; Compare)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        specifications: [...(editing.specifications || []), { group: "Electrical", label: "", value: "" }],
                      })
                    }
                    className="text-amber-400 hover:underline text-xs"
                  >
                    + Add Spec Row
                  </button>
                </div>
                {(editing.specifications || []).map((s, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input value={s.group} placeholder="Group" onChange={(e) => {
                      const next = [...(editing.specifications || [])];
                      next[idx] = { ...s, group: e.target.value };
                      setEditing({ ...editing, specifications: next });
                    }} className="col-span-3 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-white" />
                    <input value={s.label} placeholder="Label (e.g. Efficiency)" onChange={(e) => {
                      const next = [...(editing.specifications || [])];
                      next[idx] = { ...s, label: e.target.value };
                      setEditing({ ...editing, specifications: next });
                    }} className="col-span-4 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-white" />
                    <input value={s.value} placeholder="Value (e.g. 98.5%)" onChange={(e) => {
                      const next = [...(editing.specifications || [])];
                      next[idx] = { ...s, value: e.target.value };
                      setEditing({ ...editing, specifications: next });
                    }} className="col-span-4 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-white" />
                    <button type="button" onClick={() => setEditing({ ...editing, specifications: (editing.specifications || []).filter((_, i) => i !== idx) })} className="col-span-1 text-rose-400">×</button>
                  </div>
                ))}
              </div>

              <div className="sm:col-span-2 flex items-center gap-6">
                <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                  <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} className="accent-emerald-400" />
                  Published / Active on Storefront
                </label>
                <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                  <input type="checkbox" checked={!!editing.is_featured} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} className="accent-amber-400" />
                  Featured Carousel
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="btn-glass rounded-xl px-4 py-2 text-xs">Cancel</button>
              <button type="submit" disabled={saving} className="btn-energy rounded-xl px-5 py-2 text-xs">
                {saving ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
