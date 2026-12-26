"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GitCompareArrows,
  X,
  ShoppingBag,
  FileDown,
  ArrowRight,
  Loader2,
  ArrowLeftRight,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { API_BASE, apiFetch, formatLKR, mediaUrl } from "@/lib/api";
import type { Product } from "@/types";

interface CompareResponse {
  products: Product[];
  spec_rows: Array<{
    group: string;
    label: string;
    values: Record<number, string>;
    has_diff: boolean;
  }>;
}

export default function ComparePage() {
  const compareList = useShopStore((s) => s.compareList);
  const removeCompare = useShopStore((s) => s.removeCompare);
  const clearCompare = useShopStore((s) => s.clearCompare);
  const addToCart = useShopStore((s) => s.addToCart);

  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [onlyDiffs, setOnlyDiffs] = useState(false);

  const ids = compareList.map((c) => c.id).join(",");

  useEffect(() => {
    if (!ids) {
      setData(null);
      return;
    }
    setLoading(true);
    apiFetch<CompareResponse>(`/products/compare?ids=${ids}`, { revalidate: false })
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [ids]);

  const rows = (data?.spec_rows || []).filter((r) => !onlyDiffs || r.has_diff);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-2">
            Side-by-Side Technical Matrix
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white flex items-center gap-3">
            <GitCompareArrows className="h-8 w-8 text-amber-400" />
            Compare Power Systems
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Evaluate up to 4 products side by side across kVA rating, topology, efficiency, warranty, and LKR pricing.
          </p>
        </div>

        {compareList.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyDiffs}
                onChange={(e) => setOnlyDiffs(e.target.checked)}
                className="accent-amber-400"
              />
              Highlight Differences Only
            </label>
            <button
              type="button"
              onClick={clearCompare}
              className="btn-glass rounded-xl px-4 py-2 text-xs text-rose-300"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
        </div>
      ) : !data?.products.length ? (
        <div className="glass-panel rounded-3xl py-20 px-6 text-center space-y-4">
          <GitCompareArrows className="h-12 w-12 text-slate-600 mx-auto" />
          <h2 className="font-display text-xl font-bold text-white">No Products Selected for Comparison</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Click the Compare icon on any UPS, Battery, Inverter, or Transformer card in the catalog to inspect them side by side.
          </p>
          <Link href="/shop" className="btn-energy rounded-xl px-6 py-3 text-sm inline-flex items-center gap-2">
            Explore Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="w-56 p-5 text-left align-bottom text-xs font-mono uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                  Specification
                </th>
                {data.products.map((p) => (
                  <th key={p.id} className="p-5 align-top border-l border-white/10 min-w-[230px]">
                    <div className="relative flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={() => removeCompare(p.id)}
                        className="absolute -right-2 -top-2 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-rose-500/30 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href={`/product/${p.slug}`}
                        className="h-36 w-full rounded-2xl bg-white p-3 flex items-center justify-center"
                      >
                        <img src={mediaUrl(p.primary_image)} alt={p.name} className="max-h-full max-w-full object-contain" />
                      </Link>
                      <Link
                        href={`/product/${p.slug}`}
                        className="font-display text-sm font-bold text-white text-left hover:text-amber-300 line-clamp-2"
                      >
                        {p.name}
                      </Link>
                      <div className="font-mono text-lg font-extrabold text-amber-400 text-left">
                        {formatLKR(p.effective_price)}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(p.id, 1)}
                          className="flex-1 btn-energy rounded-xl py-2 text-xs inline-flex items-center justify-center gap-1"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Add
                        </button>
                        <a
                          href={`${API_BASE}/api/v1/products/${p.slug}/spec-sheet?download=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-glass rounded-xl px-2.5 py-2 text-emerald-300"
                          title="Download PDF Spec Sheet"
                        >
                          <FileDown className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] text-sm">
              <tr>
                <td className="p-4 text-xs font-mono text-slate-400 bg-white/[0.02]">SKU / Part Code</td>
                {data.products.map((p) => (
                  <td key={p.id} className="p-4 border-l border-white/10 font-mono text-xs text-slate-200">
                    {p.sku || "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-mono text-slate-400 bg-white/[0.02]">Brand</td>
                {data.products.map((p) => (
                  <td key={p.id} className="p-4 border-l border-white/10 text-xs text-white font-semibold">
                    {p.brand?.name || "Alfa Energy"}
                  </td>
                ))}
              </tr>
              {rows.map((row) => (
                <tr
                  key={row.label}
                  className={row.has_diff ? "bg-amber-400/[0.04]" : ""}
                >
                  <td className="p-4 text-xs font-medium text-slate-300 bg-white/[0.02]">
                    <div className="flex items-center gap-1.5">
                      {row.has_diff && <ArrowLeftRight className="h-3 w-3 text-amber-400 shrink-0" />}
                      <span>{row.label}</span>
                    </div>
                  </td>
                  {data.products.map((p) => (
                    <td key={p.id} className="p-4 border-l border-white/10 font-mono text-xs text-white">
                      {row.values[p.id] || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
