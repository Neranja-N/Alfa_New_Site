"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  Trash2,
  Bookmark,
  ShoppingBag,
  Tag,
  Truck,
  FileText,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatLKR, mediaUrl } from "@/lib/api";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    saveForLater,
    moveToCart,
    applyCoupon,
    removeCoupon,
  } = useShopStore();

  const [couponInput, setCouponInput] = useState("");
  const [applying, setApplying] = useState(false);

  const items = cart?.items ?? [];
  const saved = cart?.saved_for_later ?? [];
  const threshold = cart?.free_shipping_threshold ?? 150000;
  const subtotal = cart?.subtotal ?? 0;
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));
  const remaining = Math.max(0, threshold - subtotal);

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    await applyCoupon(couponInput.trim());
    setCouponInput("");
    setApplying(false);
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-[80] flex w-full max-w-md flex-col glass-strong border-l border-white/15"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-white">Your Power Cart</h2>
                  <p className="text-xs text-slate-400">
                    {cart?.item_count ?? 0} item(s) • Est. {cart?.total_weight_kg ?? 0} kg
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress Bar */}
            {items.length > 0 && (
              <div className="border-b border-white/10 bg-white/[0.02] px-5 py-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <Truck className="h-3.5 w-3.5 text-emerald-400" />
                    {remaining === 0 ? (
                      <span className="text-emerald-400 font-semibold">Unlocked Free Islandwide Delivery!</span>
                    ) : (
                      <span>Add <strong className="text-amber-400">{formatLKR(remaining)}</strong> for Free Delivery</span>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 mb-4">
                    <ShoppingBag className="h-7 w-7 text-slate-500" />
                  </div>
                  <p className="font-display text-base font-semibold text-white">Your cart is empty</p>
                  <p className="mt-1 text-xs text-slate-400 max-w-xs">
                    Explore our Online UPS, VRLA Batteries, Inverters &amp; Isolation Transformers.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 btn-energy rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2"
                  >
                    Browse Catalog <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.product_id}
                    className="glass-card rounded-2xl p-3.5 flex gap-3.5"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="h-20 w-20 shrink-0 rounded-xl bg-white p-1.5 flex items-center justify-center"
                    >
                      <img
                        src={mediaUrl(item.primary_image)}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-xs font-semibold text-white hover:text-amber-400 line-clamp-2 transition"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1 font-mono text-xs font-bold text-amber-400">
                        {formatLKR(item.line_total)}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-lg border border-white/15 bg-white/5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product_id, item.quantity - 1)}
                            className="p-1.5 text-slate-300 hover:text-white"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product_id, item.quantity + 1)}
                            className="p-1.5 text-slate-300 hover:text-white"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveForLater(item.product_id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-amber-400 transition"
                            title="Save for later"
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product_id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition"
                            title="Remove"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* Saved for Later */}
              {saved.length > 0 && (
                <div className="pt-3 border-t border-white/10">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                    Saved For Later ({saved.length})
                  </div>
                  <div className="space-y-2">
                    {saved.map((s) => (
                      <div key={s.product_id} className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-200 truncate">{s.name}</div>
                          <div className="text-[11px] font-mono text-amber-400">{formatLKR(s.effective_price)}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => moveToCart(s.product_id)}
                          className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-400 hover:text-slate-950 transition"
                        >
                          <RotateCcw className="h-3 w-3" /> Move
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals & Actions */}
            {items.length > 0 && (
              <div className="border-t border-white/10 bg-[#050916]/90 px-5 py-4 space-y-3">
                {/* Coupon */}
                {cart?.coupon ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                      <Tag className="h-3.5 w-3.5" />
                      {cart.coupon.code} applied (-{formatLKR(cart.discount_amount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCoupon()}
                      className="text-slate-400 hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCoupon} className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (try ALFA5)"
                      className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
                    >
                      Apply
                    </button>
                  </form>
                )}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono text-slate-200">{formatLKR(cart?.subtotal)}</span>
                  </div>
                  {(cart?.discount_amount ?? 0) > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount</span>
                      <span className="font-mono">- {formatLKR(cart?.discount_amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>Est. Delivery ({cart?.total_weight_kg} kg)</span>
                    <span className="font-mono text-slate-200">
                      {(cart?.shipping_amount ?? 0) === 0 ? "FREE" : formatLKR(cart?.shipping_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                    <span className="text-white">Total (LKR)</span>
                    <span className="font-mono text-amber-400">{formatLKR(cart?.total_amount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/quotation?from=cart"
                    onClick={() => setCartOpen(false)}
                    className="btn-glass rounded-xl py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 text-emerald-300 border-emerald-500/30"
                  >
                    <FileText className="h-3.5 w-3.5" /> Quote PDF
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="btn-energy rounded-xl py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
