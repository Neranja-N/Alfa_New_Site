"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, FileText, ShieldCheck, Zap, Clock, Award } from "lucide-react";
import { mediaUrl } from "@/lib/api";
import type { HeroSlide } from "@/types";

export function HeroSlider({
  slides,
  stats,
}: {
  slides: HeroSlide[];
  stats?: { products_count: number; orders_fulfilled: number; categories_count: number; warranty_support: string };
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(1, count)), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + Math.max(1, count)) % Math.max(1, count)), [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const t = setInterval(next, 6800);
    return () => clearInterval(t);
  }, [paused, count, next]);

  if (!slides.length) return null;
  const current = slides[index];

  return (
    <section
      className="relative w-full overflow-hidden border-b border-white/10 bg-[#040712]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Dynamic Ambient Background Glow */}
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[540px] w-[540px] rounded-full opacity-25 blur-[130px] transition-colors duration-1000"
        style={{ backgroundColor: current.accent_color || "#f2a21d" }}
      />
      <div className="pointer-events-none absolute bottom-0 left-[-8%] h-[420px] w-[420px] rounded-full bg-emerald-500/15 blur-[120px]" />

      {/* Background Media Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0"
        >
          {current.media_type === "video" && current.media_url ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover opacity-35"
              src={mediaUrl(current.media_url)}
            />
          ) : current.media_url ? (
            <div className="absolute inset-0 flex items-center justify-end pr-[5%] opacity-25 lg:opacity-100">
              <div className="relative hidden lg:flex h-[460px] w-[460px] items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-white/[0.08] to-transparent backdrop-blur-md p-10 shadow-2xl">
                <img
                  src={mediaUrl(current.media_url)}
                  alt={current.title}
                  className="max-h-[340px] max-w-[340px] object-contain drop-shadow-[0_25px_45px_rgba(0,0,0,0.7)]"
                />
              </div>
            </div>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-[#040712] via-[#040712]/90 to-[#040712]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040712] via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:min-h-[640px] flex flex-col justify-between">
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              {current.badge && (
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-amber-300 backdrop-blur-md">
                  <Zap className="h-3.5 w-3.5" />
                  {current.badge}
                </div>
              )}

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[68px] font-bold leading-[1.05] tracking-tight text-white">
                {current.title}
              </h1>

              {current.subtitle && (
                <p className="font-display text-lg sm:text-xl font-medium text-amber-300/95">
                  {current.subtitle}
                </p>
              )}

              {current.description && (
                <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
                  {current.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3.5 pt-3">
                {current.cta_label && (
                  <Link
                    href={current.cta_url || "/shop"}
                    className="btn-energy rounded-2xl px-6 py-3.5 text-sm inline-flex items-center gap-2"
                  >
                    {current.cta_label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {current.secondary_cta_label && (
                  <Link
                    href={current.secondary_cta_url || "/quotation"}
                    className="btn-glass rounded-2xl px-6 py-3.5 text-sm font-semibold inline-flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4 text-emerald-400" />
                    {current.secondary_cta_label}
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide Controls + Glass Telemetry Strip */}
        <div className="mt-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          {/* Controls */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="flex h-11 w-11 items-center justify-center rounded-xl glass-panel text-white hover:border-amber-400/50 hover:text-amber-400 transition"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="flex h-11 w-11 items-center justify-center rounded-xl glass-panel text-white hover:border-amber-400/50 hover:text-amber-400 transition"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="font-mono text-xs text-slate-400">
              <span className="text-white font-bold">0{index + 1}</span> / 0{count}
            </div>

            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? "w-10 bg-amber-400" : "w-3 bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Floating Glass Stats Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 glass-panel rounded-2xl p-4">
            <div className="flex items-center gap-2.5 pr-3 border-r border-white/10">
              <Zap className="h-5 w-5 text-amber-400 shrink-0" />
              <div>
                <div className="font-mono text-base font-bold text-white">{stats?.products_count ?? 37}+</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Power Systems</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 sm:pr-3 sm:border-r border-white/10">
              <Award className="h-5 w-5 text-emerald-400 shrink-0" />
              <div>
                <div className="font-mono text-base font-bold text-white">{stats?.orders_fulfilled ?? 475}+</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Orders Delivered</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pr-3 border-r border-white/10">
              <ShieldCheck className="h-5 w-5 text-cyan-400 shrink-0" />
              <div>
                <div className="font-mono text-base font-bold text-white">0 ms</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Online Transfer</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-amber-300 shrink-0" />
              <div>
                <div className="font-mono text-base font-bold text-white">24/7</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">LK Tech Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
