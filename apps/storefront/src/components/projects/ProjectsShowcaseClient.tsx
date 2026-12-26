"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  MapPin,
  Building2,
  ArrowUpRight,
  Search,
  Award,
  LayoutGrid,
  Images,
  Layers,
  ShieldCheck,
  Sun,
  Wind,
  Calendar,
  FileText,
} from "lucide-react";
import { mediaUrl } from "@/lib/api";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { KineticCounter } from "@/components/ui/KineticCounter";
import type { Project } from "@/types";

interface Props {
  initialProjects: Project[];
  categories: Array<{ category: string; count: number }>;
}

const categoryIcon = (cat: string) => {
  const c = cat.toLowerCase();
  if (c.includes("solar")) return Sun;
  if (c.includes("air") || c.includes("hvac")) return Wind;
  if (c.includes("ups") || c.includes("power")) return Zap;
  return Layers;
};

export function ProjectsShowcaseClient({ initialProjects, categories }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const categoryTabs = useMemo(() => {
    const list = [{ label: "All", count: initialProjects.length }];
    categories.forEach((c) => list.push({ label: c.category, count: c.count }));
    return list;
  }, [categories, initialProjects.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialProjects.filter((p) => {
      const catMatch = selectedCategory === "All" || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.client_name || "").toLowerCase().includes(q) ||
        (p.location || "").toLowerCase().includes(q) ||
        (p.capacity || "").toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q) ||
        (p.equipment_used || []).some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [initialProjects, selectedCategory, query]);

  const spotlight = useMemo(() => {
    if (selectedCategory !== "All" || query.trim()) return null;
    return filtered.find((p) => p.is_featured) || filtered[0] || null;
  }, [filtered, selectedCategory, query]);

  const gridProjects = useMemo(() => {
    if (!spotlight) return filtered;
    return filtered.filter((p) => p.id !== spotlight.id);
  }, [filtered, spotlight]);

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Glowing Orbs */}
      <div className="pointer-events-none absolute -top-28 left-1/4 h-96 w-96 rounded-full bg-emerald-500/12 blur-[130px]" />
      <div className="pointer-events-none absolute top-40 right-10 h-80 w-80 rounded-full bg-amber-500/15 blur-[120px]" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-10 pb-20 space-y-12">
        {/* Futuristic Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="glass-panel relative overflow-hidden rounded-[2rem] p-7 sm:p-11"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-emerald-400/12 blur-3xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-emerald-300 whitespace-nowrap">
                <Zap className="h-3.5 w-3.5 shrink-0" />
                Engineered Across Sri Lanka
              </div>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight text-white">
                Mission-Critical{" "}
                <span className="energy-gradient-text">Power &amp; Energy</span>{" "}
                Deployments
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                From zero-transfer-time hospital diagnostic rooms and utility control centers to high-availability
                parallel BPO racks and smart solar arrays — explore real engineering systems designed, installed,
                and commissioned by Alfa Energy Tech.
              </p>
            </div>

            {/* Telemetry Stats Grid */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Live Case Studies</div>
                <div className="mt-1 font-display text-base sm:text-lg font-bold text-amber-300">
                  <KineticCounter target={initialProjects.length} suffix="+" />
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Critical Sectors</div>
                <div className="mt-1 font-display text-base sm:text-lg font-bold text-white">Healthcare &amp; Utility</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Uptime Standard</div>
                <div className="mt-1 font-display text-base sm:text-lg font-bold text-emerald-300">
                  <KineticCounter target={99.99} decimals={2} suffix="%" />
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Coverage</div>
                <div className="mt-1 font-display text-base sm:text-lg font-bold text-white">Islandwide</div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Glassmorphic Filter Rail + Instant Search */}
        <section className="glass-panel rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {categoryTabs.map((tab) => {
              const active = selectedCategory === tab.label;
              const Icon = tab.label === "All" ? LayoutGrid : categoryIcon(tab.label);
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setSelectedCategory(tab.label)}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    active ? "text-slate-950" : "text-slate-300 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 shadow-[0_0_24px_rgba(242,162,29,0.45)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                        active ? "bg-slate-950/20 text-slate-950" : "bg-white/10 text-slate-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative lg:w-80">
            <Search className="h-4 w-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by client, kVA, city, or tech..."
              className="w-full rounded-xl border border-white/12 bg-white/[0.05] pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:border-amber-400/50 focus:outline-none transition"
            />
          </div>
        </section>

        {/* Featured Spotlight Case Study (VisionOS Specular Border) */}
        {spotlight && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link href={`/projects/${spotlight.slug}`} className="group block">
              <SpotlightCard
                glow="amber"
                tilt={false}
                roundedClass="rounded-[2rem]"
                innerRoundedClass="rounded-[30.5px]"
                innerClassName="p-5 sm:p-7"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
              {/* Organized Framed 16:10 Media Viewport */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-amber-200">
                      <Award className="h-3 w-3" /> Flagship Case Study
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-mono text-slate-200">
                      {spotlight.category}
                    </span>
                  </div>
                  {(spotlight.gallery?.length || 0) > 1 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-mono text-emerald-300">
                      <Images className="h-3 w-3" />
                      {spotlight.gallery?.length} Site Photos
                    </span>
                  )}
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#060b18] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
                  <img
                    src={mediaUrl(spotlight.featured_image)}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-35"
                  />
                  <img
                    src={mediaUrl(spotlight.featured_image)}
                    alt={spotlight.title}
                    className="relative z-10 h-full w-full object-contain p-2 transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-5 lg:py-2">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    {spotlight.client_name && (
                      <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
                        <Building2 className="h-3.5 w-3.5" /> {spotlight.client_name}
                      </span>
                    )}
                    {spotlight.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" /> {spotlight.location}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white group-hover:text-amber-300 transition leading-tight">
                    {spotlight.title}
                  </h2>

                  <p className="text-sm text-slate-300 leading-relaxed">{spotlight.summary}</p>

                  {spotlight.metrics && spotlight.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      {spotlight.metrics.slice(0, 4).map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
                        >
                          <div className="text-[10px] font-mono uppercase text-slate-400">{m.label}</div>
                          <div className="text-xs font-semibold text-white mt-0.5">{m.value}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300">
                    <ShieldCheck className="h-4 w-4" /> Commissioned &amp; Verified
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 group-hover:translate-x-1 transition-transform">
                    Inspect Case Study <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
                </div>
              </SpotlightCard>
            </Link>
          </motion.section>
        )}

        {/* Staggered Futuristic Portfolio Grid */}
        <section>
          <AnimatePresence mode="popLayout">
            {gridProjects.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {gridProjects.map((project, idx) => {
                  const Icon = categoryIcon(project.category);
                  return (
                    <motion.article
                      layout
                      key={project.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.3) }}
                    >
                      <Link
                        href={`/projects/${project.slug}`}
                        className="group glass-card rounded-3xl overflow-hidden flex flex-col h-full"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060b18]">
                          <img
                            src={mediaUrl(project.featured_image)}
                            alt={project.title}
                            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#070e20] via-[#070e20]/20 to-transparent" />

                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 backdrop-blur-xl px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-amber-300">
                              <Icon className="h-3 w-3" /> {project.category}
                            </span>
                            {(project.gallery?.length || 0) > 1 && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 backdrop-blur-xl px-2.5 py-1 text-[10px] font-mono text-slate-200">
                                <Images className="h-3 w-3" /> {project.gallery?.length}
                              </span>
                            )}
                          </div>

                          {project.capacity && (
                            <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-[#060b18]/80 backdrop-blur-xl px-3 py-1 text-[11px] font-mono text-emerald-300">
                              <Zap className="h-3 w-3 text-amber-400" /> {project.capacity}
                            </div>
                          )}
                        </div>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col gap-3.5">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                            {project.client_name && (
                              <span className="inline-flex items-center gap-1 text-slate-200 font-medium">
                                <Building2 className="h-3 w-3 text-amber-400" /> {project.client_name}
                              </span>
                            )}
                            {project.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-emerald-400" /> {project.location}
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition leading-snug line-clamp-2">
                            {project.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-slate-400 line-clamp-3 leading-relaxed">
                            {project.summary}
                          </p>

                          {project.equipment_used && project.equipment_used.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {project.equipment_used.slice(0, 3).map((eq) => (
                                <span
                                  key={eq}
                                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-slate-300"
                                >
                                  {eq}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                              <Calendar className="h-3 w-3" /> {project.completed_date || "Completed"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-400 group-hover:translate-x-1 transition-transform">
                              View Case Study <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.article>
                  );
                })}
              </motion.div>
            ) : !spotlight ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel rounded-3xl p-12 text-center space-y-3"
              >
                <p className="font-display text-lg text-white">No deployments matched your filter</p>
                <p className="text-sm text-slate-400">Try clearing the search query or selecting All Deployments.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setQuery("");
                  }}
                  className="btn-glass rounded-xl px-4 py-2 text-xs font-semibold text-amber-300"
                >
                  Reset Filters
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        {/* Bottom Consultation CTA Banner */}
        <section className="glass-panel relative overflow-hidden rounded-[2rem] p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="pointer-events-none absolute -right-12 top-0 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="space-y-2 max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              Turnkey Site Load Assessment
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Planning a Critical Power, Solar, or HVAC Project?
            </h2>
            <p className="text-sm text-slate-300">
              Our engineers conduct site audits, harmonic analysis, UPS redundancy sizing, and turnkey commissioning
              anywhere in Sri Lanka.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <Link
              href="/contact?service=UPS%20Systems"
              className="btn-energy rounded-xl px-6 py-3 text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              Book Engineering Consultation <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/quotation"
              className="btn-glass rounded-xl px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <FileText className="h-4 w-4 text-emerald-400" /> Instant PDF Quote
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
