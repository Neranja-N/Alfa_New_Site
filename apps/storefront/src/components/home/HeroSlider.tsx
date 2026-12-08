"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { HeroSlide } from "@/types";

interface SlideVisual {
  tabLabel: string;
  image: string;
  alt: string;
  useDataCenterVideo?: boolean;
  bgGradient: string;
  keyLight: string;
}

const SLIDE_VISUALS: SlideVisual[] = [
  {
    tabLabel: "Powering The Future",
    image: "/hero/alfa-enterprise-lineup.webp",
    alt: "Alfa Energy Tech Online UPS, Modular Towers & VRLA Battery Ecosystem",
    useDataCenterVideo: true,
    bgGradient: "linear-gradient(112deg, #060c1a 0%, #0a162e 45%, #13284f 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 68% at 74% 50%, rgba(255,255,255,0.28) 0%, rgba(56,189,248,0.16) 44%, transparent 74%)",
  },
  {
    tabLabel: "SLine UPS Family",
    image: "/hero/alfa-sline-lineup.webp",
    alt: "Alfa Energy Tech SLine Line-Interactive UPS Family",
    useDataCenterVideo: false,
    bgGradient: "linear-gradient(112deg, #060c1a 0%, #0a1730 42%, #132a52 74%, #1a386b 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 68% at 74% 50%, rgba(255,255,255,0.26) 0%, rgba(56,189,248,0.14) 44%, transparent 74%)",
  },
  {
    tabLabel: "VRLA & Deep Cycle",
    image: "/hero/alfa-vrla-batteries.webp",
    alt: "Alfa Energy Tech VRLA & Deep Cycle Backup Batteries",
    useDataCenterVideo: false,
    bgGradient: "linear-gradient(112deg, #060c1a 0%, #091a28 45%, #0f2c3c 78%, #153c4d 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 68% at 74% 50%, rgba(255,255,255,0.24) 0%, rgba(52,211,153,0.16) 44%, transparent 74%)",
  },
  {
    tabLabel: "Solar & Isolation",
    image: "/hero/alfa-solar-unit.webp",
    alt: "Alfa Energy Tech Solar & Electrical Isolation Systems",
    useDataCenterVideo: false,
    bgGradient: "linear-gradient(112deg, #060c1a 0%, #11182d 45%, #1b2847 78%, #263457 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 68% at 74% 50%, rgba(255,255,255,0.24) 0%, rgba(242,162,29,0.16) 44%, transparent 74%)",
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
  const visual = SLIDE_VISUALS[index] || SLIDE_VISUALS[0];
  const showVideo = !!visual.useDataCenterVideo;

  return (
    <section
      className="relative w-full overflow-hidden bg-[#060c1a] border-b border-white/10 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Clean Enterprise Widescreen Hero Stage (ABB / Vertiv / KSTAR Standard) */}
      <div className="relative h-[540px] sm:h-[580px] lg:h-[640px] w-full">
        {/* FULL-BLEED BACKGROUND LAYER */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`bg-${current.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0 z-0"
          >
            {showVideo ? (
              <>
                {/* Full-Bleed Enterprise Data Center / Power Infrastructure Background Video */}
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover object-center brightness-95 contrast-110 saturate-115"
                  src="/hero/datacenter-bg.mp4"
                />
                {/* Restrained corporate overlay: readable left typography + crisp glowing studio backdrop behind right hardware */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(95deg, rgba(6,12,26,0.92) 0%, rgba(6,12,26,0.72) 38%, rgba(8,18,40,0.42) 68%, rgba(8,18,40,0.52) 100%)",
                  }}
                />
                {/* Subtle studio key light directly behind the Alfa Energy hardware lineup */}
                <div className="absolute inset-0" style={{ background: visual.keyLight }} />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060c1a] via-[#060c1a]/50 to-transparent" />
              </>
            ) : (
              <>
                <div className="absolute inset-0" style={{ background: visual.bgGradient }} />
                <div
                  className="absolute inset-0 opacity-25"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                    backgroundSize: "72px 72px",
                  }}
                />
                <div className="absolute inset-0" style={{ background: visual.keyLight }} />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#060c1a] via-[#060c1a]/40 to-transparent" />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* FOREGROUND CONTENT — Clean Two-Column Corporate Grid */}
        <div className="relative z-10 mx-auto h-full max-w-[1440px] px-6 sm:px-14 lg:px-20 pb-16 flex items-center">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT 6 COLS: Authoritative Enterprise Copy */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-[3px] w-10 bg-amber-400" />
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-400">
                      {current.badge || "ALFA ENERGY TECH"}
                    </span>
                  </div>

                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
                    {current.title}
                  </h1>

                  <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed font-normal max-w-lg drop-shadow">
                    {current.subtitle || current.description}
                  </p>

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
                        <span className="border-b border-white/40 pb-0.5 group-hover:border-amber-300 transition">
                          {current.secondary_cta_label}
                        </span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* RIGHT 6 COLS: Commanding Prepared Alfa Energy Product Lineup on ALL Slides */}
            <div className="hidden lg:flex lg:col-span-6 items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`img-${current.id}`}
                  initial={{ opacity: 0, x: 28, scale: 0.97 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -18, scale: 0.97 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex items-center justify-center w-full"
                >
                  <img
                    src={visual.image}
                    alt={visual.alt}
                    className="max-h-[455px] xl:max-h-[490px] w-auto object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.85)] brightness-105 contrast-105"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Far-Edge Prev/Next Chevrons */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/50 backdrop-blur-md text-white/80 hover:border-amber-400/70 hover:text-white hover:bg-slate-950/80 transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/50 backdrop-blur-md text-white/80 hover:border-amber-400/70 hover:text-white hover:bg-slate-950/80 transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Minimal Video Play/Pause Corner Button */}
        {showVideo && (
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={videoPlaying ? "Pause background video" : "Play background video"}
            className="absolute right-6 bottom-20 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/60 backdrop-blur-md text-white/85 hover:border-amber-400 hover:text-amber-300 transition"
          >
            {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        )}

        {/* Signature Enterprise Bottom 4-Tab Progress Bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/12 bg-[#050a16]/82 backdrop-blur-xl">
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
