"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  FileText,
  FileDown,
  Eye,
  GitCompareArrows,
  Check,
  ShieldCheck,
  Truck,
  Star,
  Plus,
  Minus,
  X,
  ChevronRight,
  Landmark,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { apiFetch, formatLKR, mediaUrl, stockLabel } from "@/lib/api";
import { trackViewItem } from "@/lib/analytics";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import type { Product } from "@/types";

export function ProductDetailClient({
  product,
  related,
  specViewUrl,
  specDownloadUrl,
}: {
  product: Product;
  related: Product[];
  specViewUrl: string;
  specDownloadUrl: string;
}) {
  const images = [product.primary_image, ...(product.gallery || [])].filter(Boolean) as string[];
  const [activeImg, setActiveImg] = useState(images[0] || "");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"specs" | "overview" | "reviews">("specs");
  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [specBlobUrl, setSpecBlobUrl] = useState<string | null>(null);
  const [specLoading, setSpecLoading] = useState(false);
  const [specError, setSpecError] = useState(false);

  // Fire GA4 / GTM / Meta CAPI view_item event once per product viewed
  useEffect(() => {
    trackViewItem(product);
  }, [product.id]);

  useEffect(() => {
    if (!specModalOpen) {
      if (specBlobUrl) {
        URL.revokeObjectURL(specBlobUrl);
        setSpecBlobUrl(null);
      }
      setSpecError(false);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;
    setSpecLoading(true);
    setSpecError(false);

    const freshUrl = `${specViewUrl}${specViewUrl.includes("?") ? "&" : "?"}_t=${Date.now()}`;

    fetch(freshUrl, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load datasheet");
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        const pdfBlob = blob.type === "application/pdf" ? blob : new Blob([blob], { type: "application/pdf" });
        createdUrl = URL.createObjectURL(pdfBlob);
        setSpecBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setSpecError(true);
      })
      .finally(() => {
        if (!cancelled) setSpecLoading(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specModalOpen, specViewUrl]);

  // Review form state
  const [revName, setRevName] = useState("");
  const [revEmail, setRevEmail] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [reviews, setReviews] = useState(product.approved_reviews || []);

  const addToCart = useShopStore((s) => s.addToCart);
  const toggleCompare = useShopStore((s) => s.toggleCompare);
  const compareList = useShopStore((s) => s.compareList);
  const showToast = useShopStore((s) => s.showToast);

  const isCompared = compareList.some((c) => c.id === product.id);
  const stock = stockLabel(product.stock_status);

  // Group specifications cleanly
  const groupedSpecs = (product.specifications || []).reduce<Record<string, Array<{ label: string; value: string }>>>(
    (acc, item) => {
      const g = item.group || "General";
      if (!acc[g]) acc[g] = [];
      acc[g].push({ label: item.label, value: item.value });
      return acc;
    },
    {}
  );

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevSubmitting(true);
    try {
      const res = await apiFetch<{ review: NonNullable<Product["approved_reviews"]>[number] }>(
        `/products/${product.slug}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({
            author_name: revName,
            author_email: revEmail,
            rating: revRating,
            comment: revComment,
          }),
        }
      );
      setReviews((r) => [res.review, ...r]);
      setRevName("");
      setRevEmail("");
      setRevComment("");
      showToast("Review published! Thank you.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not submit review", "error");
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-white">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-white">Shop</Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/shop?category=${product.category.slug}`} className="hover:text-amber-400">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-200 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Top Two-Column Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel rounded-3xl p-4 sm:p-6">
            <div className="relative aspect-square max-h-[470px] w-full rounded-2xl bg-white p-6 flex items-center justify-center overflow-hidden group">
              <img
                src={mediaUrl(activeImg)}
                alt={product.name}
                className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-110"
              />
              {product.discount_percent > 0 && (
                <span className="absolute left-4 top-4 rounded-xl bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                  SAVE {product.discount_percent}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImg(img)}
                    className={`h-20 w-20 shrink-0 rounded-xl bg-white p-2 border-2 transition ${
                      activeImg === img ? "border-amber-400 scale-105" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={mediaUrl(img)} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Spec Sheet Action Card */}
          <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border border-emerald-500/25">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Official Technical Specification Sheet</div>
                <div className="text-xs text-slate-400">Complete electrical specs, ratings &amp; warranty (PDF)</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSpecModalOpen(true)}
                className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 text-emerald-300"
              >
                <Eye className="h-3.5 w-3.5" /> View Inline
              </button>
              <a
                href={specDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 inline-flex items-center gap-1.5 transition"
              >
                <FileDown className="h-3.5 w-3.5" /> Download PDF
              </a>
            </div>
          </div>
        </div>

        {/* Purchase & Highlights Panel */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {product.brand && (
              <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono font-semibold text-amber-300">
                {product.brand.name}
              </span>
            )}
            {product.sku && (
              <span className="font-mono text-slate-400">SKU: {product.sku}</span>
            )}
            <span
              className={`ml-auto rounded-full border px-3 py-1 font-semibold ${
                stock.tone === "emerald"
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : stock.tone === "amber"
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-300"
              }`}
            >
              {stock.text}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
            {product.name}
          </h1>

          {/* Retail Price Box (LKR) */}
          <div className="rounded-2xl border border-white/10 bg-[#050916]/80 p-5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
              Retail Price (Sri Lankan Rupees)
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl sm:text-4xl font-extrabold text-amber-400">
                {formatLKR(product.effective_price)}
              </span>
              {product.discount_percent > 0 && (
                <span className="font-mono text-base text-slate-500 line-through">
                  {formatLKR(product.price)}
                </span>
              )}
            </div>
            <div className="mt-2.5 text-xs text-slate-400 flex flex-wrap items-center gap-3">
              <span>
                or 3 interest-free installments of{" "}
                <strong className="text-amber-300 font-mono">
                  {formatLKR(product.effective_price / 3)}
                </strong>{" "}
                with Koko (Demo)
              </span>
            </div>
          </div>

          {/* Short Highlights */}
          {product.short_description && (
            <div
              className="alfa-prose text-sm max-h-56 overflow-y-auto pr-2"
              dangerouslySetInnerHTML={{ __html: product.short_description }}
            />
          )}

          {/* Quantity + Primary CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-2xl border border-white/15 bg-white/5 px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-slate-300 hover:text-white"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono text-base font-bold text-white">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="p-2 text-slate-300 hover:text-white"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock_status === "outofstock"}
                onClick={() => addToCart(product.id, qty)}
                className="flex-1 btn-energy rounded-2xl px-6 py-4 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart — {formatLKR(product.effective_price * qty)}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href={`/quotation?product=${product.id}&qty=${qty}`}
                className="btn-glass rounded-2xl py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 text-emerald-300 border-emerald-500/30"
              >
                <FileText className="h-4 w-4" />
                Generate Official Quotation PDF
              </Link>
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                className={`rounded-2xl py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2 border transition ${
                  isCompared
                    ? "border-amber-400 bg-amber-400/20 text-amber-200"
                    : "btn-glass text-slate-200"
                }`}
              >
                {isCompared ? <Check className="h-4 w-4" /> : <GitCompareArrows className="h-4 w-4 text-amber-400" />}
                {isCompared ? "In Compare Matrix" : "Add to Compare"}
              </button>
            </div>
          </div>

          {/* Trust & Payment Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs">
            <div className="flex items-center gap-2.5 text-slate-300">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>{product.warranty || "Official Alfa Warranty"}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Truck className="h-5 w-5 text-amber-400 shrink-0" />
              <span>Islandwide Delivery / Pickup</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Landmark className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>Bank Transfer &amp; Pay in Person</span>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Tabs: Technical Specifications, Full Description, Reviews */}
      <section className="mt-12 glass-panel rounded-3xl overflow-hidden">
        <div className="flex flex-wrap border-b border-white/10 bg-white/[0.02] px-4 sm:px-6">
          {[
            { id: "specs", label: `Technical Specifications (${product.specifications?.length ?? 0})` },
            { id: "overview", label: "Engineering Overview" },
            { id: "reviews", label: `Customer Reviews (${reviews.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-5 py-4 text-sm font-display font-bold border-b-2 transition ${
                tab === t.id
                  ? "border-amber-400 text-amber-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {tab === "specs" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-400">
                  Verified technical parameters for <strong className="text-white">{product.name}</strong>.
                </p>
                <a
                  href={specDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass rounded-xl px-4 py-2 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5"
                >
                  <FileDown className="h-4 w-4" /> Download Full Spec Sheet PDF
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {Object.entries(groupedSpecs).map(([group, rows]) => (
                  <div key={group} className="rounded-2xl border border-white/10 bg-[#050916]/70 overflow-hidden">
                    <div className="bg-white/[0.04] px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-amber-400 border-b border-white/10">
                      {group}
                    </div>
                    <dl className="divide-y divide-white/[0.06]">
                      {rows.map((r) => (
                        <div key={r.label} className="flex justify-between gap-4 px-4 py-3 text-xs sm:text-sm">
                          <dt className="text-slate-400">{r.label}</dt>
                          <dd className="font-mono font-semibold text-white text-right">{r.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "overview" && (
            <div
              className="alfa-prose max-w-4xl"
              dangerouslySetInnerHTML={{
                __html: product.description || product.short_description || "<p>Detailed specifications available in the downloadable datasheet.</p>",
              }}
            />
          )}

          {tab === "reviews" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {reviews.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
                    No customer reviews yet. Be the first to share your experience with this unit.
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white text-sm">{rev.author_name}</span>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-slate-300">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReview} className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#050916]/70 p-5 space-y-4">
                <h3 className="font-display text-base font-bold text-white">Write a Review</h3>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRevRating(n)} className="p-1">
                      <Star className={`h-5 w-5 ${n <= revRating ? "fill-amber-400 text-amber-400" : "text-slate-600"}`} />
                    </button>
                  ))}
                </div>
                <input
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
                <input
                  required
                  type="email"
                  value={revEmail}
                  onChange={(e) => setRevEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share performance, backup duration, build quality..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={revSubmitting}
                  className="w-full btn-energy rounded-xl py-2.5 text-sm"
                >
                  {revSubmitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Related Products Carousel */}
      <ProductCarousel
        products={related}
        subtitle="Compatible & Similar Units"
        title="Related Power Systems"
      />

      {/* Inline PDF Specification Sheet Viewer Modal */}
      {specModalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setSpecModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[88vh] glass-strong rounded-3xl overflow-hidden flex flex-col border border-white/15"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-white">
                  Technical Datasheet — {product.name}
                </h3>
                <p className="text-xs text-slate-400">Official Alfa Energy Tech PDF Specification</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={specViewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass rounded-xl px-3 py-2 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open in Tab
                </a>
                <a
                  href={specDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-energy rounded-xl px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <FileDown className="h-3.5 w-3.5" /> Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setSpecModalOpen(false)}
                  className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="relative flex-1 w-full bg-[#0b1328]">
              {specLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300">
                  <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Generating Official Technical Datasheet PDF...
                  </p>
                </div>
              )}
              {!specLoading && specError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                  <p className="text-sm text-slate-300">
                    Inline PDF preview is blocked by your browser settings. You can open or download it directly:
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={specViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="h-4 w-4" /> Open PDF in New Tab
                    </a>
                    <a
                      href={specDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-energy rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <FileDown className="h-4 w-4" /> Download PDF
                    </a>
                  </div>
                </div>
              )}
              {!specLoading && !specError && (
                <iframe
                  src={specBlobUrl || specViewUrl}
                  title={`Specification Sheet — ${product.name}`}
                  className="h-full w-full bg-white border-0"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
