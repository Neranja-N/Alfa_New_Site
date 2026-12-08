"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  ShieldCheck,
  Zap,
  Clock,
  Award,
  Play,
  Pause,
} from "lucide-react";
import { mediaUrl } from "@/lib/api";
import type { HeroSlide } from "@/types";

interface RealProductStage {
  primary: string;
  secondary?: string;
  primaryAlt: string;
  secondaryAlt?: string;
  spotlight: string;
  specs: Array<{ label: string; value: string }>;
}

const REAL_PRODUCT_STAGES: Record<number, RealProductStage> = {
  1: {
    primary: "/hero/alfa-ups-tower.webp",
    secondary: "/hero/alfa-ups-3kva.webp",
    primaryAlt: "Alfa Energy Neo Plus 10KVA Online UPS",
    secondaryAlt: "Alfa Energy Neo Plus 3KVA Online UPS",
    spotlight: "rgba(56, 189, 248, 0.34)",
    specs: [
      { label: "Series", value: "Neo Plus 1–10kVA" },
      { label: "Efficiency", value: "98.5% ECO Mode" },
      { label: "Transfer Time", value: "0 ms Double Conv." },
    ],
  },
  2: {
    primary: "/hero/alfa-battery-stack.webp",
    secondary: "/hero/alfa-battery-black.webp",
    primaryAlt: "Alfa Energy VRLA Battery Bank",
    secondaryAlt: "Alfa Energy Deep Cycle Battery",
    spotlight: "rgba(50, 160, 100, 0.34)",
    specs: [
      { label: "Capacity", value: "5Ah – 100Ah" },
      { label: "Chemistry", value: "Sealed AGM VRLA" },
      { label: "Service", value: "Battery Buy-Back" },
    ],
  },
  3: {
    primary: "/hero/alfa-solar-unit.webp",
    secondary: "/hero/alfa-sline-ups.webp",
    primaryAlt: "Alfa Energy Solar Power System",
    secondaryAlt: "Alfa Energy SLine Line-Interactive UPS",
    spotlight: "rgba(242, 162, 29, 0.32)",
    specs: [
      { label: "Output", value: "Pure Sine Wave" },
      { label: "Isolation", value: "1–10kVA 1Ø / 3Ø" },
      { label: "Warranty", value: "Official Alfa LK" },
    ],
  },
};

export function HeroSlider({
  slides,
  stats,
}: {
  slides: HeroSlide[];
  stats?: {
    products_count: number;
    orders_fulfilled: number;
    categories_count: number;
    warranty_support: string;
  };
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const count = slides.length;
  const next = useCallback(
    () => setIndex((i) => (i + 1) % Math.max(1, count)),
    [count]
  );
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + Math.max(1, count)) % Math.max(1, count)),
    [count]
  );

  useEffect(() => {
    if (paused || count <= 1) return;
    const t = setInterval(next, 7500);
    return () => clearInterval(t);
  }, [paused, count, next]);

  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  if (!slides.length) return null;
  const current = slides[index];
  const isVideoSlide = current.media_type === "video" && !!current.media_url;
  const stage = REAL_PRODUCT_STAGES[index] || REAL_PRODUCT_STAGES[1];

  return (
    <section
      className="relative w-full overflow-hidden border-b border-white/10 bg-[#060b18]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* FULL-BLEED BACKGROUND LAYER (Edge-to-Edge Video or Studio Architectural Stage) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`bg-${current.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65 }}
          className="absolute inset-0 z-0"
        >
          {isVideoSlide ? (
            <>
              {/* Full-Bleed Bright Edge-to-Edge Background Video */}
              <video
                ref={videoRef}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover object-center brightness-110 contrast-105 saturate-110"
                src={mediaUrl(current.media_url)}
              />
              {/* Directional readability scrim ONLY on the left edge behind copy — right 60% stays bright & crystal clear */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(5,10,24,0.88) 0%, rgba(5,10,24,0.68) 34%, rgba(5,10,24,0.18) 62%, rgba(5,10,24,0.06) 100%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060b18] via-[#060b18]/55 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#060b18]/65 to-transparent" />
            </>
          ) : (
            <>
              {/* Clean Enterprise Futuristic Studio Architectural Backdrop for Real Hardware Cutouts */}
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle 520px at 73% 46%, ${stage.spotlight} 0%, rgba(15, 29, 60, 0.55) 45%, rgba(6, 11, 24, 1) 85%)`,
                }}
              />
              {/* Subtle futuristic horizon line & floor sheen */}
              <div className="absolute inset-x-0 bottom-[132px] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              <div
                className="absolute inset-x-0 bottom-0 h-[132px]"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(16, 28, 56, 0.45) 0%, rgba(6, 11, 24, 0.98) 100%)",
                }}
              />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* FOREGROUND CONTENT STAGE */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12 lg:min-h-[660px] flex flex-col justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
          {/* LEFT 6 COLS: Enterprise Typography & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                {current.badge && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-slate-950/65 backdrop-blur-md px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-amber-300 shadow-lg">
                    <Zap className="h-3.5 w-3.5 shrink-0" />
                    <span>{current.badge}</span>
                  </div>
                )}

                <h1 className="font-display text-4xl sm:text-5xl xl:text-[60px] font-bold leading-[1.05] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
                  {current.title.includes(",") ? (
                    <>
                      {current.title.split(",")[0]},{" "}
                      <span className="energy-gradient-text">
                        {current.title.split(",").slice(1).join(",")}
                      </span>
                    </>
                  ) : (
                    current.title
                  )}
                </h1>

                {current.subtitle && (
                  <p className="font-display text-base sm:text-xl font-medium text-amber-300 drop-shadow">
                    {current.subtitle}
                  </p>
                )}

                {current.description && (
                  <p className="max-w-xl text-sm sm:text-[15px] text-slate-200 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                    {current.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {current.cta_label && (
                    <Link
                      href={current.cta_url || "/shop"}
                      className="btn-energy rounded-2xl px-6 py-3.5 text-sm whitespace-nowrap inline-flex items-center gap-2"
                    >
                      <span>{current.cta_label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                  )}
                  {current.secondary_cta_label && (
                    <Link
                      href={current.secondary_cta_url || "/quotation"}
                      className="rounded-2xl border border-white/25 bg-slate-950/55 backdrop-blur-md px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15 hover:border-white/40 whitespace-nowrap inline-flex items-center gap-2 transition"
                    >
                      <FileText className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{current.secondary_cta_label}</span>
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controls Row */}
            <div className="pt-3 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous slide"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/65 backdrop-blur-md text-white hover:border-amber-400/70 hover:text-amber-300 transition"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next slide"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/65 backdrop-blur-md text-white hover:border-amber-400/70 hover:text-amber-300 transition"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="font-mono text-xs text-slate-300 whitespace-nowrap">
                <span className="text-white font-bold">0{index + 1}</span> / 0{count}
              </div>

              <div className="flex items-center gap-2 flex-1 max-w-[220px]">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === index
                        ? "flex-[2.4] bg-gradient-to-r from-amber-400 to-emerald-400 shadow-[0_0_12px_rgba(242,162,29,0.85)]"
                        : "flex-1 bg-white/30 hover:bg-white/55"
                    }`}
                  />
                ))}
              </div>

              {isVideoSlide && (
                <button
                  type="button"
                  onClick={toggleVideo}
                  className="ml-auto sm:ml-2 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/65 backdrop-blur-md px-3 py-2 text-[11px] font-mono text-slate-200 hover:border-amber-400/60 hover:text-amber-300 transition"
                >
                  {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{videoPlaying ? "Pause Reel" : "Play Reel"}</span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT 6 COLS: Open for Full-Bleed Video on Slide 1, OR Real Alfa Product Cutout Stage on Slides 2–4 */}
          <div className="lg:col-span-6">
            {!isVideoSlide && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`stage-${current.id}`}
                  initial={{ opacity: 0, x: 24, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -16, scale: 0.97 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex flex-col items-center justify-center min-h-[340px] sm:min-h-[420px]"
                >
                  {/* Luminous Studio Backlight Halo so Matte-Black Hardware Silhouettes Pop Clearly */}
                  <div
                    className="pointer-events-none absolute h-72 w-72 sm:h-96 sm:w-96 rounded-full blur-[70px] opacity-80"
                    style={{
                      background: `radial-gradient(circle, rgba(255,255,255,0.22) 0%, ${stage.spotlight} 55%, transparent 80%)`,
                    }}
                  />

                  {/* Illuminated Elliptical Studio Platform Base */}
                  <div className="pointer-events-none absolute bottom-10 h-12 w-[82%] max-w-[480px] rounded-[100%] border border-cyan-300/25 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent blur-[2px]" />

                  {/* Real Transparent Alfa Energy Hardware Cutouts */}
                  <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-5 px-4 pb-8">
                    <img
                      src={stage.primary}
                      alt={stage.primaryAlt}
                      className="max-h-[290px] sm:max-h-[360px] w-auto object-contain drop-shadow-[0_24px_35px_rgba(0,0,0,0.85)] brightness-110 contrast-105"
                    />
                    {stage.secondary && (
                      <img
                        src={stage.secondary}
                        alt={stage.secondaryAlt || ""}
                        className="max-h-[195px] sm:max-h-[240px] w-auto object-contain -ml-6 sm:-ml-8 drop-shadow-[0_20px_30px_rgba(0,0,0,0.9)] brightness-115 contrast-105"
                      />
                    )}
                  </div>

                  {/* Clean Floating Glass Technical Spec Pill Strip */}
                  <div className="relative z-20 grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-lg rounded-2xl border border-white/15 bg-[#070f22]/80 backdrop-blur-xl px-4 py-2.5 shadow-xl">
                    {stage.specs.map((sp) => (
                      <div key={sp.label} className="min-w-0 text-center sm:text-left">
                        <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 truncate">
                          {sp.label}
                        </div>
                        <div className="text-xs font-display font-bold text-white truncate">
                          {sp.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Bottom Full-Width Aligned Telemetry Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: Zap,
              value: `${stats?.products_count ?? 37}+`,
              label: "Power Systems",
              ring: "bg-amber-400/15 border-amber-400/35 text-amber-400",
            },
            {
              icon: Award,
              value: `${stats?.orders_fulfilled ?? 475}+`,
              label: "Orders Delivered",
              ring: "bg-emerald-400/15 border-emerald-400/35 text-emerald-400",
            },
            {
              icon: ShieldCheck,
              value: "0 ms",
              label: "Online Transfer Time",
              ring: "bg-cyan-400/15 border-cyan-400/35 text-cyan-400",
            },
            {
              icon: Clock,
              value: "24/7",
              label: "Islandwide Tech Support",
              ring: "bg-amber-300/15 border-amber-300/35 text-amber-300",
            },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-white/12 bg-[#070e20]/78 backdrop-blur-xl px-4 py-3.5 flex items-center gap-3.5 shadow-lg"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${m.ring}`}>
                <m.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-lg font-bold text-white leading-tight">{m.value}</div>
                <div className="text-[11px] uppercase tracking-wider text-slate-300 truncate">
                  {m.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
