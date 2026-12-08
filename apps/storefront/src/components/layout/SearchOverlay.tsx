"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight, Loader2 } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { apiFetch, formatShortLKR, mediaUrl } from "@/lib/api";
import type { Product } from "@/types";

export function SearchOverlay() {
  const searchOpen = useShopStore((s) => s.searchOpen);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<{ results: Product[] }>(
          `/products/search?q=${encodeURIComponent(query.trim())}`,
          { revalidate: false }
        );
        setResults(data.results || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/80 backdrop-blur-md px-4 pt-20 sm:pt-28"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.96, y: -16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: -16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl glass-strong rounded-3xl overflow-hidden border border-white/15"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search className="h-5 w-5 text-amber-400 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 3KVA Online UPS, 12V 100Ah Battery, Huawei Inverter, SKU..."
                className="flex-1 bg-transparent text-base text-white placeholder:text-slate-500 focus:outline-none"
              />
              {loading && <Loader2 className="h-4 w-4 animate-spin text-amber-400" />}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {query.trim().length < 2 ? (
                <div className="py-4 px-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3">
                    Popular Technical Searches
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["3KVA Online UPS", "12V 100Ah", "Neo Plus", "KStar", "Isolation Transformer", "Huawei Solar", "650VA"].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-slate-200 hover:border-amber-400/50 hover:text-amber-300 transition"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 && !loading ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No matching power systems found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div className="space-y-2">
                  {results.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3.5 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3 hover:border-amber-400/40 hover:bg-white/[0.07] transition"
                    >
                      <div className="h-14 w-14 shrink-0 rounded-xl bg-white p-1.5 flex items-center justify-center">
                        <img
                          src={mediaUrl(p.primary_image)}
                          alt={p.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{p.name}</div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span>{p.category?.name}</span>
                          {p.sku && <span className="font-mono text-[11px]">• {p.sku}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-sm font-bold text-amber-400">
                          {formatShortLKR(p.effective_price)}
                        </div>
                        <span className="text-[10px] text-emerald-400 uppercase">{p.stock_status}</span>
                      </div>
                    </Link>
                  ))}
                  <Link
                    href={`/shop?q=${encodeURIComponent(query.trim())}`}
                    onClick={() => setSearchOpen(false)}
                    className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-amber-400/15 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/25 transition"
                  >
                    View all results for &ldquo;{query}&rdquo; <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
