"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { HeroSlide } from "@/types";

interface SlideDesign {
  mode: "cinema" | "studio";
  tabLabel: string;
  image?: string;
  alt?: string;
  studioWall: string;
  keyLight: string;
  accentHex: string;
}

const SLIDE_DESIGNS: SlideDesign[] = [
  {
    mode: "cinema",
    tabLabel: "Powering The Future",
    studioWall: "linear-gradient(120deg, #050a16 0%, #09152b 100%)",
    keyLight: "none",
    accentHex: "#f2a21d",
  },
  {
    mode: "studio",
    tabLabel: "Enterprise Online UPS",
    image: "/hero/alfa-enterprise-lineup.webp",
    alt: "Alfa Energy Tech Online UPS, Modular Towers & VRLA Battery Ecosystem",
    studioWall:
      "linear-gradient(115deg, #050a16 0%, #09142a 38%, #102447 72%, #173361 100%)",
    keyLight:
      "radial-gradient(ellipse 48% 66% at 72% 48%, rgba(255,255,255,0.28) 0%, rgba(125,190,255,0.16) 40%, transparent 74%)",
    accentHex: "#38bdf8",
  },
  {
    mode: "studio",
    tabLabel: "SLine UPS Family",
    image: "/hero/alfa-sline-lineup.webp",
    alt: "Alfa Energy Tech SLine Line-Interactive UPS Family",
    studioWall:
      "linear-gradient(115deg, #050a16 0%, #0a162c 38%, #12284e 72%, #1a396c 100%)",
    keyLight:
      "radial-gradient(ellipse 50% 62% at 72% 52%, rgba(255,255,255,0.30) 0%, rgba(56,189,248,0.15) 42%, transparent 74%)",
    accentHex: "#f2a21d",
  },
  {
    mode: "studio",
    tabLabel: "VRLA & Deep Cycle",
    image: "/hero/alfa-vrla-batteries.webp",
    alt: "Alfa Energy Tech Sealed VRLA & Deep Cycle Batteries",
    studioWall:
      "linear-gradient(115deg, #050a16 0%, #081926 40%, #0e2d3d 74%, #143f52 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 60% at 72% 52%, rgba(255,255,255,0.24) 0%, rgba(52,211,153,0.16) 42%, transparent 74%)",
    accentHex: "#34d399",
  },
];

const SLIDE_DURATION_MS = 8000;

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Subtle Multi-Layer Scroll Parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgScrollY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const bgScrollScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);
  const prodScrollY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const copyScrollY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.3]);

  // Subtle Weighted Cursor Parallax (calm & refined, never jumpy)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 55, damping: 24, mass: 0.8 });
  const smoothY = useSpring(rawY, { stiffness: 55, damping: 24, mass: 0.8 });

  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const prodShiftX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const prodShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - r.left) / r.width - 0.5);
    rawY.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handleMouseLeave = () => {
    setPaused(false);
    rawX.set(0);
    rawY.set(0);
  };

  // Enforce calm slow-motion playback (0.42x) on the Data Center video
  const applySlowMotion = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.42;
    }
  }, []);

  useEffect(() => {
    applySlowMotion();
  }, [index, applySlowMotion]);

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
      v.playbackRate = 0.42;
      v.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  if (!slides.length) return null;
  const current = slides[index];
  const design = SLIDE_DESIGNS[index] || SLIDE_DESIGNS[1];
  const isCinema = design.mode === "cinema";

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#050a16] border-b border-white/10 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative min-h-[600px] lg:h-[690px] w-full flex flex-col justify-between">
        {/* LAYER 1: Full-Bleed Background Plane (Calm 0.42x Cinema OR Architectural Studio Cyclorama) */}
        <motion.div
          style={{ y: bgScrollY, scale: bgScrollScale, x: bgShiftX, translateY: bgShiftY }}
          className="pointer-events-none absolute -inset-5 z-0 will-change-transform"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`bg-${current.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="h-full w-full"
            >
              {isCinema ? (
                <>
                  {/* Pure Calm Slow-Motion (0.42x) Data Center Cinema — Soft Depth Blur, Zero Clutter */}
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    loop
                    playsInline
                    onLoadedMetadata={applySlowMotion}
                    onPlay={applySlowMotion}
                    className="h-full w-full object-cover object-center blur-[1.2px] brightness-90 contrast-105 saturate-105"
                    src="/hero/datacenter-bg.mp4"
                  />
                  {/* Refined executive gradient scrim: dark calm left, atmospheric blue depth right */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(95deg, rgba(5,10,22,0.88) 0%, rgba(5,10,22,0.68) 38%, rgba(7,15,32,0.34) 72%, rgba(5,10,22,0.45) 100%)",
                    }}
                  />
                </>
              ) : (
                <>
                  {/* Architectural Matte Studio Wall */}
                  <div className="h-full w-full" style={{ background: design.studioWall }} />
                  {/* Subtle precision architectural wall lines */}
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
                      backgroundSize: "80px 80px",
                    }}
                  />
                  {/* Clean Studio Key Light Behind Hardware */}
                  <div className="absolute inset-0" style={{ background: design.keyLight }} />

                  {/* Grounded Studio Floor Plane (Horizon Line + Subtle Matte Reflection) */}
                  <div className="absolute inset-x-0 bottom-[132px] h-px bg-gradient-to-r from-transparent via-white/18 to-transparent" />
                  <div
                    className="absolute inset-x-0 bottom-0 h-[132px]"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(14,27,54,0.65) 0%, rgba(5,10,22,0.98) 100%)",
                    }}
                  />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Bottom Transition Scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-[1] bg-gradient-to-t from-[#050a16] via-[#050a16]/45 to-transparent" />

        {/* LAYER 2: Foreground Editorial & Studio Stage */}
        <div className="relative z-10 mx-auto w-full flex-1 max-w-[1440px] px-6 sm:px-14 lg:px-20 pt-10 pb-14 lg:pt-6 lg:pb-12 flex items-center">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
            {/* LEFT: Clean Authoritative Editorial Copy */}
            <motion.div
              style={{ y: copyScrollY, opacity: copyOpacity }}
              className={`${isCinema ? "lg:col-span-8" : "lg:col-span-5"} z-20 will-change-transform`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={isCinema ? "max-w-2xl space-y-6" : "max-w-lg space-y-5"}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-[3px] w-10 transition-colors duration-500"
                      style={{ backgroundColor: design.accentHex }}
                    />
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-400">
                      {current.badge || "ALFA ENERGY TECH"}
                    </span>
                  </div>

                  <h1
                    className={`font-display font-bold leading-[1.06] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] ${
                      isCinema
                        ? "text-4xl sm:text-6xl xl:text-[68px]"
                        : "text-4xl sm:text-5xl xl:text-[54px]"
                    }`}
                  >
                    {current.title}
                  </h1>

                  <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed font-normal max-w-xl">
                    {current.subtitle || current.description}
                  </p>

                  {isCinema && current.description && (
                    <p className="text-sm sm:text-[15px] text-slate-300/90 leading-relaxed max-w-xl">
                      {current.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-6 pt-2">
                    <Link
                      href={current.cta_url || "/shop"}
                      className="btn-energy rounded-lg px-7 py-3.5 text-sm font-bold whitespace-nowrap inline-flex items-center gap-2.5"
                    >
                      <span>{current.cta_label || "Explore Catalog"}</span>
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
            </motion.div>

            {/* RIGHT (Slides 2–4 ONLY): Grounded Architectural Studio Hardware Stage */}
            {!isCinema && design.image && (
              <motion.div
                style={{ y: prodScrollY, x: prodShiftX, translateY: prodShiftY }}
                className="lg:col-span-7 flex flex-col items-center justify-end lg:justify-center will-change-transform"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`studio-${current.id}`}
                    initial={{ opacity: 0, x: 32, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.97 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex flex-col items-center justify-center w-full"
                  >
                    <img
                      src={design.image}
                      alt={design.alt || current.title}
                      className="relative z-10 w-full max-w-[540px] sm:max-w-[650px] lg:max-w-[740px] xl:max-w-[790px] max-h-[340px] sm:max-h-[430px] lg:max-h-[520px] xl:max-h-[550px] object-contain drop-shadow-[0_24px_34px_rgba(0,0,0,0.65)]"
                    />
                    {/* Grounded Studio Floor Contact Shadow (anchors hardware naturally to the floor) */}
                    <div className="pointer-events-none -mt-6 h-8 w-[76%] max-w-[580px] rounded-[100%] bg-black/75 blur-xl" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>

        {/* Minimal Far-Edge Prev/Next Chevrons */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 backdrop-blur-md text-white/80 hover:border-amber-400/70 hover:text-white hover:bg-slate-950/80 transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 backdrop-blur-md text-white/80 hover:border-amber-400/70 hover:text-white hover:bg-slate-950/80 transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Minimal Corner Video Toggle (Slide 1 only) */}
        {isCinema && (
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={videoPlaying ? "Pause ambient video" : "Play ambient video"}
            className="absolute right-6 bottom-20 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/55 backdrop-blur-md text-white/85 hover:border-amber-400 hover:text-amber-300 transition"
          >
            {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        )}

        {/* Signature ABB / Vertiv Bottom 4-Tab Progress Bar */}
        <div className="relative z-20 border-t border-white/12 bg-[#050a16]/86 backdrop-blur-xl">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 sm:grid-cols-4 px-4 sm:px-10 lg:px-14">
            {slides.map((s, i) => {
              const active = i === index;
              const tabTitle = SLIDE_DESIGNS[i]?.tabLabel || s.title;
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
