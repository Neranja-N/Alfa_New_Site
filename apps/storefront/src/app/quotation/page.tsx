"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileText,
  FileDown,
  Eye,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  Search,
  ExternalLink,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { apiFetch, formatLKR, mediaUrl } from "@/lib/api";
import { trackGenerateLead } from "@/lib/analytics";
import type { Product } from "@/types";

interface QuoteLine {
  product_id: number;
  name: string;
  sku?: string | null;
  unit_price: number;
  quantity: number;
  primary_image?: string | null;
}

interface GeneratedQuote {
  quotation: { quote_number: string; total_amount: number; valid_until: string };
  pdf_download_url: string;
  pdf_view_url: string;
}

function QuotationInner() {
  const params = useSearchParams();
  const { cart, user, token, showToast } = useShopStore();

  const [catalog, setCatalog] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [lines, setLines] = useState<QuoteLine[]>([]);

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [companyName, setCompanyName] = useState(user?.company || "");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [generated, setGenerated] = useState<GeneratedQuote | null>(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState(false);

  useEffect(() => {
    if (!generated?.pdf_view_url) {
      if (pdfBlobUrl) {
        URL.revokeObjectURL(pdfBlobUrl);
        setPdfBlobUrl(null);
      }
      setPdfError(false);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;
    setPdfLoading(true);
    setPdfError(false);

    fetch(generated.pdf_view_url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load quotation PDF");
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        const pdfBlob = blob.type === "application/pdf" ? blob : new Blob([blob], { type: "application/pdf" });
        createdUrl = URL.createObjectURL(pdfBlob);
        setPdfBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setPdfError(true);
      })
      .finally(() => {
        if (!cancelled) setPdfLoading(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generated?.pdf_view_url]);

  useEffect(() => {
    apiFetch<{ data: Product[] }>("/products?per_page=48", { revalidate: false })
      .then((r) => {
        const list = r.data || [];
        setCatalog(list);

        const prodId = Number(params.get("product") || 0);
        const qty = Math.max(1, Number(params.get("qty") || 1));
        if (prodId) {
          const found = list.find((p) => p.id === prodId);
          if (found) {
            setLines([
              {
                product_id: found.id,
                name: found.name,
                sku: found.sku,
                unit_price: found.effective_price,
                quantity: qty,
                primary_image: found.primary_image,
              },
            ]);
          }
        } else if (params.get("from") === "cart" && cart?.items.length) {
          setLines(
            cart.items.map((i) => ({
              product_id: i.product_id,
              name: i.name,
              sku: i.sku,
              unit_price: i.effective_price,
              quantity: i.quantity,
              primary_image: i.primary_image,
            }))
          );
        }
      })
      .catch(() => {});
  }, [params, cart?.items]);

  const addLine = (p: Product) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.product_id === p.id);
      if (existing) {
        return prev.map((l) => (l.product_id === p.id ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [
        ...prev,
        {
          product_id: p.id,
          name: p.name,
          sku: p.sku,
          unit_price: p.effective_price,
          quantity: 1,
          primary_image: p.primary_image,
        },
      ];
    });
  };

  const subtotal = lines.reduce((sum, l) => sum + l.unit_price * l.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lines.length) {
      showToast("Add at least one product to generate a quotation", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<GeneratedQuote>("/quotations", {
        method: "POST",
        token,
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone || undefined,
          company_name: companyName || undefined,
          customer_notes: notes || undefined,
          items: lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity })),
        }),
      });
      setGenerated(res);
      trackGenerateLead("quotation_pdf", res.quotation.total_amount, res.quotation.quote_number);
      showToast(`Official Quotation ${res.quotation.quote_number} generated!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not generate quotation", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCatalog = catalog
    .filter((p) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || (p.sku || "").toLowerCase().includes(q);
    })
    .slice(0, 8);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8">
        <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-2">
          Instant Procurement Document
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white flex items-center gap-3">
          <FileText className="h-8 w-8 text-emerald-400" />
          Professional Quotation for Your Requirement
        </h1>
        <p className="mt-2 text-sm text-slate-400 max-w-2xl">
          Build an itemized Sri Lankan Rupee (LKR) quotation with Alfa Energy Tech letterhead, Commercial Bank PLC payment details, and 14-day validity. Download immediately as PDF.
        </p>
      </div>

      {generated ? (
        <div className="glass-strong rounded-3xl p-6 sm:p-8 space-y-6 border border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <div className="text-xs font-mono text-emerald-400">QUOTATION READY</div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {generated.quotation.quote_number} — {formatLKR(generated.quotation.total_amount)}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={generated.pdf_view_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass rounded-xl px-4 py-3 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5"
              >
                <ExternalLink className="h-4 w-4" /> Open in Tab
              </a>
              <a
                href={generated.pdf_download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-energy rounded-xl px-5 py-3 text-sm inline-flex items-center gap-2"
              >
                <FileDown className="h-4 w-4" /> Download Official PDF
              </a>
              <button
                type="button"
                onClick={() => setGenerated(null)}
                className="btn-glass rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer"
              >
                Create Another Quote
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-white/15 h-[75vh] bg-[#0b1328]">
            {pdfLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300">
                <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Rendering Official Quotation PDF...
                </p>
              </div>
            )}
            {!pdfLoading && pdfError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-sm text-slate-300">
                  Inline preview is unavailable in this browser. Open or download your official quotation directly:
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href={generated.pdf_view_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="h-4 w-4" /> Open PDF in New Tab
                  </a>
                  <a
                    href={generated.pdf_download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-energy rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <FileDown className="h-4 w-4" /> Download Official PDF
                  </a>
                </div>
              </div>
            )}
            {!pdfLoading && !pdfError && (
              <iframe
                src={pdfBlobUrl || generated.pdf_view_url}
                title={`Quotation ${generated.quotation.quote_number}`}
                className="w-full h-full bg-white border-0"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Product Picker */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-white">1. Select Equipment to Quote</h2>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search UPS, Battery, Inverter, SKU..."
                className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-3 py-2.5 text-xs text-white focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {filteredCatalog.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 hover:border-amber-400/30 transition"
                >
                  <div className="h-12 w-12 shrink-0 rounded-xl bg-white p-1 flex items-center justify-center">
                    <img src={mediaUrl(p.primary_image)} alt={p.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-white line-clamp-1">{p.name}</div>
                    <div className="font-mono text-xs text-amber-400 mt-0.5">{formatLKR(p.effective_price)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addLine(p)}
                    className="rounded-xl bg-amber-400/15 border border-amber-400/35 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400 hover:text-slate-950 transition inline-flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quote Builder & Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-base font-bold text-white mb-3">
                2. Quotation Line Items ({lines.length})
              </h2>
              {lines.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-xs text-slate-400">
                  Add products from the left panel to build your official LKR quotation.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {lines.map((l) => (
                    <div key={l.product_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex-1 min-w-[180px]">
                        <div className="text-xs font-semibold text-white">{l.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{formatLKR(l.unit_price)} each</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={l.quantity}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x) =>
                                x.product_id === l.product_id
                                  ? { ...x, quantity: Math.max(1, Number(e.target.value) || 1) }
                                  : x
                              )
                            )
                          }
                          className="w-16 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-center font-mono text-xs text-white"
                        />
                        <div className="w-28 text-right font-mono text-xs font-bold text-amber-400">
                          {formatLKR(l.unit_price * l.quantity)}
                        </div>
                        <button
                          type="button"
                          onClick={() => setLines((prev) => prev.filter((x) => x.product_id !== l.product_id))}
                          className="p-1.5 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center rounded-2xl bg-[#050916]/80 border border-white/10 px-4 py-3 text-sm font-bold">
                    <span className="text-slate-300">Estimated Total (LKR)</span>
                    <span className="font-mono text-lg text-amber-400">{formatLKR(subtotal)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 border-t border-white/10 pt-5">
              <h2 className="font-display text-base font-bold text-white">3. Recipient / Organization Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Contact Person Name *" className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                <input required type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="Email Address *" className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Phone Number" className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company / Institution Name" className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Project notes, installation requirements, or special remarks..." className="sm:col-span-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
              </div>

              <button
                type="submit"
                disabled={submitting || !lines.length}
                className="w-full btn-energy rounded-2xl py-3.5 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                {submitting ? "Generating Branded PDF..." : "Generate & Preview Official Quotation PDF"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function QuotationPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-28"><Loader2 className="h-8 w-8 animate-spin text-amber-400" /></div>}>
      <QuotationInner />
    </Suspense>
  );
}
