"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  Images,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { mediaUrl } from "@/lib/api";
import type { Project } from "@/types";

interface Props {
  project: Project;
  related: Project[];
}

export function ProjectDetailClient({ project, related }: Props) {
  const photos = useMemo(() => {
    const all = [
      ...(project.featured_image ? [project.featured_image] : []),
      ...(project.gallery || []),
    ];
    return Array.from(new Set(all)).filter(Boolean);
  }, [project.featured_image, project.gallery]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setActiveIdx((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setActiveIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, photos.length]);

  const currentPhoto = photos[activeIdx] || project.featured_image;

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-amber-500/12 blur-[140px]" />
      <div className="pointer-events-none absolute top-96 -left-20 h-80 w-80 rounded-full bg-emerald-500/10 blur-[130px]" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-8 pb-20 space-y-10">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="btn-glass rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 text-slate-200 hover:text-amber-300"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Projects Portfolio
          </Link>
          <span className="font-mono text-xs text-slate-400">
            Case Study • {project.category}
          </span>
        </div>

        {/* Hero Glass Frame */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-[2rem] p-6 sm:p-10 space-y-6"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-mono uppercase tracking-wider text-amber-300">
              <Zap className="h-3.5 w-3.5" /> {project.category}
            </span>
            {project.capacity && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 text-xs font-mono text-emerald-300">
                {project.capacity}
              </span>
            )}
            {project.completed_date && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-mono text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" /> {project.completed_date}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight max-w-4xl">
            {project.title}
          </h1>

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-300">
            {project.client_name && (
              <span className="inline-flex items-center gap-2">
                <Building2 className="h-4 w-4 text-amber-400" />
                <strong className="text-white">{project.client_name}</strong>
              </span>
            )}
            {project.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400" />
                {project.location}
              </span>
            )}
          </div>

          {/* Interactive Main Gallery + Thumbnails */}
          {currentPhoto && (
            <div className="space-y-3 pt-2">
              <div
                onClick={() => setLightboxOpen(true)}
                className="group relative h-[320px] sm:h-[460px] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#060b18] cursor-zoom-in"
              >
                <img
                  src={mediaUrl(currentPhoto)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-35"
                />
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentPhoto}
                    src={mediaUrl(currentPhoto)}
                    alt={project.title}
                    initial={{ opacity: 0.25, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.35 }}
                    className="relative z-10 h-full w-full object-contain p-3"
                  />
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="absolute bottom-4 right-4 z-20 glass-strong rounded-xl px-3.5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-amber-400" />
                  Inspect Fullscreen ({activeIdx + 1}/{photos.length})
                </button>
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIdx((i) => (i - 1 + photos.length) % photos.length);
                      }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 glass-strong h-10 w-10 rounded-full flex items-center justify-center text-white hover:border-amber-400/50 transition"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIdx((i) => (i + 1) % photos.length);
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 glass-strong h-10 w-10 rounded-full flex items-center justify-center text-white hover:border-amber-400/50 transition"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {photos.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                        i === activeIdx
                          ? "border-amber-400 shadow-[0_0_20px_rgba(242,162,29,0.45)]"
                          : "border-white/10 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={mediaUrl(img)} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Telemetry HUD Metrics Strip */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4"
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">{m.label}</div>
                  <div className="mt-1 font-display text-base sm:text-lg font-bold text-white">{m.value}</div>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* Body & Engineering Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* Overview & Narrative */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">
                Engineering Overview
              </div>
              {project.summary && (
                <p className="text-base sm:text-lg text-white font-medium leading-relaxed">
                  {project.summary}
                </p>
              )}
              {project.description && (
                <div
                  className="alfa-prose text-sm sm:text-base pt-2 border-t border-white/10"
                  dangerouslySetInnerHTML={{ __html: project.description }}
                />
              )}
            </div>

            {/* Key Engineering Highlights */}
            {project.highlights && project.highlights.length > 0 && (
              <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
                  Key Engineering Milestones
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {project.highlights.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.06 }}
                      className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4 flex items-start gap-3"
                    >
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-200 leading-relaxed">{item}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Equipment Used */}
            {project.equipment_used && project.equipment_used.length > 0 && (
              <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
                  <Cpu className="h-4 w-4" /> Systems &amp; Hardware Deployed
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {project.equipment_used.map((eq) => (
                    <span
                      key={eq}
                      className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs sm:text-sm font-medium text-slate-100"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Engineering Consultation Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="glass-strong rounded-3xl p-6 space-y-5 border border-amber-400/25">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-mono text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Certified Installation
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Need a Similar Power Architecture?
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Share your facility load requirements and our engineers will prepare a tailored sizing proposal
                  and official quotation.
                </p>
              </div>
              <div className="space-y-2.5">
                <Link
                  href={`/contact?service=${encodeURIComponent(project.category)}&subject=${encodeURIComponent(`Similar Project Inquiry: ${project.title}`)}`}
                  className="w-full btn-energy rounded-xl py-3 px-4 text-sm inline-flex items-center justify-center gap-2"
                >
                  Request Similar Deployment <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/quotation"
                  className="w-full btn-glass rounded-xl py-3 px-4 text-sm font-semibold inline-flex items-center justify-center gap-2 text-emerald-300"
                >
                  <FileText className="h-4 w-4" /> Generate Instant PDF Quote
                </Link>
              </div>
              <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Engineering Hotline</span>
                  <a href="tel:+94112449944" className="font-mono text-white hover:text-amber-300 inline-flex items-center gap-1">
                    <Phone className="h-3 w-3 text-amber-400" /> +94 11 244 9944
                  </a>
                </div>
                <div className="flex items-center justify-between">
                  <span>Direct Email</span>
                  <a href="mailto:info@alfa.lk" className="font-mono text-amber-300 hover:underline">
                    info@alfa.lk
                  </a>
                </div>
                <div className="flex items-center justify-between">
                  <span>Photo Archive</span>
                  <span className="font-mono text-slate-300 inline-flex items-center gap-1">
                    <Images className="h-3 w-3 text-amber-400" /> {photos.length} High-Res Photos
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Deployments */}
        {related.length > 0 && (
          <section className="space-y-5 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">More Engineered Deployments</h2>
              <Link href="/projects" className="text-xs font-semibold text-amber-400 hover:underline inline-flex items-center gap-1">
                Explore All Projects <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((r) => (
                <Link key={r.id} href={`/projects/${r.slug}`} className="group glass-card rounded-3xl overflow-hidden flex flex-col">
                  <div className="h-44 bg-slate-950 overflow-hidden relative">
                    <img
                      src={mediaUrl(r.featured_image)}
                      alt={r.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[10px] font-mono text-amber-300">
                      {r.category}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col gap-2">
                    <h3 className="font-display text-base font-bold text-white group-hover:text-amber-300 transition line-clamp-2">
                      {r.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{r.summary}</p>
                    <div className="mt-auto pt-2 text-xs font-semibold text-amber-300 inline-flex items-center gap-1">
                      Inspect Project <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Glass Lightbox */}
      <AnimatePresence>
        {lightboxOpen && currentPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 glass-strong h-11 w-11 rounded-full flex items-center justify-center text-white hover:border-amber-400/50"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative max-w-6xl w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => (i - 1 + photos.length) % photos.length)}
                  className="absolute left-2 sm:left-4 z-10 glass-strong h-11 w-11 rounded-full flex items-center justify-center text-white hover:border-amber-400/50"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}

              <img
                src={mediaUrl(currentPhoto)}
                alt={project.title}
                className="max-h-[80vh] max-w-full rounded-2xl border border-white/15 shadow-2xl object-contain"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => (i + 1) % photos.length)}
                  className="absolute right-2 sm:right-4 z-10 glass-strong h-11 w-11 rounded-full flex items-center justify-center text-white hover:border-amber-400/50"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </div>

            <div className="mt-4 font-mono text-xs text-slate-300">
              {project.title} — Photo {activeIdx + 1} of {photos.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
