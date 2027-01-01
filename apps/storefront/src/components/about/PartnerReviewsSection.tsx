"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, CheckCircle2, Quote, Star, X } from "lucide-react";
import { mediaUrl } from "@/lib/api";

export interface PartnerReviewPublic {
  id: number;
  author_name: string;
  role_title?: string | null;
  company_name: string;
  company_logo?: string | null;
  rating: number;
  project_tag?: string | null;
  quote: string;
}

export const FALLBACK_PARTNER_REVIEWS: PartnerReviewPublic[] = [
  {
    id: 1,
    author_name: "Mr. Muhammedh Rishan",
    role_title: "Operations & Facility Partner",
    company_name: "Redlines Shipping & Logistics (Pvt) Ltd",
    rating: 5,
    project_tag: "HVAC & Installation",
    quote:
      "Over three years of working with Alfa Energy Tech, their consistency has been outstanding. During our office relocation, their skilled technicians delivered the entire air-conditioning scope on a tight deadline without compromising workmanship. We strongly recommend Director Mr. Anas and his engineering team.",
  },
  {
    id: 2,
    author_name: "Mr. Himaz Ramiz",
    role_title: "Managing Director",
    company_name: "Global Consumer Products (Pvt) Ltd",
    rating: 5,
    project_tag: "UPS & Batteries",
    quote:
      "We rely on UPS systems, industrial batteries, and air conditioners supplied and maintained by Alfa Energy Tech. Their product reliability, competitive pricing, and responsive after-sales technical support make them our preferred long-term energy partner.",
  },
  {
    id: 3,
    author_name: "Excell Grafix Management",
    role_title: "Executive Management",
    company_name: "Excell Grafix (Pvt) Ltd",
    rating: 5,
    project_tag: "10 kVA Online UPS",
    quote:
      "Since Alfa Energy Tech commissioned our 10 kVA Online UPS system, our large-format printing presses and servers have experienced rock-solid power stability even through grid outages. Seamless execution from audit to handover.",
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AE";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function PartnerReviewsSection({
  reviews,
}: {
  reviews?: PartnerReviewPublic[] | null;
}) {
  const list =
    reviews && reviews.length > 0 ? reviews : FALLBACK_PARTNER_REVIEWS;

  const [selected, setSelected] = useState<PartnerReviewPublic | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-emerald-400">
            <Building2 className="h-3.5 w-3.5" />
            Business Partners &amp; Corporate Vendors
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
            Verified Partner Endorsements
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl">
            Direct testimonials from enterprise partners, industrial vendors, and corporate organizations powered by Alfa Energy Tech across Sri Lanka.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-1.5 text-xs font-medium text-amber-200 self-start md:self-auto">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span>{list.length} Verified Corporate Partners</span>
        </div>
      </div>

      {/* Partner Endorsement Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((item, idx) => {
          const isAmber = idx % 2 === 0;
          const isLong = item.quote.length > 220;

          return (
            <article
              key={item.id}
              onClick={() => setSelected(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(item);
                }
              }}
              className="glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer group"
            >
              <div className="space-y-4">
                {/* Top Row: Stars + Project Badge + Quote Mark */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: item.rating || 5 }).map((_, s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.project_tag && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300 truncate max-w-[160px]">
                        {item.project_tag}
                      </span>
                    )}
                    <Quote className="h-4 w-4 text-amber-400/40 shrink-0" />
                  </div>
                </div>

                {/* Partner Quote */}
                <p className="text-sm text-slate-200 leading-relaxed line-clamp-5">
                  {item.quote}
                </p>

                {isLong && (
                  <span className="inline-block text-xs font-semibold text-amber-300 group-hover:underline">
                    Read full endorsement
                  </span>
                )}
              </div>

              {/* Partner Identity Footer */}
              <div className="pt-4 border-t border-white/10 flex items-center gap-3.5">
                {item.company_logo ? (
                  <img
                    src={mediaUrl(item.company_logo)}
                    alt={item.company_name}
                    className="h-11 w-11 shrink-0 rounded-xl border border-white/15 bg-white object-contain p-1"
                  />
                ) : (
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-display text-xs font-bold ${
                      isAmber
                        ? "border-amber-400/35 bg-amber-400/12 text-amber-300"
                        : "border-emerald-400/35 bg-emerald-400/12 text-emerald-300"
                    }`}
                  >
                    {getInitials(item.company_name)}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-white truncate">
                    {item.author_name}
                  </div>
                  <div className="text-xs text-amber-300/90 font-medium truncate">
                    {item.company_name}
                  </div>
                  {item.role_title && (
                    <div className="text-[11px] text-slate-400 truncate">
                      {item.role_title}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Safari-Safe Portaled Full Partner Endorsement Modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selected && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setSelected(null)}
                role="dialog"
                aria-modal="true"
                aria-label={`Partner review by ${selected.company_name}`}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 9999,
                  WebkitBackdropFilter: "blur(12px)",
                  backdropFilter: "blur(12px)",
                }}
                className="bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    transform: "translateZ(0)",
                    WebkitTransform: "translateZ(0)",
                  }}
                  className="relative z-10 w-full max-w-xl rounded-3xl bg-[#0b1326]/95 p-6 sm:p-8 space-y-5 border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] max-h-[88dvh] overflow-y-auto my-auto"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      {selected.company_logo ? (
                        <img
                          src={mediaUrl(selected.company_logo)}
                          alt={selected.company_name}
                          className="h-12 w-12 shrink-0 rounded-xl border border-white/15 bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 font-display text-sm font-bold text-amber-300">
                          {getInitials(selected.company_name)}
                        </div>
                      )}
                      <div>
                        <div className="font-display text-base sm:text-lg font-bold text-white">
                          {selected.author_name}
                        </div>
                        <div className="text-xs font-semibold text-amber-300">
                          {selected.company_name}
                        </div>
                        {selected.role_title && (
                          <div className="text-xs text-slate-400">
                            {selected.role_title}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
                      aria-label="Close partner review"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: selected.rating || 5 }).map((_, s) => (
                        <Star key={s} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {selected.project_tag && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                        {selected.project_tag}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-line">
                    {selected.quote}
                  </p>

                  <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-xs text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Verified Business Partner Endorsement</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
