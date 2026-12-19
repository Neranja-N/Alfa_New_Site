import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Lock,
  Package,
  RefreshCw,
  Search,
  Share2,
  Sliders,
  Tag,
} from "lucide-react";
import { Link } from "react-router-dom";
import { adminFetch, formatLKR } from "../lib/api";

interface FeedSettings {
  feed_enabled: boolean;
  storefront_url: string;
  default_brand: string;
  currency: string;
  condition: "new" | "refurbished" | "used";
  id_source: "sku" | "legacy_wp_id" | "id";
  include_out_of_stock: boolean;
  require_image: boolean;
  require_price: boolean;
  default_stock_quantity: number;
  default_google_category: string;
  default_fb_category: string;
  excluded_category_ids: number[];
  excluded_product_ids: number[];
  category_mappings: Record<string, { google_category?: string; fb_category?: string }>;
  protect_with_token: boolean;
  feed_token: string;
  append_utm: boolean;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

interface FeedProduct {
  product_id: number;
  sku: string | null;
  slug: string;
  id: string;
  title: string;
  link: string;
  image_link: string;
  brand: string;
  availability: string;
  stock_status: string;
  manage_stock: boolean;
  stock_quantity: number;
  inventory: number;
  price_numeric: number;
  sale_price_numeric: number | null;
  price: string;
  sale_price: string | null;
  product_type: string;
  category_id: number | null;
  is_excluded: boolean;
  is_category_excluded: boolean;
  will_sync: boolean;
  issues: string[];
  updated_at?: string;
}

interface FeedCategory {
  id: number;
  name: string;
  slug: string;
  products_count: number;
  excluded: boolean;
  google_category: string;
  fb_category: string;
}

interface LastFetch {
  last_fetched_at?: string;
  last_format?: string;
  last_item_count?: number;
  last_ip?: string;
  last_user_agent?: string;
  total_fetches?: number;
}

interface OverviewPayload {
  settings: FeedSettings;
  can_manage_settings?: boolean;
  urls: { xml: string; csv: string; xml_public: string; csv_public: string };
  stats: {
    total_products: number;
    synced_count: number;
    in_stock_count: number;
    out_of_stock_count: number;
    sale_count: number;
    excluded_count: number;
    issue_count: number;
    last_fetch: LastFetch | null;
  };
  categories: FeedCategory[];
  products: FeedProduct[];
}

export function MetaCatalogPage() {
  const [tab, setTab] = useState<"products" | "categories" | "settings" | "guide">("products");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [form, setForm] = useState<FeedSettings | null>(null);
  const [categories, setCategories] = useState<FeedCategory[]>([]);
  const [msg, setMsg] = useState<{ text: string; tone: "ok" | "err" } | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "synced" | "excluded" | "in_stock" | "out_of_stock" | "sale" | "issues">("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<OverviewPayload>("/admin/meta-feed");
      setData(res);
      setForm(res.settings);
      setCategories(res.categories);
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : "Failed to load Meta Catalog feed.", tone: "err" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const flash = (text: string, tone: "ok" | "err" = "ok") => {
    setMsg({ text, tone });
    setTimeout(() => setMsg((prev) => (prev?.text === text ? null : prev)), 5000);
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      flash("Feed URL copied to clipboard.");
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      flash("Could not copy automatically — please copy the URL manually.", "err");
    }
  };

  const handleToggleProduct = async (productId: number) => {
    setTogglingId(productId);
    try {
      const res = await adminFetch<{ message: string }>(`/admin/meta-feed/toggle-product/${productId}`, {
        method: "POST",
      });
      flash(res.message);
      await load();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Failed to update product.", "err");
    } finally {
      setTogglingId(null);
    }
  };

  const handleBulk = async (action: "include_all" | "exclude_out_of_stock" | "include_ids" | "exclude_ids") => {
    if ((action === "include_ids" || action === "exclude_ids") && selectedIds.length === 0) return;
    setSaving(true);
    try {
      const res = await adminFetch<{ message: string }>("/admin/meta-feed/bulk-toggle", {
        method: "POST",
        body: JSON.stringify({ action, product_ids: selectedIds }),
      });
      setSelectedIds([]);
      flash(res.message);
      await load();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Bulk action failed.", "err");
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async (override?: Partial<FeedSettings>) => {
    if (!form) return;
    setSaving(true);
    try {
      const catMappings: Record<string, { google_category: string; fb_category: string }> = {};
      const excludedCatIds: number[] = [];
      categories.forEach((c) => {
        if (c.excluded) excludedCatIds.push(c.id);
        if (c.google_category.trim() || c.fb_category.trim()) {
          catMappings[String(c.id)] = {
            google_category: c.google_category.trim(),
            fb_category: c.fb_category.trim(),
          };
        }
      });

      const payload: FeedSettings = {
        ...form,
        excluded_category_ids: excludedCatIds,
        category_mappings: catMappings,
        ...override,
      };

      const res = await adminFetch<{ message: string }>("/admin/meta-feed/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      flash(res.message);
      await load();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save settings.", "err");
    } finally {
      setSaving(false);
    }
  };

  const regenerateToken = async () => {
    setSaving(true);
    try {
      const res = await adminFetch<{ message: string }>("/admin/meta-feed/regenerate-token", {
        method: "POST",
      });
      flash(res.message);
      await load();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not regenerate token.", "err");
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.products.filter((item) => {
      if (q && !item.title.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q) && !(item.sku || "").toLowerCase().includes(q) && !item.product_type.toLowerCase().includes(q)) {
        return false;
      }
      if (filter === "synced") return item.will_sync;
      if (filter === "excluded") return item.is_excluded || item.is_category_excluded;
      if (filter === "in_stock") return item.availability === "in stock";
      if (filter === "out_of_stock") return item.availability === "out of stock";
      if (filter === "sale") return Boolean(item.sale_price);
      if (filter === "issues") return item.issues.length > 0;
      return true;
    });
  }, [data, search, filter]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length && filteredProducts.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map((p) => p.product_id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  if (loading && !data) {
    return (
      <div className="glass rounded-3xl p-10 text-center text-sm text-slate-400">
        Loading Meta / Facebook Catalog Feed controller...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400 mb-1">
            <Share2 className="h-3.5 w-3.5" /> Meta Commerce Manager Integration
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Facebook &amp; Instagram Scheduled Feed
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Full control over which products, live stock quantities, and LKR prices sync automatically with Meta Commerce Manager (replaces the WooCommerce Facebook plugin).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {form && (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSettings({ feed_enabled: !form.feed_enabled })}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold border inline-flex items-center gap-2 transition ${
                form.feed_enabled
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                  : "border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${form.feed_enabled ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`} />
              {form.feed_enabled ? "Feed LIVE" : "Feed PAUSED"}
            </button>
          )}
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {msg && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between ${
            msg.tone === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/30 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{msg.text}</span>
          <button type="button" onClick={() => setMsg(null)} className="ml-3 text-base leading-none">×</button>
        </div>
      )}

      {/* KPI Summary Strip */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {[
            { label: "Synced to Meta", value: `${data.stats.synced_count} / ${data.stats.total_products}`, tone: "text-emerald-300" },
            { label: "In Stock", value: String(data.stats.in_stock_count), tone: "text-cyan-300" },
            { label: "Out of Stock", value: String(data.stats.out_of_stock_count), tone: "text-amber-300" },
            { label: "On Sale (LKR)", value: String(data.stats.sale_count), tone: "text-purple-300" },
            { label: "Excluded", value: String(data.stats.excluded_count), tone: "text-slate-300" },
            { label: "With Warnings", value: String(data.stats.issue_count), tone: data.stats.issue_count > 0 ? "text-rose-300" : "text-emerald-300" },
          ].map((k) => (
            <div key={k.label} className="glass rounded-2xl p-4 border border-white/10">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">{k.label}</div>
              <div className={`font-display text-2xl font-bold mt-1 ${k.tone}`}>{k.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Live Scheduled Feed URLs Panel */}
      {data && form?.storefront_url?.startsWith("http://") && !form.storefront_url.includes("localhost") && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Warning: Storefront URL uses <strong>http://</strong> instead of <strong>https://</strong>. Update it to HTTPS in Feed Rules &amp; Settings before connecting Meta Commerce Manager.
          </span>
        </div>
      )}
      {data && (
        <div className="glass rounded-3xl p-5 border border-cyan-400/20 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">Your Live Scheduled Feed URLs</h2>
              <p className="text-[11px] text-slate-400">
                Paste either URL into Meta Commerce Manager → Data Sources → Scheduled Feed (set to <strong className="text-slate-200">Hourly</strong>).
              </p>
            </div>
            {data.stats.last_fetch?.last_fetched_at ? (
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-mono text-emerald-200">
                Last Sync: {new Date(data.stats.last_fetch.last_fetched_at).toLocaleString()} • {data.stats.last_fetch.last_format} ({data.stats.last_fetch.last_item_count} items)
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-mono text-slate-400">
                Awaiting first Meta crawl
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* XML Feed */}
            <div className="rounded-2xl border border-white/10 bg-[#050916] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300 font-bold">
                  XML Feed (Recommended for Meta)
                </span>
                {form?.protect_with_token && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-300">
                    <Lock className="h-3 w-3" /> Token Protected
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={data.urls.xml}
                  className="flex-1 min-w-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 font-mono text-[11px] text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => copyText("xml", data.urls.xml)}
                  className="btn-energy rounded-lg px-3 py-2 text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
                >
                  {copiedKey === "xml" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "xml" ? "Copied" : "Copy"}
                </button>
                <a
                  href={data.urls.xml}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass rounded-lg px-2.5 py-2 text-[11px] inline-flex items-center gap-1 shrink-0"
                  title="Preview XML"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* CSV Feed */}
            <div className="rounded-2xl border border-white/10 bg-[#050916] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                  CSV Feed (Excel / Alternate Format)
                </span>
                <span className="text-[10px] font-mono text-slate-400">UTF-8 • LKR</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={data.urls.csv}
                  className="flex-1 min-w-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 font-mono text-[11px] text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => copyText("csv", data.urls.csv)}
                  className="btn-glass rounded-lg px-3 py-2 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  {copiedKey === "csv" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "csv" ? "Copied" : "Copy"}
                </button>
                <a
                  href={data.urls.csv}
                  download="alfa-meta-catalog.csv"
                  className="btn-glass rounded-lg px-2.5 py-2 text-[11px] inline-flex items-center gap-1 shrink-0"
                  title="Download CSV"
                >
                  <Download className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "products", label: "Products & Stock Sync", icon: Package },
          { id: "categories", label: "Categories & Mapping", icon: Layers },
          { id: "settings", label: "Feed Rules & Settings", icon: Sliders },
          { id: "guide", label: "Meta Setup Guide", icon: BookOpen },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 transition ${
              tab === t.id ? "btn-energy" : "btn-glass"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      <div className="glass rounded-3xl p-5">
        {/* ================= PRODUCTS & STOCK SYNC ================= */}
        {tab === "products" && data && (
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product, SKU, Meta ID, or category..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "synced", label: "Synced" },
                  { id: "excluded", label: "Excluded" },
                  { id: "in_stock", label: "In Stock" },
                  { id: "out_of_stock", label: "Out of Stock" },
                  { id: "sale", label: "On Sale" },
                  { id: "issues", label: `Warnings (${data.stats.issue_count})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id as typeof filter)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                      filter === f.id
                        ? "bg-amber-400/20 text-amber-300 border border-amber-400/40"
                        : "bg-white/5 text-slate-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bulk Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleBulk("include_all")}
                  className="btn-glass rounded-lg px-3 py-1.5 text-[11px] font-semibold text-emerald-300"
                >
                  Include All Products
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleBulk("exclude_out_of_stock")}
                  className="btn-glass rounded-lg px-3 py-1.5 text-[11px] font-semibold text-amber-300"
                >
                  Exclude Out-of-Stock
                </button>
                {selectedIds.length > 0 && (
                  <>
                    <span className="text-slate-500">|</span>
                    <span className="font-mono text-[11px] text-white">{selectedIds.length} selected:</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleBulk("include_ids")}
                      className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
                    >
                      Include Selected
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleBulk("exclude_ids")}
                      className="rounded-lg bg-rose-500/20 border border-rose-400/40 px-2.5 py-1 text-[11px] font-semibold text-rose-200"
                    >
                      Exclude Selected
                    </button>
                  </>
                )}
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Showing {filteredProducts.length} product(s)
              </span>
            </div>

            {/* Product Sync Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-slate-400 font-mono text-[10px] uppercase">
                  <tr>
                    <th className="py-3 pr-2 w-8">
                      <input
                        type="checkbox"
                        checked={filteredProducts.length > 0 && selectedIds.length === filteredProducts.length}
                        onChange={toggleSelectAll}
                        className="accent-amber-400"
                      />
                    </th>
                    <th className="py-3 pr-3">Product &amp; Meta ID</th>
                    <th className="py-3 pr-3">Price (LKR)</th>
                    <th className="py-3 pr-3">Live Stock &amp; Qty</th>
                    <th className="py-3 pr-3">Diagnostics</th>
                    <th className="py-3 pr-3">Sync Status</th>
                    <th className="py-3 text-right">Include</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredProducts.map((p) => (
                    <tr key={p.product_id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-2 align-top">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.product_id)}
                          onChange={() => toggleSelectOne(p.product_id)}
                          className="accent-amber-400 mt-1"
                        />
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-start gap-3">
                          <div className="h-11 w-11 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
                            {p.image_link ? (
                              <img src={p.image_link} alt={p.title} className="h-full w-full object-contain" />
                            ) : (
                              <Package className="h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-white line-clamp-1">{p.title}</div>
                            <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                              ID: <span className="text-amber-300">{p.id}</span> • {p.product_type || "Uncategorized"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 font-mono whitespace-nowrap">
                        {p.sale_price_numeric ? (
                          <div>
                            <div className="font-bold text-emerald-300">{formatLKR(p.sale_price_numeric)}</div>
                            <div className="text-[10px] line-through text-slate-500">{formatLKR(p.price_numeric)}</div>
                          </div>
                        ) : (
                          <div className="font-semibold text-white">{formatLKR(p.price_numeric)}</div>
                        )}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            p.availability === "in stock"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : p.availability === "available for order"
                                ? "bg-cyan-500/15 text-cyan-300"
                                : "bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {p.availability}
                        </span>
                        <div className="font-mono text-[10px] text-slate-400 mt-1">
                          Feed qty: <strong className="text-slate-200">{p.inventory}</strong>{" "}
                          {p.manage_stock ? "(tracked)" : "(default)"}
                        </div>
                      </td>
                      <td className="py-3 pr-3 max-w-[240px]">
                        {p.issues.length === 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                          </span>
                        ) : (
                          <div className="space-y-1">
                            {p.issues.map((iss) => (
                              <div key={iss} className="inline-flex items-start gap-1 text-[10px] text-amber-300 leading-tight">
                                <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
                                <span>{iss}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        {p.will_sync ? (
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
                            SYNCING
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 font-mono text-[10px] text-slate-300">
                            {p.is_category_excluded
                              ? "CAT EXCLUDED"
                              : p.is_excluded
                                ? "EXCLUDED"
                                : !form?.feed_enabled
                                  ? "FEED PAUSED"
                                  : "BLOCKED BY RULE"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={togglingId === p.product_id || p.is_category_excluded}
                            onClick={() => handleToggleProduct(p.product_id)}
                            title={p.is_category_excluded ? "Category is excluded" : p.is_excluded ? "Include in feed" : "Exclude from feed"}
                            className={`relative h-6 w-11 rounded-full transition cursor-pointer disabled:opacity-40 ${
                              !p.is_excluded && !p.is_category_excluded ? "bg-emerald-500" : "bg-slate-700"
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                                !p.is_excluded && !p.is_category_excluded ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                          <Link
                            to="/products"
                            className="text-[10px] text-cyan-300 hover:underline"
                            title="Edit price/stock in Products Pro"
                          >
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        No products match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= CATEGORIES & MAPPING ================= */}
        {tab === "categories" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-white">Category Sync &amp; Taxonomy Mapping</h2>
                <p className="text-xs text-slate-400">
                  Exclude whole categories from Facebook Catalog or map each category to a specific Google / Meta product category string.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveSettings()}
                className="btn-energy rounded-xl px-5 py-2.5 text-xs font-bold shrink-0"
              >
                {saving ? "Saving..." : "Save Category Rules"}
              </button>
            </div>

            <div className="space-y-3">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center text-xs"
                >
                  <div className="lg:col-span-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setCategories((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, excluded: !c.excluded } : c))
                        )
                      }
                      className={`relative h-6 w-11 rounded-full shrink-0 transition cursor-pointer ${
                        !cat.excluded ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                          !cat.excluded ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                    <div>
                      <div className="font-bold text-white">{cat.name}</div>
                      <div className="font-mono text-[10px] text-slate-400">
                        {cat.products_count} product(s) • {cat.excluded ? "Excluded" : "Syncing"}
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-5">
                    <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                      Google Product Category (Optional Override)
                    </label>
                    <input
                      value={cat.google_category}
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, google_category: e.target.value } : c))
                        )
                      }
                      placeholder={form?.default_google_category || "Electronics > Power > UPS"}
                      className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                      FB Product Category (Optional Override)
                    </label>
                    <input
                      value={cat.fb_category}
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, fb_category: e.target.value } : c))
                        )
                      }
                      placeholder={form?.default_fb_category || "electronics > power protection & backup"}
                      className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= FEED RULES & SETTINGS ================= */}
        {tab === "settings" && form && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSettings();
            }}
            className="space-y-6 text-xs"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">Storefront Base URL</label>
                <input
                  required
                  type="url"
                  value={form.storefront_url}
                  onChange={(e) => setForm({ ...form, storefront_url: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">Default Brand</label>
                <input
                  required
                  value={form.default_brand}
                  onChange={(e) => setForm({ ...form, default_brand: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">Currency Code</label>
                <input
                  required
                  maxLength={3}
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white font-mono uppercase"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">Condition</label>
                <select
                  value={form.condition}
                  onChange={(e) => setForm({ ...form, condition: e.target.value as FeedSettings["condition"] })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white"
                >
                  <option value="new">New</option>
                  <option value="refurbished">Refurbished</option>
                  <option value="used">Used</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">Meta Item ID Source</label>
                <select
                  value={form.id_source}
                  onChange={(e) => setForm({ ...form, id_source: e.target.value as FeedSettings["id_source"] })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white"
                >
                  <option value="legacy_wp_id">Legacy WordPress ID (Match Old FB Catalog)</option>
                  <option value="sku">SKU (Fallback: ALFA-ID)</option>
                  <option value="id">Numeric ID (ALFA-ID)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
                  Default Stock Qty (Unmanaged Items)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={form.default_stock_quantity}
                  onChange={(e) => setForm({ ...form, default_stock_quantity: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
                  Default Google Product Category
                </label>
                <input
                  value={form.default_google_category}
                  onChange={(e) => setForm({ ...form, default_google_category: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
                  Default Facebook Product Category
                </label>
                <input
                  value={form.default_fb_category}
                  onChange={(e) => setForm({ ...form, default_fb_category: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2.5 text-white"
                />
              </div>
            </div>

            {/* Quality & Security Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {[
                {
                  key: "include_out_of_stock" as const,
                  title: "Include Out-of-Stock Products",
                  desc: "Recommended ON so Meta updates sold-out items to 'out of stock' automatically instead of leaving stale listings.",
                },
                {
                  key: "require_image" as const,
                  title: "Require Primary Image",
                  desc: "Automatically skips products missing an image so Meta diagnostics stay clean.",
                },
                {
                  key: "require_price" as const,
                  title: "Require Valid Price (> 0 LKR)",
                  desc: "Prevents zero-priced drafts from triggering Commerce Manager rejection errors.",
                },
                {
                  key: "append_utm" as const,
                  title: "Append UTM Campaign Parameters",
                  desc: "Tracks visitors clicking from Facebook Catalog back into your storefront analytics.",
                },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 cursor-pointer"
                >
                  <div>
                    <div className="font-bold text-white">{toggle.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{toggle.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(form[toggle.key])}
                    onChange={(e) => setForm({ ...form, [toggle.key]: e.target.checked })}
                    className="h-4 w-4 accent-amber-400 mt-1 shrink-0"
                  />
                </label>
              ))}
            </div>

            {form.append_utm && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">utm_source</label>
                  <input
                    value={form.utm_source}
                    onChange={(e) => setForm({ ...form, utm_source: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">utm_medium</label>
                  <input
                    value={form.utm_medium}
                    onChange={(e) => setForm({ ...form, utm_medium: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">utm_campaign</label>
                  <input
                    value={form.utm_campaign}
                    onChange={(e) => setForm({ ...form, utm_campaign: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#050916] px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
            )}

            {/* Private Feed Token Option */}
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.05] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-bold text-white inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-cyan-300" /> Protect Feed URL with Private Token
                </div>
                <p className="text-[11px] text-slate-400">
                  Optional: requires <code className="text-cyan-300">?token=...</code> on the XML/CSV URLs so competitors cannot scrape your feed directly.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={regenerateToken}
                  disabled={saving}
                  className="btn-glass rounded-xl px-3.5 py-2 text-[11px] font-semibold"
                >
                  Regenerate Token
                </button>
                <input
                  type="checkbox"
                  checked={form.protect_with_token}
                  onChange={(e) => setForm({ ...form, protect_with_token: e.target.checked })}
                  className="h-4 w-4 accent-cyan-400"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              {data?.can_manage_settings === false ? (
                <span className="text-xs text-amber-300">
                  Read-only: requires Owner or Settings permission to save global rules.
                </span>
              ) : (
                <button type="submit" disabled={saving} className="btn-energy rounded-xl px-6 py-3 text-xs font-bold">
                  {saving ? "Saving Settings..." : "Save Feed Rules & Settings"}
                </button>
              )}
            </div>
          </form>
        )}

        {/* ================= META SETUP GUIDE ================= */}
        {tab === "guide" && data && (
          <div className="space-y-5 max-w-3xl text-xs sm:text-sm text-slate-300 leading-relaxed">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Tag className="h-5 w-5 text-amber-400" /> Connect to Meta Commerce Manager in 60 Seconds
            </h2>
            <ol className="space-y-4 list-decimal pl-5">
              <li>
                Open <strong className="text-white">Meta Business Suite → Commerce Manager</strong> (
                <a
                  href="https://business.facebook.com/commerce"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-300 underline"
                >
                  business.facebook.com/commerce
                </a>
                ) and select (or create) your Alfa Energy Tech product catalog.
              </li>
              <li>
                Go to <strong className="text-white">Catalog → Data Sources → Add Items → Data Feed</strong> and choose{" "}
                <strong className="text-white">Scheduled feed</strong>.
              </li>
              <li>
                Paste your live <strong className="text-amber-300">XML Feed URL</strong>:
                <div className="mt-2 flex items-center gap-2">
                  <code className="flex-1 rounded-xl border border-white/10 bg-[#050916] px-3 py-2 font-mono text-[11px] text-emerald-300 break-all">
                    {data.urls.xml}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText("guide-xml", data.urls.xml)}
                    className="btn-energy rounded-xl px-3 py-2 text-xs font-bold shrink-0"
                  >
                    {copiedKey === "guide-xml" ? "Copied" : "Copy"}
                  </button>
                </div>
              </li>
              <li>
                Set <strong className="text-white">Schedule</strong> to <strong className="text-white">Hourly</strong>,{" "}
                <strong className="text-white">Default Currency</strong> to <strong className="text-white">LKR (Sri Lankan Rupee)</strong>, and click{" "}
                <strong className="text-white">Upload</strong>.
              </li>
            </ol>

            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-xs text-emerald-100 space-y-1.5">
              <div className="font-bold text-white">What Syncs Automatically</div>
              <p>
                Every time you edit a product title, image, LKR price, sale price, or stock quantity inside{" "}
                <strong className="text-white">Products Pro</strong>, this feed updates immediately and Meta pulls the latest details on the next scheduled refresh — keeping Facebook Catalog, Instagram Shopping, and dynamic ads accurate automatically.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
