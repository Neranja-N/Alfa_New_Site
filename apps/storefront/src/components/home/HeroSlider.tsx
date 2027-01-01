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
  mode: "cinema" | "studio" | "showcase";
  tabLabel: string;
  image?: string;
  alt?: string;
  pills?: string[];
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
    mode: "showcase",
    tabLabel: "VRLA & Deep Cycle",
    image: "/hero/alfa-energy-storage-showcase.jpg?v=3",
    alt: "Alfa Energy Storage Solutions — LiFePO4 Battery Modules & Deep Cycle VRLA Batteries",
    pills: ["Lithium LiFePO4", "Deep Cycle VRLA"],
    studioWall:
      "linear-gradient(115deg, #050a16 0%, #07161a 42%, #0c2624 76%, #10322b 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 60% at 72% 52%, rgba(242,162,29,0.14) 0%, rgba(52,211,153,0.14) 44%, transparent 76%)",
    accentHex: "#34d399",
  },
  {
    mode: "showcase",
    tabLabel: "Isolation Transformers",
    image: "/hero/alfa-isolation-transformers-showcase.jpg",
    alt: "Alfa Energy Galvanic Isolation Transformers — Single Phase & Three Phase 1 kVA to 1000+ kVA",
    pills: ["Single & Three Phase", "1 kVA – 1000+ kVA"],
    studioWall:
      "linear-gradient(115deg, #050a16 0%, #08151d 42%, #0e2220 76%, #142a24 100%)",
    keyLight:
      "radial-gradient(ellipse 46% 60% at 72% 52%, rgba(242,162,29,0.16) 0%, rgba(52,211,153,0.14) 44%, transparent 76%)",
    accentHex: "#f2a21d",
  },
];

const SLIDE_DURATION_MS = 8000;

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: "NEXT-GEN POWER PROTECTION",
    title: "Powering The Future, Today.",
    subtitle:
      "We help become more productive, efficient and sustainable With INTEGRATED POWER SOLUTIONS",
    description:
      "Zero-transfer-time power architectures engineered for Sri Lanka’s mission-critical data centers, healthcare facilities, and modern enterprises.",
    cta_label: "Explore Catalog",
    cta_url: "/shop",
    secondary_cta_label: "Request Quotation",
    secondary_cta_url: "/quotation",
    media_type: "video",
    media_url: "/media/hero/alfa-hero.mp4",
    accent_color: "#f2a21d",
  },
  {
    id: 2,
    badge: "ALFA NEO PLUS SERIES • 1KVA – 10KVA",
    title: "Pure Sine Wave Precision.",
    subtitle: "Up to 98.5% ECO Efficiency • 0ms Transfer Time",
    description:
      "Active Power Factor Correction (0.99) with wide 110–300V input tolerance, smart digital diagnostics, and downloadable technical datasheets.",
    cta_label: "Shop Online UPS",
    cta_url: "/shop?category=ups",
    secondary_cta_label: "Compare Models",
    secondary_cta_url: "/compare",
    media_type: "image",
    media_url: "/media/2024/10/14.png",
    accent_color: "#32a064",
  },
  {
    id: 3,
    badge: "VRLA & DEEP CYCLE BATTERIES",
    title: "Unbreakable Energy Reserve.",
    subtitle: "Alfa Energy & Power Kingdom — 5Ah to 100Ah",
    description:
      "Maintenance-free AGM and deep-cycle batteries built for high discharge resilience, long float service life, and continuous islandwide backup.",
    cta_label: "Shop Batteries",
    cta_url: "/shop?category=battery",
    secondary_cta_label: "Battery Buy-Back",
    secondary_cta_url: "/blog/recycling-and-take-back-programs-for-batteries",
    media_type: "image",
    media_url: "/media/2026/03/65AHD-.jpeg",
    accent_color: "#38bdf8",
  },
  {
    id: 4,
    badge: "SOLAR HYBRID & ISOLATION",
    title: "ENERGY STORAGE SOLUTIONS",
    subtitle: "High-Performance Batteries for Solar, Industrial & Backup Power",
    description:
      "Engineered clean power conversion and medical-grade electrical isolation backed by Alfa Energy Tech’s certified Colombo engineering team.",
    cta_label: "Shop Inverters",
    cta_url: "/shop?category=inverters",
    secondary_cta_label: "Isolation Transformers",
    secondary_cta_url: "/shop?category=isolation-transformer",
    media_type: "image",
    media_url: "/media/2024/10/10-2-1.jpg",
    accent_color: "#f2a21d",
  },
  {
    id: 5,
    badge: "ULTRA-ISOLATION & NOISE-SUPPRESSION",
    title: "GALVANIC ISOLATION TRANSFORMERS",
    subtitle: "Single Phase & Three Phase Systems • 1 kVA to 1000+ kVA",
    description:
      "Medical-grade and industrial galvanic isolation transformers engineered to eliminate earth-to-neutral noise, voltage spikes, and harmonic distortion.",
    cta_label: "Explore Transformers",
    cta_url: "/solutions/isolation-transformers",
    secondary_cta_label: "Shop Models",
    secondary_cta_url: "/shop?category=isolation-transformer",
    media_type: "image",
    media_url: "/hero/alfa-isolation-transformers-showcase.jpg",
    accent_color: "#f2a21d",
  },
];

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : FALLBACK_SLIDES;
  return <HeroSliderStage slides={activeSlides} />;
}

function HeroSliderStage({ slides }: { slides: HeroSlide[] }) {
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

  const safeIndex = index < slides.length ? index : 0;
  const current = slides[safeIndex];
  const design = SLIDE_DESIGNS[safeIndex] || SLIDE_DESIGNS[1];
  const isCinema = design.mode === "cinema";
  const isShowcase = design.mode === "showcase";

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#050a16] border-b border-white/10 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative min-h-[600px] lg:h-[690px] w-full flex flex-col justify-between">
        {/* LAYER 1: Full-Bleed Background Plane (Smooth Native 30fps Cinema OR Architectural Studio Cyclorama) */}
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
                  {/* Naturally Slow, Smooth Native 30fps Data Center Fiber-Optics & Server Hardware */}
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="h-full w-full object-cover object-center"
                    src="/hero/datacenter-slow.mp4"
                  />
                  {/* Refined executive gradient scrim: calm readable left, rich hardware depth right */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(95deg, rgba(5,10,22,0.86) 0%, rgba(5,10,22,0.62) 38%, rgba(6,13,28,0.26) 72%, rgba(5,10,22,0.38) 100%)",
                    }}
                  />
                </>
              ) : isShowcase && design.image ? (
                <>
                  {/* Full-Bleed Architectural Energy Storage Showroom (Zero-Crop Right-Anchored 16:9 Stage) */}
                  <div className="h-full w-full bg-[#050a16]" />
                  <div className="hidden lg:block absolute inset-y-0 right-0 h-full aspect-[16/9]">
                    <img
                      src={design.image}
                      alt={design.alt || current.title}
                      className="h-full w-full object-cover object-center"
                    />
                    {/* Seamless Feathered Left-Edge Blend into Obsidian #050a16 */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(90deg, #050a16 0%, rgba(5,10,22,0.92) 14%, rgba(5,10,22,0.52) 28%, rgba(5,10,22,0.12) 40%, transparent 52%)",
                      }}
                    />
                  </div>
                  {/* Subtle Left Editorial Contrast & Top/Bottom Obsidian Vignette */}
                  <div
                    className="hidden lg:block absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(92deg, rgba(5,10,22,0.96) 0%, rgba(5,10,22,0.78) 28%, rgba(5,10,22,0.22) 44%, transparent 58%)",
                    }}
                  />
                  <div
                    className="hidden lg:block absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(5,10,22,0.42) 0%, transparent 20%, transparent 78%, rgba(5,10,22,0.86) 100%)",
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
                    {current.title === "Clean Energy Meets Galvanic Safety."
                      ? "ENERGY STORAGE SOLUTIONS"
                      : current.title}
                  </h1>

                  <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed font-normal max-w-xl">
                    {(current.subtitle ===
                    "True Online Double-Conversion UPS & Industrial Energy Systems"
                      ? "We help become more productive, efficient and sustainable With INTEGRATED POWER SOLUTIONS"
                      : current.subtitle ===
                        "Huawei Smart Inverters & 1–10 kVA Isolation Transformers"
                      ? "High-Performance Batteries for Solar, Industrial & Backup Power"
                      : current.subtitle) || current.description}
                  </p>

                  {design.pills && design.pills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                      {design.pills.map((pill, pIdx) => (
                        <span
                          key={pill}
                          className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-md ${
                            pIdx === 0
                              ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-200"
                              : "border-amber-400/35 bg-amber-400/10 text-amber-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              pIdx === 0 ? "bg-emerald-400" : "bg-amber-400"
                            }`}
                          />
                          {pill}
                        </span>
                      ))}
                    </div>
                  )}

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

            {/* RIGHT (Slides 2–3 Studio Stage) OR Mobile Framed Visual for Showcase Slide 4 */}
            {!isCinema && !isShowcase && design.image && (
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

            {isShowcase && design.image && (
              <div className="lg:hidden w-full">
                <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#050a16] shadow-[0_20px_45px_rgba(0,0,0,0.65)]">
                  <img
                    src={design.image}
                    alt={design.alt || current.title}
                    className="w-full aspect-[16/9] object-cover object-[72%_50%]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a16]/55 via-transparent to-transparent" />
                </div>
              </div>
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

        {/* Signature ABB / Vertiv Bottom Tab Progress Bar */}
        <div className="relative z-20 border-t border-white/12 bg-[#050a16]/86 backdrop-blur-xl">
          <div
            className={`mx-auto grid max-w-[1440px] grid-cols-2 px-4 sm:px-10 lg:px-14 ${
              slides.length >= 5 ? "sm:grid-cols-5" : "sm:grid-cols-4"
            }`}
          >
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
