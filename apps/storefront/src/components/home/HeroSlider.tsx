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

interface SlideVisual {
  tabLabel: string;
  image: string;
  alt: string;
  useDataCenterVideo?: boolean;
  bgGradient: string;
  keyLight: string;
  accentHex: string;
}

const SLIDE_VISUALS: SlideVisual[] = [
  {
    tabLabel: "Powering The Future",
    image: "/hero/alfa-enterprise-lineup.webp",
    alt: "Alfa Energy Tech Online UPS, Modular Towers & VRLA Battery Ecosystem",
    useDataCenterVideo: true,
    bgGradient: "linear-gradient(112deg, #060c1a 0%, #0a162e 45%, #13284f 100%)",
    keyLight:
      "radial-gradient(ellipse 52% 72% at 68% 50%, rgba(255,255,255,0.28) 0%, rgba(56,189,248,0.18) 42%, transparent 74%)",
    accentHex: "#f2a21d",
  },
  {
    tabLabel: "SLine UPS Family",
    image: "/hero/alfa-sline-lineup.webp",
    alt: "Alfa Energy Tech SLine Line-Interactive UPS Family",
    useDataCenterVideo: false,
    bgGradient: "linear-gradient(112deg, #050b18 0%, #0a1833 42%, #132c57 74%, #1c3d75 100%)",
    keyLight:
      "radial-gradient(ellipse 52% 72% at 68% 50%, rgba(255,255,255,0.28) 0%, rgba(56,189,248,0.16) 44%, transparent 74%)",
    accentHex: "#38bdf8",
  },
  {
    tabLabel: "VRLA & Deep Cycle",
    image: "/hero/alfa-vrla-batteries.webp",
    alt: "Alfa Energy Tech VRLA & Deep Cycle Backup Batteries",
    useDataCenterVideo: false,
    bgGradient: "linear-gradient(112deg, #050b18 0%, #091d2c 45%, #0f3042 78%, #164458 100%)",
    keyLight:
      "radial-gradient(ellipse 52% 72% at 68% 50%, rgba(255,255,255,0.25) 0%, rgba(52,211,153,0.18) 44%, transparent 74%)",
    accentHex: "#34d399",
  },
  {
    tabLabel: "Solar & Isolation",
    image: "/hero/alfa-solar-unit.webp",
    alt: "Alfa Energy Tech Solar & Electrical Isolation Systems",
    useDataCenterVideo: false,
    bgGradient: "linear-gradient(112deg, #060c1a 0%, #121b33 45%, #1d2d52 78%, #293c66 100%)",
    keyLight:
      "radial-gradient(ellipse 52% 72% at 68% 50%, rgba(255,255,255,0.26) 0%, rgba(242,162,29,0.18) 44%, transparent 74%)",
    accentHex: "#f2a21d",
  },
];

const SLIDE_DURATION_MS = 7500;

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  // 1. Scroll-Driven Multi-Layer Parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgScrollY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const bgScrollScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.14]);
  const gridScrollY = useTransform(scrollYProgress, [0, 1], [0, 65]);
  const productScrollY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const copyScrollY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const copyScrollOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  // 2. Smooth Spring Cursor 3D Parallax
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 75, damping: 22, mass: 0.6 });
  const mouseY = useSpring(rawMouseY, { stiffness: 75, damping: 22, mass: 0.6 });

  const bgMouseX = useTransform(mouseX, [-0.5, 0.5], [14, -14]);
  const bgMouseY = useTransform(mouseY, [-0.5, 0.5], [10, -10]);
  const glowMouseX = useTransform(mouseX, [-0.5, 0.5], [-26, 26]);
  const glowMouseY = useTransform(mouseY, [-0.5, 0.5], [-18, 18]);
  const prodMouseX = useTransform(mouseX, [-0.5, 0.5], [-18, 18]);
  const prodMouseY = useTransform(mouseY, [-0.5, 0.5], [-12, 12]);
  const prodRotateY = useTransform(mouseX, [-0.5, 0.5], [-3.2, 3.2]);
  const prodRotateX = useTransform(mouseY, [-0.5, 0.5], [1.8, -1.8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawMouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawMouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setPaused(false);
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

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
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#060c1a] border-b border-white/10 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Grand Enterprise Parallax Viewport */}
      <div className="relative min-h-[640px] lg:h-[710px] w-full flex flex-col justify-between">
        {/* LAYER 1: Deep Background Parallax Plane (Video / Corporate Gradient) */}
        <motion.div
          style={{
            y: bgScrollY,
            scale: bgScrollScale,
            x: bgMouseX,
            translateY: bgMouseY,
          }}
          className="pointer-events-none absolute -inset-6 z-0 will-change-transform"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`bg-${current.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="h-full w-full"
            >
              {showVideo ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover object-center brightness-95 contrast-110 saturate-115"
                    src="/hero/datacenter-bg.mp4"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(96deg, rgba(6,12,26,0.92) 0%, rgba(6,12,26,0.72) 34%, rgba(8,18,40,0.38) 66%, rgba(8,18,40,0.48) 100%)",
                    }}
                  />
                </>
              ) : (
                <div className="h-full w-full" style={{ background: visual.bgGradient }} />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* LAYER 2: Mid-Depth Architectural Grid & Dynamic Key Light Parallax Plane */}
        <motion.div
          style={{ y: gridScrollY, x: glowMouseX, translateY: glowMouseY }}
          className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
        >
          {!showVideo && (
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
                backgroundSize: "72px 72px",
              }}
            />
          )}
          <div
            className="absolute inset-0 transition-all duration-700"
            style={{ background: visual.keyLight }}
          />
        </motion.div>

        {/* Soft Bottom Edge Vignette into Page */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 z-[2] bg-gradient-to-t from-[#060c1a] via-[#060c1a]/55 to-transparent" />

        {/* LAYER 3: Foreground Content Stage (5-Col Editorial Copy + 7-Col Oversized Hardware Showcase) */}
        <div className="relative z-10 mx-auto w-full flex-1 max-w-[1440px] px-6 sm:px-14 lg:px-20 pt-10 pb-20 lg:pt-6 lg:pb-16 flex items-center">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
            {/* LEFT 5 COLS: Clean Authoritative Editorial Typography */}
            <motion.div
              style={{ y: copyScrollY, opacity: copyScrollOpacity }}
              className="lg:col-span-5 z-20 will-change-transform"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-[3px] w-10 transition-colors duration-500"
                      style={{ backgroundColor: visual.accentHex }}
                    />
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-400">
                      {current.badge || "ALFA ENERGY TECH"}
                    </span>
                  </div>

                  <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-bold leading-[1.06] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
                    {current.title}
                  </h1>

                  <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed font-normal max-w-md drop-shadow">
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
            </motion.div>

            {/* RIGHT 7 COLS: Oversized, Commanding 3D-Parallax Real Alfa Hardware Showcase */}
            <motion.div
              style={{
                y: productScrollY,
                x: prodMouseX,
                translateY: prodMouseY,
                rotateY: prodRotateY,
                rotateX: prodRotateX,
                transformPerspective: 1200,
              }}
              className="lg:col-span-7 flex items-center justify-center lg:justify-end will-change-transform"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`img-${current.id}`}
                  initial={{ opacity: 0, x: 40, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24, scale: 0.96 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex items-center justify-center w-full"
                >
                  <img
                    src={visual.image}
                    alt={visual.alt}
                    className="w-full max-w-[540px] sm:max-w-[640px] lg:max-w-[740px] xl:max-w-[780px] max-h-[340px] sm:max-h-[440px] lg:max-h-[545px] xl:max-h-[580px] object-contain drop-shadow-[0_32px_55px_rgba(0,0,0,0.88)] brightness-106 contrast-105"
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>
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

        {/* Signature Bottom 4-Tab Interactive Progress Bar */}
        <div className="relative z-20 border-t border-white/12 bg-[#050a16]/84 backdrop-blur-xl">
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
