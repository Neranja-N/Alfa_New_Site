"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { mediaUrl } from "@/lib/api";
import type { HeroSlide } from "@/types";

interface SlideVisual {
  tabLabel: string;
  image?: string;
  alt?: string;
}

const SLIDE_VISUALS: SlideVisual[] = [
  {
    tabLabel: "Powering The Future",
  },
  {
    tabLabel: "Enterprise Online UPS",
    image: "/hero/alfa-enterprise-lineup.webp",
    alt: "Alfa Energy Tech Online UPS, Modular Towers & VRLA Battery Ecosystem",
  },
  {
    tabLabel: "SLine UPS & Batteries",
    image: "/hero/alfa-sline-lineup.webp",
    alt: "Alfa Energy Tech SLine Line-Interactive UPS Family",
  },
  {
    tabLabel: "Solar & Isolation",
    image: "/hero/alfa-solar-unit.webp",
    alt: "Alfa Energy Tech Solar & Clean Power Systems",
  },
];

const SLIDE_DURATION_MS = 7000;

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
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
    const t = setInterval(next, SLIDE_DURATION_MS);
    return () => clearInterval(t);
  }, [paused, count, next, index]);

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
  const visual = SLIDE_VISUALS[index] || SLIDE_VISUALS[1];

  return (
    <section
      className="relative w-full overflow-hidden bg-[#060c1a] border-b border-white/10 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Main Clean Enterprise Viewport — True Widescreen Proportions (ABB / Vertiv / KSTAR rhythm) */}
      <div className="relative h-[540px] sm:h-[580px] lg:h-[640px] w-full">
        {/* BACKGROUND LAYER */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`bg-${current.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0 z-0"
          >
            {isVideoSlide ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover object-center brightness-105 contrast-105"
                  src={mediaUrl(current.media_url)}
                />
                {/* Clean, restrained left editorial scrim — video stays crisp & unobstructed */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(6,12,26,0.90) 0%, rgba(6,12,26,0.72) 32%, rgba(6,12,26,0.20) 58%, rgba(6,12,26,0.04) 100%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060c1a]/95 via-[#060c1a]/45 to-transparent" />
              </>
            ) : (
              <>
                {/* Crisp Corporate Architectural Studio Gradient (Clean Light-to-Dark Depth, Zero Muddy Blobs) */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(112deg, #060c1a 0%, #0a162e 42%, #13284f 74%, #1a3566 100%)",
                  }}
                />
                {/* Subtle precision architectural grid on right */}
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                    backgroundSize: "72px 72px",
                  }}
                />
                {/* Soft architectural studio key light behind the hardware composition */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 46% 68% at 74% 48%, rgba(255,255,255,0.22) 0%, rgba(148,197,255,0.12) 42%, transparent 72%)",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#060c1a] via-[#060c1a]/40 to-transparent" />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* FOREGROUND CONTENT — Clean Two-Column Corporate Grid */}
        <div className="relative z-10 mx-auto h-full max-w-[1440px] px-6 sm:px-14 lg:px-20 pb-16 flex items-center">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT: Clean, Minimal Authoritative Copy (Zero Clutter) */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl space-y-5"
                >
                  {/* Clean Corporate Accent Bar + Eyebrow (ABB / Vertiv style) */}
                  <div className="flex items-center gap-3">
                    <span className="h-[3px] w-10 bg-amber-400" />
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-400">
                      {current.badge || "ALFA ENERGY TECH"}
                    </span>
                  </div>

                  {/* Authoritative Crisp White Headline */}
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-[-0.02em] text-white">
                    {current.title}
                  </h1>

                  {/* Concise 1-2 line Subtitle / Description */}
                  <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed font-normal max-w-lg">
                    {current.subtitle || current.description}
                  </p>

                  {/* Clean Corporate CTAs */}
                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <Link
                      href={current.cta_url || "/shop"}
                      className="btn-energy rounded-lg px-7 py-3.5 text-sm font-bold whitespace-nowrap inline-flex items-center gap-2.5"
                    >
                      <span>{current.cta_label || "Explore Products"}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>

                    {current.secondary_cta_label && (
                      <Link
                        href={current.secondary_cta_url || "/quotation"}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-amber-300 transition whitespace-nowrap"
                      >
                        <span className="border-b border-white/35 pb-0.5 group-hover:border-amber-300 transition">
                          {current.secondary_cta_label}
                        </span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* RIGHT: Unobstructed Prepared Product Composition (Slides 2–4) */}
            <div className="hidden lg:flex lg:col-span-6 items-center justify-center">
              {!isVideoSlide && visual.image && (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`img-${current.id}`}
                    initial={{ opacity: 0, x: 30, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.97 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex items-center justify-center w-full"
                  >
                    <img
                      src={visual.image}
                      alt={visual.alt || current.title}
                      className="max-h-[470px] xl:max-h-[500px] w-auto object-contain drop-shadow-[0_28px_45px_rgba(0,0,0,0.65)]"
                    />
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>

        {/* Minimal Far-Edge Prev/Next Arrows (Clean, Non-Intrusive) */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 backdrop-blur-md text-white/80 hover:border-amber-400/70 hover:text-white hover:bg-slate-950/75 transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 backdrop-blur-md text-white/80 hover:border-amber-400/70 hover:text-white hover:bg-slate-950/75 transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Minimal Corner Video Toggle (only on video slide) */}
        {isVideoSlide && (
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={videoPlaying ? "Pause background video" : "Play background video"}
            className="absolute right-6 bottom-20 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/55 backdrop-blur-md text-white/85 hover:border-amber-400 hover:text-amber-300 transition"
          >
            {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        )}

        {/* SIGNATURE ENTERPRISE BOTTOM TAB PROGRESS BAR (ABB / Vertiv / KSTAR Standard) */}
        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/12 bg-[#050a16]/80 backdrop-blur-xl">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 sm:grid-cols-4 px-4 sm:px-10 lg:px-14">
            {slides.map((s, i) => {
              const active = i === index;
              const tabTitle = SLIDE_VISUALS[i]?.tabLabel || s.title;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`relative flex items-center gap-3 py-4 pr-4 text-left transition ${
                    active ? "text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {/* Animated Active Top Progress Line */}
                  <span className="absolute left-0 right-4 top-0 h-[2px] bg-white/10 overflow-hidden">
                    {active && (
                      <motion.span
                        key={`prog-${index}-${paused}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: paused ? 0.5 : 1 }}
                        transition={{
                          duration: paused ? 0.2 : SLIDE_DURATION_MS / 1000,
                          ease: "linear",
                        }}
                        style={{ transformOrigin: "left" }}
                        className="block h-full w-full bg-amber-400"
                      />
                    )}
                  </span>

                  <span
                    className={`font-mono text-xs font-bold ${
                      active ? "text-amber-400" : "text-slate-500"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span className="text-xs sm:text-[13px] font-medium truncate">
                    {tabTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
