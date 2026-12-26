"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompareArrows, X, ArrowRight } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { mediaUrl } from "@/lib/api";

export function CompareDock() {
  const compareList = useShopStore((s) => s.compareList);
  const removeCompare = useShopStore((s) => s.removeCompare);
  const clearCompare = useShopStore((s) => s.clearCompare);

  return (
    <AnimatePresence>
      {compareList.length > 0 && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-3xl glass-strong rounded-2xl px-4 py-3 border border-amber-400/30 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <GitCompareArrows className="h-4 w-4" />
                Compare ({compareList.length}/4)
              </span>
              <div className="flex items-center gap-2">
                {compareList.map((item) => (
                  <div
                    key={item.id}
                    className="relative flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 pl-1.5 pr-6 py-1"
                  >
                    <img
                      src={mediaUrl(item.primary_image)}
                      alt={item.name}
                      className="h-7 w-7 rounded-lg bg-white object-contain p-0.5"
                    />
                    <span className="hidden sm:inline max-w-[110px] truncate text-[11px] text-slate-200">
                      {item.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCompare(item.id)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-white"
                      aria-label="Remove from compare"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs text-slate-400 hover:text-white px-2 py-1"
              >
                Clear
              </button>
              <Link
                href="/compare"
                className="btn-energy rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                Compare Now <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
