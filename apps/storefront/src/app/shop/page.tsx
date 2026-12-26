"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  ChevronDown,
  Search,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { apiFetch, formatShortLKR } from "@/lib/api";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types";

interface FacetOption {
  slug?: string;
  name?: string;
  value?: string;
  count: number;
}

interface CatalogResponse {
  data: Product[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  facets: {
    categories: FacetOption[];
    brands: FacetOption[];
    topology: FacetOption[];
    capacity_kva: FacetOption[];
    voltage: FacetOption[];
    capacity_ah: FacetOption[];
    phase: FacetOption[];
    application: FacetOption[];
    stock_status: FacetOption[];
    price_range: { min: number; max: number };
  };
}

function FilterAccordion({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/10 py-3.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left text-xs font-mono uppercase tracking-wider text-slate-200 hover:text-amber-400 transition"
      >
        <span>{title}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-3 space-y-1.5">{children}</div>}
    </div>
  );
}

function ShopCatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [resp, setResp] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get("max_price") || "");

  const queryStr = searchParams.toString();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<CatalogResponse>(`/products?${queryStr}`, {
        revalidate: false,
      });
      setResp(data);
    } catch {
      setResp(null);
    } finally {
      setLoading(false);
    }
  }, [queryStr]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const getMulti = (key: string): string[] => {
    const raw = searchParams.get(key);
    return raw ? raw.split(",").filter(Boolean) : [];
  };

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    next.delete("page");
    router.push(`/shop?${next.toString()}`, { scroll: false });
  };

  const toggleMulti = (key: string, val: string) => {
    const current = getMulti(key);
    const updated = current.includes(val)
      ? current.filter((x) => x !== val)
      : [...current, val];
    updateParam(key, updated.length ? updated.join(",") : null);
  };

  const clearAll = () => {
    setSearchInput("");
    setMaxPriceInput("");
    router.push("/shop", { scroll: false });
  };

  // Collect active filter pills for ATG-style active chip bar
  const activePills: Array<{ key: string; value: string; label: string }> = [];
  const multiKeys: Array<[string, string]> = [
    ["category", "Category"],
    ["brand", "Brand"],
    ["topology", "Topology"],
    ["capacity_kva", "Capacity"],
    ["voltage", "Voltage"],
    ["capacity_ah", "Battery Ah"],
    ["phase", "Phase"],
    ["application", "Application"],
    ["stock_status", "Availability"],
  ];
  for (const [k, label] of multiKeys) {
    for (const v of getMulti(k)) {
      activePills.push({ key: k, value: v, label: `${label}: ${v}` });
    }
  }
  if (searchParams.get("q")) {
    activePills.push({ key: "q", value: searchParams.get("q")!, label: `Search: "${searchParams.get("q")}"` });
  }
  if (searchParams.get("max_price")) {
    activePills.push({
      key: "max_price",
      value: searchParams.get("max_price")!,
      label: `Max: ${formatShortLKR(searchParams.get("max_price"))}`,
    });
  }

  const facets = resp?.facets;

  const renderSidebar = () => (
    <div className="space-y-1">
      {/* Search inside catalog */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateParam("q", searchInput.trim() || null);
        }}
        className="relative mb-3"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Filter by model or SKU..."
          className="w-full rounded-xl border border-white/10 bg-white/[0.05] pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
        />
      </form>

      {/* Categories */}
      {facets?.categories?.length ? (
        <FilterAccordion title="Product Category" defaultOpen>
          {facets.categories.map((c) => {
            const val = c.slug || "";
            const checked = getMulti("category").includes(val);
            return (
              <label key={val} className="flex items-center justify-between gap-2 cursor-pointer py-1 text-xs text-slate-300 hover:text-white">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMulti("category", val)}
                    className="h-3.5 w-3.5 rounded accent-amber-400"
                  />
                  <span>{c.name}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">{c.count}</span>
              </label>
            );
          })}
        </FilterAccordion>
      ) : null}

      {/* Topology / System Architecture */}
      {facets?.topology?.length ? (
        <FilterAccordion title="Power Architecture / Type" defaultOpen>
          {facets.topology.map((f) => {
            const val = f.value || "";
            const checked = getMulti("topology").includes(val);
            return (
              <label key={val} className="flex items-center justify-between gap-2 cursor-pointer py-1 text-xs text-slate-300 hover:text-white">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMulti("topology", val)}
                    className="h-3.5 w-3.5 rounded accent-amber-400"
                  />
                  <span>{val}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">{f.count}</span>
              </label>
            );
          })}
        </FilterAccordion>
      ) : null}

      {/* Capacity kVA */}
      {facets?.capacity_kva?.length ? (
        <FilterAccordion title="Rated Capacity (kVA)" defaultOpen>
          <div className="flex flex-wrap gap-1.5">
            {facets.capacity_kva.map((f) => {
              const val = f.value || "";
              const active = getMulti("capacity_kva").includes(val);
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => toggleMulti("capacity_kva", val)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition ${
                    active
                      ? "border-amber-400 bg-amber-400/20 text-amber-200 font-bold"
                      : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25"
                  }`}
                >
                  {val} ({f.count})
                </button>
              );
            })}
          </div>
        </FilterAccordion>
      ) : null}

      {/* Battery Capacity Ah & Voltage */}
      {facets?.capacity_ah?.length ? (
        <FilterAccordion title="Battery Capacity (Ah)" defaultOpen={false}>
          <div className="flex flex-wrap gap-1.5">
            {facets.capacity_ah.map((f) => {
              const val = f.value || "";
              const active = getMulti("capacity_ah").includes(val);
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => toggleMulti("capacity_ah", val)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition ${
                    active
                      ? "border-emerald-400 bg-emerald-400/20 text-emerald-200 font-bold"
                      : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25"
                  }`}
                >
                  {val} ({f.count})
                </button>
              );
            })}
          </div>
        </FilterAccordion>
      ) : null}

      {/* Brands */}
      {facets?.brands?.length ? (
        <FilterAccordion title="Brand" defaultOpen>
          {facets.brands.map((b) => {
            const val = b.slug || "";
            const checked = getMulti("brand").includes(val);
            return (
              <label key={val} className="flex items-center justify-between gap-2 cursor-pointer py-1 text-xs text-slate-300 hover:text-white">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMulti("brand", val)}
                    className="h-3.5 w-3.5 rounded accent-amber-400"
                  />
                  <span>{b.name}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">{b.count}</span>
              </label>
            );
          })}
        </FilterAccordion>
      ) : null}

      {/* Application */}
      {facets?.application?.length ? (
        <FilterAccordion title="Application Sector" defaultOpen={false}>
          {facets.application.map((f) => {
            const val = f.value || "";
            const checked = getMulti("application").includes(val);
            return (
              <label key={val} className="flex items-center justify-between gap-2 cursor-pointer py-1 text-xs text-slate-300 hover:text-white">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMulti("application", val)}
                    className="h-3.5 w-3.5 rounded accent-amber-400"
                  />
                  <span>{val}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">{f.count}</span>
              </label>
            );
          })}
        </FilterAccordion>
      ) : null}

      {/* Price Range Slider (LKR) */}
      <FilterAccordion title="Max Retail Price (LKR)" defaultOpen>
        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>LKR 0</span>
            <span className="text-amber-400 font-bold">
              {maxPriceInput ? formatShortLKR(maxPriceInput) : formatShortLKR(facets?.price_range.max || 400000)}
            </span>
          </div>
          <input
            type="range"
            min={5000}
            max={Math.max(400000, facets?.price_range.max || 400000)}
            step={5000}
            value={maxPriceInput || facets?.price_range.max || 400000}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            onMouseUp={() => updateParam("max_price", maxPriceInput || null)}
            onTouchEnd={() => updateParam("max_price", maxPriceInput || null)}
            className="w-full accent-amber-400"
          />
        </div>
      </FilterAccordion>

      {/* Availability */}
      <FilterAccordion title="Availability" defaultOpen={false}>
        {[
          { value: "instock", label: "In Stock (Ready Dispatch)" },
          { value: "onbackorder", label: "Available on Order" },
        ].map((st) => (
          <label key={st.value} className="flex items-center gap-2.5 cursor-pointer py-1 text-xs text-slate-300 hover:text-white">
            <input
              type="checkbox"
              checked={getMulti("stock_status").includes(st.value)}
              onChange={() => toggleMulti("stock_status", st.value)}
              className="h-3.5 w-3.5 rounded accent-emerald-400"
            />
            <span>{st.label}</span>
          </label>
        ))}
      </FilterAccordion>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-8 sm:py-12">
      {/* Page Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-2">
            Technical Product Finder
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Power Equipment Catalog
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Filter by topology, kVA rating, battery capacity, brand, or sector. All retail prices displayed in Sri Lankan Rupees (LKR) with downloadable technical datasheets.
          </p>
        </div>
        <div className="font-mono text-xs text-slate-300 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 self-start md:self-auto">
          Showing <strong className="text-amber-400">{resp?.meta.total ?? 0}</strong> engineering systems
        </div>
      </div>

      {/* Main Split Layout: Sticky Sidebar + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Desktop Faceted Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 glass-panel rounded-3xl p-5 max-h-[calc(100vh-7rem)] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="flex items-center gap-2 font-display text-sm font-bold text-white">
              <SlidersHorizontal className="h-4 w-4 text-amber-400" />
              Technical Filters
            </span>
            {activePills.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>
          {renderSidebar()}
        </aside>

        {/* Product Results Column */}
        <div className="lg:col-span-9 space-y-5">
          {/* Toolbar */}
          <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                Filters {activePills.length > 0 ? `(${activePills.length})` : ""}
              </button>
              <span className="text-xs text-slate-400">
                <strong className="text-white">{resp?.meta.total ?? 0}</strong> matching models
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={searchParams.get("sort") || "featured"}
                onChange={(e) => updateParam("sort", e.target.value)}
                className="rounded-xl border border-white/10 bg-[#0a1226] px-3 py-2 text-xs text-white focus:border-amber-400/50 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="popular">Sort: Best Selling</option>
                <option value="price_asc">Price: Low to High (LKR)</option>
                <option value="price_desc">Price: High to Low (LKR)</option>
                <option value="name_asc">Name: A – Z</option>
              </select>

              <div className="flex items-center rounded-xl border border-white/10 bg-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  className={`rounded-lg p-1.5 transition ${
                    view === "grid" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  className={`rounded-lg p-1.5 transition ${
                    view === "list" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Pills (ATG Style) */}
          {activePills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activePills.map((pill) => (
                <button
                  key={`${pill.key}-${pill.value}`}
                  type="button"
                  onClick={() => {
                    if (pill.key === "q" || pill.key === "max_price") {
                      if (pill.key === "q") setSearchInput("");
                      if (pill.key === "max_price") setMaxPriceInput("");
                      updateParam(pill.key, null);
                    } else {
                      toggleMulti(pill.key, pill.value);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-200 hover:bg-amber-400/25 transition"
                >
                  <span>{pill.label}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-slate-400 hover:text-white px-2 py-1"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Product Grid / List */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-400">
              <Loader2 className="h-8 w-8 animate-spin text-amber-400 mb-3" />
              <span className="text-sm">Loading power systems...</span>
            </div>
          ) : !resp?.data.length ? (
            <div className="glass-panel rounded-3xl py-20 px-6 text-center">
              <p className="font-display text-lg font-bold text-white">No systems match these filters</p>
              <p className="mt-2 text-sm text-slate-400">
                Try relaxing a technical constraint or resetting all active filters.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 btn-energy rounded-xl px-5 py-2.5 text-sm"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div
              className={
                view === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                  : "space-y-4"
              }
            >
              {resp.data.map((product) => (
                <ProductCard key={product.id} product={product} view={view} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {resp && resp.meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              {Array.from({ length: resp.meta.last_page }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams.toString());
                    next.set("page", String(pg));
                    router.push(`/shop?${next.toString()}`);
                  }}
                  className={`h-10 min-w-10 rounded-xl px-3 text-xs font-mono font-bold transition ${
                    pg === resp.meta.current_page
                      ? "btn-energy"
                      : "glass-panel text-slate-300 hover:border-amber-400/50"
                  }`}
                >
                  {pg}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[85] flex lg:hidden">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 w-[88%] max-w-sm glass-strong h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
              <span className="font-display text-base font-bold text-white">Technical Filters</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-xl p-1.5 bg-white/10 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebar()}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-5 w-full btn-energy rounded-xl py-3 text-sm"
            >
              Apply Filters ({resp?.meta.total ?? 0})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-32 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
        </div>
      }
    >
      <ShopCatalogInner />
    </Suspense>
  );
}
