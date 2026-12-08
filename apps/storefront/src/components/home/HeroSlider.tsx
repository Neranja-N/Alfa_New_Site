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
  Sparkles,
} from "lucide-react";
import { mediaUrl } from "@/lib/api";
import type { HeroSlide } from "@/types";

const STUDIO_VISUALS = [
  "/hero/hero-ups.jpg",
  "/hero/hero-ups.jpg",
  "/hero/hero-battery.jpg",
  "/hero/hero-solar.jpg",
];

const SLIDE_SPECS: Array<Array<{ label: string; value: string }>> = [
  [
    { label: "Topology", value: "True Online 0ms" },
    { label: "Efficiency", value: "98.5% ECO" },
    { label: "Coverage", value: "Islandwide LK" },
  ],
  [
    { label: "Series", value: "Neo Plus 1–10kVA" },
    { label: "Power Factor", value: "0.99 APFC" },
    { label: "Input Range", value: "110–300V AC" },
  ],
  [
    { label: "Range", value: "5Ah – 100Ah" },
    { label: "Chemistry", value: "AGM / VRLA" },
    { label: "Program", value: "Battery Buy-Back" },
  ],
  [
    { label: "Waveform", value: "Pure Sine Wave" },
    { label: "Isolation", value: "1–10kVA 1Ø / 3Ø" },
    { label: "Warranty", value: "Official Alfa" },
  ],
];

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
  const accent = current.accent_color || "#f2a21d";
  const specs = SLIDE_SPECS[index % SLIDE_SPECS.length];
  const studioImg = STUDIO_VISUALS[index % STUDIO_VISUALS.length];
  const isVideoSlide = current.media_type === "video" && !!current.media_url;

  return (
    <section
      className="relative w-full overflow-hidden border-b border-white/10 bg-[#060b18]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Dynamic Luminous Ambient Glow Orbs */}
      <div
        className="pointer-events-none absolute -top-28 right-[8%] h-[520px] w-[520px] rounded-full opacity-25 blur-[130px] transition-colors duration-700"
        style={{ backgroundColor: accent }}
      />
      <div className="pointer-events-none absolute -bottom-24 left-[2%] h-[380px] w-[380px] rounded-full bg-cyan-500/15 blur-[120px]" />

      {/* Main 12-Column Split Futuristic Stage */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 pt-10 pb-10 sm:pt-14 sm:pb-14 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT 6 COLS: Typography & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                {current.badge && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/12 px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-amber-300 shadow-[0_0_25px_-6px_rgba(242,162,29,0.5)]">
                    <Zap className="h-3.5 w-3.5 shrink-0" />
                    <span>{current.badge}</span>
                  </div>
                )}

                <h1 className="font-display text-4xl sm:text-5xl xl:text-[58px] font-bold leading-[1.06] tracking-tight text-white">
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
                  <p className="font-display text-base sm:text-lg font-medium text-amber-300">
                    {current.subtitle}
                  </p>
                )}

                {current.description && (
                  <p className="max-w-xl text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                    {current.description}
                  </p>
                )}

                {/* CTAs */}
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
                      className="btn-glass rounded-2xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{current.secondary_cta_label}</span>
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slide Selector Tabs + Arrows */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous slide"
                  className="flex h-10 w-10 items-center justify-center rounded-xl glass-panel text-white hover:border-amber-400/60 hover:text-amber-400 transition"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next slide"
                  className="flex h-10 w-10 items-center justify-center rounded-xl glass-panel text-white hover:border-amber-400/60 hover:text-amber-400 transition"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="font-mono text-xs text-slate-400 whitespace-nowrap">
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
                        ? "flex-[2.2] bg-gradient-to-r from-amber-400 to-emerald-400 shadow-[0_0_12px_rgba(242,162,29,0.75)]"
                        : "flex-1 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT 6 COLS: Bright, Crisp, High-Visibility Futuristic Showcase Frame */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -10 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative group"
              >
                {/* Luminous Outer Rim Glow */}
                <div
                  className="pointer-events-none absolute -inset-1 rounded-[30px] opacity-40 blur-xl transition-colors duration-700"
                  style={{
                    background: `linear-gradient(135deg, ${accent}66 0%, #38bdf844 55%, #32a06455 100%)`,
                  }}
                />

                {/* Glass Showcase Viewport */}
                <div className="relative overflow-hidden rounded-[26px] border border-white/20 bg-[#0b1428] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] aspect-[16/10]">
                  {isVideoSlide ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        loop
                        playsInline
                        poster={studioImg}
                        className="h-full w-full object-cover brightness-125 contrast-110 saturate-110"
                        src={mediaUrl(current.media_url)}
                      />
                      {/* Top-left Live Badge + Top-right Play/Pause */}
                      <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/70 backdrop-blur-md px-3 py-1 text-[10px] font-mono font-semibold uppercase tracking-widest text-amber-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        ALFA ENERGY SHOWCASE
                      </div>
                      <button
                        type="button"
                        onClick={toggleVideo}
                        aria-label={videoPlaying ? "Pause video" : "Play video"}
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-slate-950/70 backdrop-blur-md text-white hover:border-amber-400 hover:text-amber-300 transition"
                      >
                        {videoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </button>
                    </>
                  ) : (
                    <>
                      <img
                        src={studioImg}
                        alt={current.title}
                        className="h-full w-full object-cover object-right brightness-110 contrast-105 transition-transform duration-700 group-hover:scale-103"
                      />
                      <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/65 backdrop-blur-md px-3 py-1 text-[10px] font-mono font-semibold uppercase tracking-widest text-cyan-300">
                        <Sparkles className="h-3 w-3 text-amber-400" />
                        ENGINEERED IN SRI LANKA
                      </div>
                    </>
                  )}

                  {/* Subtle bottom gradient ONLY behind the floating glass HUD */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060b18]/90 via-[#060b18]/35 to-transparent" />

                  {/* Floating Glass Spec HUD inside the Frame */}
                  <div className="absolute inset-x-3.5 bottom-3.5 grid grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-[#070f22]/78 backdrop-blur-xl px-3.5 py-2.5">
                    {specs.map((sp) => (
                      <div key={sp.label} className="min-w-0">
                        <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 truncate">
                          {sp.label}
                        </div>
                        <div className="text-xs font-display font-bold text-white truncate">
                          {sp.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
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
              className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-3.5"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${m.ring}`}>
                <m.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-lg font-bold text-white leading-tight">{m.value}</div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 truncate">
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
