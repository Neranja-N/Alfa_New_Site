"use client";

import Link from "next/link";
import { ShoppingBag, GitCompareArrows, FileDown, Check, Star } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { API_BASE, formatLKR, mediaUrl, stockLabel } from "@/lib/api";
import type { Product } from "@/types";

export function ProductCard({
  product,
  view = "grid",
}: {
  product: Product;
  view?: "grid" | "list";
}) {
  const addToCart = useShopStore((s) => s.addToCart);
  const toggleCompare = useShopStore((s) => s.toggleCompare);
  const compareList = useShopStore((s) => s.compareList);

  const isCompared = compareList.some((c) => c.id === product.id);
  const stock = stockLabel(product.stock_status);
  const topSpecs = (product.specifications || []).slice(0, view === "list" ? 5 : 3);

  const stockColor =
    stock.tone === "emerald"
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
      : stock.tone === "amber"
        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
        : "bg-rose-500/15 text-rose-300 border-rose-500/30";

  if (view === "list") {
    return (
      <article className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-stretch">
        <Link
          href={`/product/${product.slug}`}
          className="relative w-full sm:w-52 h-48 shrink-0 rounded-2xl bg-white p-4 flex items-center justify-center overflow-hidden group"
        >
          <img
            src={mediaUrl(product.primary_image)}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
          {product.discount_percent > 0 && (
            <span className="absolute left-3 top-3 rounded-lg bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
              -{product.discount_percent}%
            </span>
          )}
        </Link>

        <div className="flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              {product.category && (
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                  {product.category.name}
                </span>
              )}
              {product.sku && (
                <span className="text-[11px] font-mono text-slate-500">SKU: {product.sku}</span>
              )}
              <span className={`ml-auto rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${stockColor}`}>
                {stock.text}
              </span>
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="font-display text-lg font-bold text-white hover:text-amber-400 transition line-clamp-2"
            >
              {product.name}
            </Link>

            <div className="mt-3 flex flex-wrap gap-2">
              {topSpecs.map((s) => (
                <span
                  key={s.label}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300"
                >
                  <span className="text-slate-500">{s.label}:</span>{" "}
                  <strong className="text-white">{s.value}</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div>
              <div className="font-mono text-xl font-bold text-amber-400">
                {formatLKR(product.effective_price)}
              </div>
              {product.discount_percent > 0 && (
                <div className="font-mono text-xs text-slate-500 line-through">
                  {formatLKR(product.price)}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`${API_BASE}/api/v1/products/${product.slug}/spec-sheet?download=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass rounded-xl px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 text-slate-200"
              >
                <FileDown className="h-3.5 w-3.5 text-emerald-400" />
                Spec PDF
              </a>
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                className={`rounded-xl px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 border transition ${
                  isCompared
                    ? "border-amber-400/60 bg-amber-400/20 text-amber-200"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-amber-400/40"
                }`}
              >
                {isCompared ? <Check className="h-3.5 w-3.5" /> : <GitCompareArrows className="h-3.5 w-3.5" />}
                Compare
              </button>
              <button
                type="button"
                disabled={product.stock_status === "outofstock"}
                onClick={() => addToCart(product.id, 1)}
                className="btn-energy rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="glass-card rounded-3xl p-4 flex flex-col h-full group">
      {/* Image Showcase */}
      <div className="relative h-52 w-full rounded-2xl bg-white p-4 flex items-center justify-center overflow-hidden">
        <Link href={`/product/${product.slug}`} className="flex h-full w-full items-center justify-center">
          <img
            src={mediaUrl(product.primary_image)}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-108"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.discount_percent > 0 && (
            <span className="rounded-lg bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow">
              -{product.discount_percent}%
            </span>
          )}
          {product.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              <Star className="h-2.5 w-2.5 fill-current" /> Featured
            </span>
          )}
        </div>

        {/* Floating Quick Actions */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleCompare(product)}
            title={isCompared ? "Remove from Compare" : "Compare Product"}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border backdrop-blur-md transition ${
              isCompared
                ? "border-amber-400 bg-amber-400 text-slate-950"
                : "border-slate-900/15 bg-slate-950/75 text-white hover:bg-amber-400 hover:text-slate-950"
            }`}
          >
            {isCompared ? <Check className="h-4 w-4" /> : <GitCompareArrows className="h-4 w-4" />}
          </button>
          <a
            href={`${API_BASE}/api/v1/products/${product.slug}/spec-sheet`}
            target="_blank"
            rel="noopener noreferrer"
            title="View Technical Specification Sheet (PDF)"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-900/15 bg-slate-950/75 text-emerald-300 hover:bg-emerald-400 hover:text-slate-950 transition"
          >
            <FileDown className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Info Body */}
      <div className="mt-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-mono uppercase tracking-wider text-emerald-400 truncate">
            {product.category?.name || "Power System"}
          </span>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stockColor}`}>
            {stock.text}
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-2 font-display text-sm sm:text-[15px] font-bold text-white leading-snug line-clamp-2 group-hover:text-amber-300 transition"
        >
          {product.name}
        </Link>

        {/* Technical micro-spec chips (ATG style) */}
        {topSpecs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {topSpecs.slice(0, 2).map((s) => (
              <span
                key={s.label}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300 truncate max-w-full"
              >
                {s.value}
              </span>
            ))}
          </div>
        )}

        {/* Pricing + Cart CTA */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-white/[0.07] mt-4">
          <div>
            {product.discount_percent > 0 && (
              <div className="font-mono text-[11px] text-slate-500 line-through">
                {formatLKR(product.price)}
              </div>
            )}
            <div className="font-mono text-base font-extrabold text-amber-400">
              {formatLKR(product.effective_price)}
            </div>
          </div>

          <button
            type="button"
            disabled={product.stock_status === "outofstock"}
            onClick={() => addToCart(product.id, 1)}
            className="btn-energy rounded-xl px-3.5 py-2 text-xs inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
