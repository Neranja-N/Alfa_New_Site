"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Star,
  X,
} from "lucide-react";

export interface GoogleReviewPublic {
  id: number;
  author_name: string;
  author_meta?: string | null;
  author_avatar?: string | null;
  rating: number;
  relative_time?: string | null;
  comment: string;
  owner_reply?: string | null;
  topic?: string | null;
}

export interface GoogleReviewsPayload {
  summary: {
    business_name: string;
    rating: number;
    total_reviews: number;
    maps_url: string;
    write_review_url: string;
  };
  reviews: GoogleReviewPublic[];
}

export const FALLBACK_GOOGLE_REVIEWS: GoogleReviewsPayload = {
  summary: {
    business_name: "Alfa Energy",
    rating: 4.9,
    total_reviews: 103,
    maps_url: "https://maps.google.com/maps?cid=15978281395682250189",
    write_review_url:
      "https://search.google.com/local/writereview?placeid=ChIJWV38sgatC60RzY3f1kVCvt0",
  },
  reviews: [
    {
      id: 1,
      author_name: "Niroshan Perera",
      author_meta: "3 reviews · 11 photos",
      rating: 5,
      relative_time: "a month ago",
      comment:
        "I'm extremely happy with my experience with Alfa Energy Tech. I recently purchased an Isolation Transformer from them, and the entire experience was excellent from start to finish. Their engineering and installation team ensured a clean, safe setup and resolved our earth-to-neutral power issue reliably.",
      owner_reply:
        "Dear Mr. Niroshan, Thank you for the 5-star review and for sharing photos of your Alfa Energy 30KVA - 3 Phase isolation transformer setup! Installed to your esteem organization to resolve the earth to neutral issue. Our engineering and installation team takes great pride in ensuring clean, safe installations and matching the right power protection specs to every client's needs. We are glad to hear everything is running reliably. Thanks again for recommending us, Team Alfa Energy www.alfa.lk",
      topic: "Isolation Transformers",
    },
    {
      id: 2,
      author_name: "Muhammedh Rishan",
      author_meta: "Redlines Shipping & Logistics (Pvt) Ltd",
      rating: 5,
      relative_time: "Verified Client",
      comment:
        "Over three years of working with Alfa Energy Tech, their consistency has been outstanding. During our office relocation, their skilled technicians delivered the entire air-conditioning scope on a tight deadline without compromising workmanship. We strongly recommend Director Mr. Anas and his engineering team.",
      topic: "HVAC & Installation",
    },
    {
      id: 3,
      author_name: "Himaz Ramiz",
      author_meta: "Managing Director • Global Consumer Products (Pvt) Ltd",
      rating: 5,
      relative_time: "Verified Client",
      comment:
        "We rely on UPS systems, industrial batteries, and air conditioners supplied and maintained by Alfa Energy Tech. Their product reliability, competitive pricing, and responsive after-sales technical support make them our preferred long-term energy partner.",
      topic: "UPS & Batteries",
    },
    {
      id: 4,
      author_name: "Excell Grafix Management",
      author_meta: "Excell Grafix (Pvt) Ltd",
      rating: 5,
      relative_time: "Verified Client",
      comment:
        "Since Alfa Energy Tech commissioned our 10 kVA Online UPS system, our large-format printing presses and servers have experienced rock-solid power stability even through grid outages. Seamless execution from audit to handover.",
      topic: "10 kVA Online UPS",
    },
    {
      id: 5,
      author_name: "Ridhun R Kumar - Asst Manager VKC Group",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "We recently had a 30 KVA Online UPS installation completed by Alfa Energy team, and the entire experience was exceptional. The installation was handled with complete professionalism, and they executed everything with great precision and neatness. We are fully satisfied with their quality of work and highly recommend their service.",
      owner_reply:
        "Dear Mr.Ridhun, Thank you for your fantastic review and for choosing Alfa Energy 30KVA Online UPS with long backup version for your power sensitive production equipments. Best regards, Team Alfa Energy",
      topic: "30 kVA Online UPS",
    },
    {
      id: 6,
      author_name: "Hasitha Shan",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "Professional and friendly service. purchased an inverter backup solution and the technician Sachintha Udayanga installed the system at my residence and was very helpful and was responsive in all my queries.",
      owner_reply:
        "Dear Hasitha, Thank you for choosing Alfa Energy for your residential inverter backup solution! Best regards, Team Alfa Energy",
      topic: "Inverter Backup",
    },
    {
      id: 7,
      author_name: "Dilan malinda",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "I’m very satisfied with the product quality and service provided by this company. The isolation transformer I purchased works perfectly and meets my expectations. They offer a wide range of reliable electrical solutions, I would highly recommend this company.",
      owner_reply:
        "Dear Mr.Dilan, It’s great to know your issue was sorted with Alfa Energy Isolation Transformer and you're very happy. Thanks, Team Alfa Energy",
      topic: "Isolation Transformers",
    },
    {
      id: 8,
      author_name: "Niyas Thahir",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "I purchased 2 online UPS units from Alfa Energy Pvt Ltd, and they are working perfectly. They solved a major problem for me, and I’m very happy with the quality and service given by Mr. Afeef. I highly recommend Alfa Energy Pvt Ltd to anyone looking for reliable UPS solutions.",
      owner_reply:
        "Dear Mr.Thahir, We are very pleased to know the Alfa Energy Neo Plus UPS brought from us has resolved your issues. Team Alfa Energy",
      topic: "Online UPS",
    },
    {
      id: 9,
      author_name: "Mursy Zacky",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "A few years ago, we upgraded our home/building infrastructure with an Alfa Energy Pure Sine Wave Inverter and Battery Backup System. Having experienced its performance firsthand during power interruptions, and after sales service proved by Alfa Energy team is as promised.",
      owner_reply:
        "Dear Mr.Zacky, Thanks a lot for selecting Alfa Energy 5KW Inverter and 100AH Deep Cycle Battery system. Team Alfa Energy",
      topic: "5KW Inverter & Battery",
    },
    {
      id: 10,
      author_name: "Nifras Mohammed",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "I’m very happy with my experience with Alfa Energy Tech. I recently purchased a Luminous inverter and battery from them, and the service was excellent from start to finish. The product was delivered and installed professionally, and so far it is working perfectly.",
      owner_reply:
        "Dear Mr.Nifras, Thank you so much for the kind words and glowing review! Team Alfa Energy",
      topic: "Inverter & Battery",
    },
    {
      id: 11,
      author_name: "Vikum Samarasinghe",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "Purchased a 2000VA from their Facebook page and their Staff member Anas helped a lot in the ordering process and delivering process as well. Units build quality is best and under the warranty period. Unlike many companies nowadays, they have a good Customer communication.",
      owner_reply:
        "Thank you so much, Mr. Vikum! We're very happy to hear that you love the build quality of our Alfa Energy Sline 2000 - 2KVA Line Interactive UPS. Team Alfa Energy",
      topic: "2KVA Line-Interactive UPS",
    },
    {
      id: 12,
      author_name: "Rukshan Periyapperuma",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "Excellent service and great response, even on days that the office is closed! Bought a 3KVA Online UPS and the product is great! Can highly recommend Alfa Energy given my experience.",
      owner_reply:
        "Mr.Rukshan, We really appreciate your valuable trust on Alfa Energy and for selecting our Alfa Energy Neo 3kva online UPS. Team Alfa Energy",
      topic: "3KVA Online UPS",
    },
    {
      id: 13,
      author_name: "Ashkar Hussain",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "Really happy with Alfa Energy. The UPS we purchased has been reliable, and Anas has been professional, attentive, and very supportive whenever I’ve needed help. Good product and great service.",
      owner_reply:
        "We're glad to hear the UPS has been performing reliably for you. Warm regards, Alfa Energy Tech Team",
      topic: "UPS Systems",
    },
    {
      id: 14,
      author_name: "Sameera Mendis",
      rating: 5,
      relative_time: "Google Review",
      comment:
        "For UPS, and UPS battery Services can highly recommend Alfa Tech",
      owner_reply:
        "Mr.Sameera, Thanks for selecting our Alfa Energy Online UPS System and Alfa Energy Batteries.",
      topic: "UPS & Batteries",
    },
  ],
};

function GoogleGIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.54-5.17 3.54-8.97z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function ReviewGlassCard({
  review,
  idx,
  onSelect,
}: {
  review: GoogleReviewPublic;
  idx: number;
  onSelect: (r: GoogleReviewPublic) => void;
}) {
  const isAmberAvatar = idx % 2 === 0;
  const isLong = review.comment.length > 165 || Boolean(review.owner_reply);
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      onClick={() => onSelect(review)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(review);
        }
      }}
      className="glass-card mx-2.5 flex w-[320px] sm:w-[380px] shrink-0 flex-col justify-between gap-4 rounded-3xl p-5 sm:p-6 select-none"
    >
      <div className="space-y-3.5">
        {/* Top Row: Avatar + Reviewer Name/Date + Google G Logo */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {review.author_avatar && !imgErr ? (
              <img
                src={review.author_avatar}
                alt={review.author_name}
                loading="lazy"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="h-11 w-11 shrink-0 rounded-full border border-white/15 object-cover"
              />
            ) : (
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-display text-sm font-bold ${
                  isAmberAvatar
                    ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                    : "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                }`}
              >
                {getInitials(review.author_name)}
              </div>
            )}

            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-white truncate">
                {review.author_name}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {review.relative_time || "Google Review"}
                {review.author_meta ? ` • ${review.author_meta}` : ""}
              </div>
            </div>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.05]">
            <GoogleGIcon className="h-4 w-4" />
          </div>
        </div>

        {/* Stars + Optional Topic Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 text-amber-400">
            {Array.from({ length: review.rating || 5 }).map((_, s) => (
              <Star key={s} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
          {review.topic && (
            <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300 truncate max-w-[175px]">
              {review.topic}
            </span>
          )}
        </div>

        {/* Review Text */}
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-3">
          {review.comment}
        </p>
      </div>

      {/* Footer: Read More + Owner Reply Indicator */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
        <span className="font-semibold text-amber-300 hover:text-amber-200">
          {isLong ? "Read more" : "View details"}
        </span>
        {review.owner_reply ? (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300">
            <CheckCircle2 className="h-3 w-3" /> Owner replied
          </span>
        ) : (
          <span className="font-mono text-[10px] text-slate-500">Verified</span>
        )}
      </div>
    </div>
  );
}

interface MarqueeRowHandle {
  nudge: (deltaPx: number) => void;
}

/**
 * Infinite Dual-Direction Marquee Row that looks & glides identically to the
 * CSS marquee at rest, while supporting manual mouse-drag, touch-swipe,
 * trackpad horizontal scroll, and Prev/Next button nudging in both directions!
 */
const InteractiveMarqueeRow = forwardRef<
  MarqueeRowHandle,
  {
    items: GoogleReviewPublic[];
    direction: "left" | "right";
    speedPxPerSec?: number;
    idxOffset?: number;
    onSelect: (r: GoogleReviewPublic) => void;
  }
>(function InteractiveMarqueeRow(
  { items, direction, speedPxPerSec = 34, idxOffset = 0, onSelect },
  ref
) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<number>(0);
  const targetOffsetRef = useRef<number>(0);
  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const draggedDistanceRef = useRef(0);
  const initializedRef = useRef(false);

  // Repeat base items enough times to comfortably exceed wide viewports, then double for seamless wrap
  const track = useMemo(() => {
    if (items.length === 0) return [];
    const base: GoogleReviewPublic[] = [];
    while (base.length < 6) {
      base.push(...items);
    }
    return [...base, ...base];
  }, [items]);

  const wrapPos = (val: number, halfWidth: number) => {
    if (halfWidth <= 0) return 0;
    let p = val % halfWidth;
    if (p < 0) p += halfWidth;
    return p;
  };

  useImperativeHandle(ref, () => ({
    nudge(deltaPx: number) {
      targetOffsetRef.current += deltaPx;
    },
  }));

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const half = el.scrollWidth / 2;
      if (half > 0) {
        if (!initializedRef.current) {
          posRef.current = direction === "right" ? half / 2 : 0;
          el.scrollLeft = posRef.current;
          initializedRef.current = true;
        }

        // Smoothly apply any manual < / > button nudge
        if (Math.abs(targetOffsetRef.current) > 0.4) {
          const step = targetOffsetRef.current * Math.min(1, dt * 11);
          posRef.current = wrapPos(posRef.current + step, half);
          targetOffsetRef.current -= step;
          el.scrollLeft = posRef.current;
        } else if (!draggingRef.current && !hoveredRef.current && !prefersReduced) {
          const delta = (direction === "left" ? 1 : -1) * speedPxPerSec * dt;
          posRef.current = wrapPos(posRef.current + delta, half);
          el.scrollLeft = posRef.current;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [direction, speedPxPerSec, track.length]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el) return;
    draggingRef.current = true;
    draggedDistanceRef.current = 0;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    targetOffsetRef.current = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    const absDx = Math.abs(dx);
    if (absDx > 6 && e.pointerType === "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    draggedDistanceRef.current = Math.max(draggedDistanceRef.current, absDx);
    if (draggedDistanceRef.current <= 4) return;
    const half = el.scrollWidth / 2;
    posRef.current = wrapPos(dragStartPosRef.current - dx, half);
    el.scrollLeft = posRef.current;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.pointerType === "mouse" && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Support horizontal trackpad swipe or Shift+MouseWheel smoothly
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (horiz === 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    posRef.current = wrapPos(posRef.current + horiz, half);
    el.scrollLeft = posRef.current;
  };

  const handleCardSelect = (rev: GoogleReviewPublic) => {
    // Ignore click if user dragged the carousel manually
    if (draggedDistanceRef.current > 6) return;
    onSelect(rev);
  };

  return (
    <div
      ref={scrollerRef}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        draggingRef.current = false;
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={onWheel}
      className="overflow-x-scroll py-1 cursor-grab active:cursor-grabbing select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      style={{ touchAction: "pan-y" }}
    >
      <div className="flex w-max items-stretch">
        {track.map((rev, i) => (
          <ReviewGlassCard
            key={`row-${direction}-${rev.id}-${i}`}
            review={rev}
            idx={i + idxOffset}
            onSelect={handleCardSelect}
          />
        ))}
      </div>
    </div>
  );
});

export function GoogleReviewsCarousel({
  payload,
}: {
  payload?: GoogleReviewsPayload | null;
}) {
  const [selected, setSelected] = useState<GoogleReviewPublic | null>(null);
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
  const row1Ref = useRef<MarqueeRowHandle | null>(null);
  const row2Ref = useRef<MarqueeRowHandle | null>(null);

  const summary = payload?.summary || FALLBACK_GOOGLE_REVIEWS.summary;
  const reviews =
    payload?.reviews && payload.reviews.length > 0
      ? payload.reviews
      : FALLBACK_GOOGLE_REVIEWS.reviews;

  // Strictly divide reviews into two completely disjoint halves (even vs odd)
  // so the top row and bottom row NEVER display the same review!
  const { row1, row2 } = useMemo(() => {
    if (reviews.length < 2) {
      return { row1: reviews, row2: [] as GoogleReviewPublic[] };
    }
    const top: GoogleReviewPublic[] = [];
    const bottom: GoogleReviewPublic[] = [];
    reviews.forEach((rev, i) => {
      if (i % 2 === 0) top.push(rev);
      else bottom.push(rev);
    });
    return { row1: top, row2: bottom };
  }, [reviews]);

  const handleStepLeft = () => {
    row1Ref.current?.nudge(-390);
    row2Ref.current?.nudge(-390);
  };

  const handleStepRight = () => {
    row1Ref.current?.nudge(390);
    row2Ref.current?.nudge(390);
  };

  return (
    <section className="glass-panel relative overflow-hidden rounded-[2.25rem] py-8 sm:py-10 space-y-7">
      {/* Subtle Brand Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-16 h-56 w-96 rounded-full bg-amber-500/10 blur-[110px]"
      />

      {/* Compact Horizontal Header Bar (Kept Exactly as Approved) */}
      <div className="relative z-10 px-6 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400">
            Client Voices • Verified Endorsements
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.07] shadow">
                <GoogleGIcon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Our Google Reviews
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#060b18]/70 px-3.5 py-1.5">
              <span className="font-display text-base sm:text-lg font-extrabold text-white">
                {Number(summary.rating).toFixed(1)}
              </span>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <span className="text-xs text-slate-300">
                (<strong className="text-white">{summary.total_reviews}</strong> reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={summary.write_review_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-energy rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Write a review
          </a>
          <a
            href={summary.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1"
          >
            View all <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <div className="ml-1 inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleStepLeft}
              aria-label="Slide reviews left"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 hover:border-amber-400/50 hover:text-amber-300 transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleStepRight}
              aria-label="Slide reviews right"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 hover:border-amber-400/50 hover:text-amber-300 transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Original Dual-Row Opposite-Direction Frosted-Glass Carousel + Full Manual Drag/Swipe/Buttons */}
      <div className="relative z-10 alfa-marquee-mask space-y-5 px-2">
        <InteractiveMarqueeRow
          ref={row1Ref}
          items={row1}
          direction="left"
          speedPxPerSec={33}
          idxOffset={0}
          onSelect={setSelected}
        />

        {row2.length > 0 && (
          <InteractiveMarqueeRow
            ref={row2Ref}
            items={row2}
            direction="right"
            speedPxPerSec={30}
            idxOffset={1}
            onSelect={setSelected}
          />
        )}
      </div>

      {/* Full Review & Owner Reply Lightbox Modal (Portaled to document.body for Safari & all browsers) */}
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
                aria-label={`Review by ${selected.author_name}`}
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
                      {selected.author_avatar ? (
                        <img
                          src={selected.author_avatar}
                          alt={selected.author_name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 shrink-0 rounded-full border border-white/15 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/15 font-display text-base font-bold text-amber-300">
                          {getInitials(selected.author_name)}
                        </div>
                      )}
                      <div>
                        <div className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                          {selected.author_name}
                          <GoogleGIcon className="h-4 w-4" />
                        </div>
                        <div className="text-xs text-slate-400">
                          {[selected.relative_time, selected.author_meta]
                            .filter(Boolean)
                            .join(" • ")}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
                      aria-label="Close review"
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
                    {selected.topic && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                        {selected.topic}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-line">
                    {selected.comment}
                  </p>

                  {selected.owner_reply && (
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] p-4 space-y-1.5">
                      <div className="text-xs font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Response from Alfa Energy (Owner)
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                        {selected.owner_reply}
                      </p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Verified Customer Feedback</span>
                    <a
                      href={summary.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-amber-300 hover:underline inline-flex items-center gap-1"
                    >
                      View on Google <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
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
