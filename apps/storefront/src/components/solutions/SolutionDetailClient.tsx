"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BatteryCharging,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  Gauge,
  MapPin,
  MessageCircle,
  Settings,
  ShieldCheck,
  Sun,
  Thermometer,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import { mediaUrl } from "@/lib/api";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ProductCard } from "@/components/product/ProductCard";
import { ENERGY_SOLUTIONS, type EnergySolution, type SolutionAccent } from "@/data/solutions";
import type { Product, Project } from "@/types";

const WHATSAPP_NUMBER = "94777688628";

const ICON_MAP = {
  Zap,
  BatteryCharging,
  Wrench,
  Cpu,
  Sun,
  Wind,
  ShieldCheck,
  Gauge,
  Clock,
  Thermometer,
  CheckCircle2,
  Settings,
  Award,
};

const ACCENT_STYLES: Record<
  SolutionAccent,
  {
    badge: string;
    text: string;
    iconBox: string;
    glowBg: string;
    pillActive: string;
    dot: string;
  }
> = {
  amber: {
    badge: "border-amber-400/35 bg-amber-400/10 text-amber-300",
    text: "text-amber-400",
    iconBox: "border-amber-400/30 bg-amber-400/15 text-amber-300",
    glowBg: "bg-amber-400/18",
    pillActive: "from-amber-400 via-amber-300 to-emerald-400 shadow-[0_0_24px_rgba(242,162,29,0.38)]",
    dot: "bg-amber-400",
  },
  emerald: {
    badge: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
    text: "text-emerald-400",
    iconBox: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
    glowBg: "bg-emerald-400/18",
    pillActive: "from-emerald-400 via-emerald-300 to-amber-300 shadow-[0_0_24px_rgba(52,211,153,0.38)]",
    dot: "bg-emerald-400",
  },
};

export function SolutionDetailClient({
  solution,
  products,
  relatedProjects,
}: {
  solution: EnergySolution;
  products: Product[];
  relatedProjects: Project[];
}) {
  const [activeTypeId, setActiveTypeId] = useState(solution.systemTypes[0]?.id ?? "");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const a = ACCENT_STYLES[solution.accent];
  const HeroIcon = ICON_MAP[solution.icon] || Zap;
  const activeType =
    solution.systemTypes.find((t) => t.id === activeTypeId) || solution.systemTypes[0];

  const siblingSolutions = ENERGY_SOLUTIONS.filter((s) => s.slug !== solution.slug);
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(solution.whatsappPrompt)}`;
  const hasProducts = products.length > 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-6 pb-20 space-y-14 sm:space-y-20">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
        <Link href="/" className="hover:text-white transition">Home</Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-50" />
        <Link href="/#energy-solutions" className="hover:text-white transition">
          Comprehensive Energy Solutions
        </Link>
        {solution.parentSolution && (
          <>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <Link
              href={`/solutions/${solution.parentSolution.slug}`}
              className="hover:text-white transition"
            >
              {solution.parentSolution.title}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5 opacity-50" />
        <span className="text-slate-200 font-medium">{solution.shortTitle}</span>
      </nav>

      {/* 1. PROLINK-INSPIRED FULL-BLEED CINEMATIC HERO BANNER */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-[#050914] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]"
      >
        {/* Crisp stationary full-bleed editorial backdrop */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={solution.heroImage}
            alt={solution.heroImageAlt}
            className="h-full w-full object-cover object-[72%_center] opacity-90"
          />
          {/* Balanced directional scrim: crisp dark left for text, clearer right so real Alfa hardware pops */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#040814]/94 via-[#050a18]/58 to-[#040814]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040814]/92 via-transparent to-[#040814]/32" />
        </div>

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full blur-[120px] ${a.glowBg}`}
        />

        <div className="relative z-10 p-6 sm:p-10 lg:p-14 flex flex-col justify-between min-h-[460px] lg:min-h-[540px] gap-10">
          {/* Main Hero Content */}
          <div className="max-w-2xl space-y-5 pt-2 sm:pt-6">
            <span
              className={`inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-3.5 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] ${a.badge}`}
            >
              <HeroIcon className="h-3.5 w-3.5" />
              {solution.eyebrow}
            </span>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[58px] font-bold text-white leading-[1.04] tracking-tight drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
              {solution.headline}
              <br />
              <span className="energy-gradient-text">{solution.headlineAccent}</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl">
              {solution.heroDescription}
            </p>

            {solution.heroBullets && solution.heroBullets.length > 0 && (
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200/90 max-w-xl">
                {solution.heroBullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${a.dot}`} />
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Primary CTAs — NO Quotation PDF button here */}
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#product-range"
                className="btn-energy rounded-2xl px-6 py-3.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                {hasProducts ? solution.productRangeTitle : solution.ctaLabel}
                {hasProducts ? <ArrowDown className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-emerald-400/40 bg-[#061516]/75 backdrop-blur-xl px-5 py-3.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 text-emerald-300 hover:bg-emerald-500/20 transition w-full sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Engineer
              </a>
            </div>

            {solution.subSolutions && solution.subSolutions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400 mr-1">
                  Dedicated Guides:
                </span>
                {solution.subSolutions.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/solutions/${sub.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#060b18]/75 backdrop-blur-xl px-3.5 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/50 hover:text-white transition"
                  >
                    {sub.label} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Frosted Telemetry Spec Strip (Prolink flagship style) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {solution.stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.14 + idx * 0.05 }}
                className="rounded-2xl border border-white/15 bg-[#060b18]/68 backdrop-blur-xl p-4"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-300/80">
                  {stat.label}
                </div>
                <div className={`font-display text-lg sm:text-2xl font-bold mt-1 ${a.text}`}>
                  {stat.value}
                </div>
                <div className="text-[11px] text-slate-300/75 mt-0.5">{stat.detail}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 2. INTERACTIVE SYSTEM TYPES / CONFIGURATIONS (Shared-Element Spring Tabs) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className={`text-xs font-mono uppercase tracking-[0.22em] mb-1.5 ${a.text}`}>
              Architecture &amp; Capabilities
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
              {solution.systemTypesTitle}
            </h2>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-3.5 sm:p-6 space-y-5">
          {/* Tabs */}
          <div
            className={`grid gap-1.5 rounded-2xl border border-white/10 bg-[#050916]/80 p-1.5 ${
              solution.systemTypes.length === 4
                ? "grid-cols-2 lg:grid-cols-4"
                : "grid-cols-1 sm:grid-cols-3"
            }`}
          >
            {solution.systemTypes.map((type) => {
              const active = type.id === activeTypeId;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setActiveTypeId(type.id)}
                  className={`relative rounded-xl px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    active ? "text-slate-950" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`solution-tab-${solution.slug}`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={`absolute inset-0 rounded-xl bg-gradient-to-r ${a.pillActive}`}
                    />
                  )}
                  <span className="relative z-10">{type.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Type Detail Card */}
          <AnimatePresence mode="wait">
            {activeType && (
              <motion.div
                key={activeType.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-7"
              >
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${a.badge}`}>
                      {activeType.badge}
                    </span>
                    <span className="font-mono text-[11px] text-slate-300">
                      {activeType.specLabel}: <strong className="text-white">{activeType.specValue}</strong>
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                    {activeType.headline}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeType.description}
                  </p>
                  <div className="rounded-xl border border-white/10 bg-[#050916]/60 px-4 py-3 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                      Ideal For
                    </span>
                    <span className="text-slate-200">{activeType.idealFor}</span>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Key Engineering Highlights
                    </div>
                    {activeType.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-200"
                      >
                        <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${a.text}`} />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* 3. CORE BENEFITS GRID (SpotlightCard) */}
      <section className="space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-1.5">
            Engineering Advantage
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
            {solution.benefitsTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {solution.benefits.map((b, idx) => {
            const BIcon = ICON_MAP[b.icon] || ShieldCheck;
            return (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: idx * 0.05 }}
              >
                <SpotlightCard glow={solution.accent} tilt={false} className="h-full" innerClassName="p-6">
                  <div className="space-y-3.5">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${a.iconBox}`}>
                      <BIcon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{b.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{b.description}</p>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. TECHNICAL COMPARISON MATRIX & APPLICATIONS */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <div className="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
          <div>
            <div className={`text-[11px] font-mono uppercase tracking-[0.2em] mb-1 ${a.text}`}>
              Quick Reference
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {solution.specTableTitle}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/12 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400">
                  {solution.specTableHeaders.map((h) => (
                    <th key={h} className="py-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {solution.specRows.map((row) => (
                  <tr key={row.parameter} className="hover:bg-white/[0.02] transition">
                    <td className="py-3.5 pr-4 font-semibold text-white whitespace-nowrap">{row.parameter}</td>
                    <td className="py-3.5 pr-4 text-slate-200">{row.primary}</td>
                    <td className="py-3.5 pr-4 text-slate-300">{row.secondary}</td>
                    {solution.specTableHeaders.length === 4 && (
                      <td className="py-3.5 text-slate-300">{row.tertiary ?? "—"}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 glass-panel rounded-3xl p-5 sm:p-7 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-400 mb-1">
                Sectors Served
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Key Applications
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {solution.applications.map((app) => (
                <span
                  key={app}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-200"
                >
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${a.dot}`} />
                  {app}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <Link
              href="/contact"
              className="btn-glass w-full rounded-xl py-3 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2 text-amber-300 hover:border-amber-400/40"
            >
              Schedule On-Site Assessment <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 5. RELATED COMMISSIONED PROJECTS (Real Verified Case Studies) */}
      {relatedProjects.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-1.5">
                Proven in Sri Lanka
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Related Commissioned Deployments
              </h2>
            </div>
            <Link
              href="/projects"
              className="btn-glass rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              View All Projects <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="glass-card rounded-3xl overflow-hidden flex flex-col group"
              >
                <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={mediaUrl(project.featured_image)}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-[#060b18]/85 backdrop-blur-md px-2.5 py-1 font-mono text-[10px] font-bold text-amber-300">
                    {project.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      {project.client_name && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3 w-3 text-amber-400" /> {project.client_name}
                        </span>
                      )}
                      {project.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-emerald-400" /> {project.location}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-white line-clamp-2 group-hover:text-amber-300 transition">
                      {project.title}
                    </h3>
                  </div>
                  <div className="pt-2 border-t border-white/8 flex items-center justify-between text-xs font-semibold text-amber-400">
                    <span className="font-mono text-[11px] text-emerald-300">{project.capacity}</span>
                    <span className="inline-flex items-center gap-1">Case Study <ArrowUpRight className="h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. SOLUTION FAQs (SEO FAQPage Schema paired) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
        className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-amber-400 mb-1">
              Technical Answers
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <Link href="/faqs" className="text-xs font-semibold text-amber-300 hover:underline inline-flex items-center gap-1">
            All Technical FAQs &amp; Sizing Tool <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {solution.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={faq.question}
                className="rounded-2xl border border-white/10 bg-white/[0.025] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white hover:bg-white/[0.03] transition cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-amber-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* 7. SPECIFIC CATEGORY PRODUCT RANGE (MANDATORY AT BOTTOM) */}
      <motion.section
        id="product-range"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="scroll-mt-28 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-white/12 pt-10">
          <div className="space-y-1.5 max-w-2xl">
            <div className={`text-xs font-mono uppercase tracking-[0.22em] ${a.text}`}>
              {hasProducts ? `${products.length} Available Models` : "Tailored Engineering & Quotation"}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
              {solution.productRangeTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {solution.productRangeSubtitle}
            </p>
          </div>
          {solution.categorySlug && hasProducts && (
            <Link
              href={`/shop?category=${solution.categorySlug}`}
              className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
            >
              View All in Shop <ArrowRight className="h-4 w-4 text-amber-400" />
            </Link>
          )}
        </div>

        {hasProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : null}

        {/* Service / Custom Quote Callout (always shown for service/HVAC lines, clean compact finish) */}
        {(solution.isServiceOnly || !hasProducts) && (
          <div className="relative overflow-hidden rounded-[2rem] glass-strong border border-white/15 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className={`pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-[90px] ${a.glowBg}`} />
            <div className="relative z-10 space-y-2 max-w-2xl">
              <div className={`font-mono text-[11px] uppercase tracking-[0.2em] ${a.text}`}>
                Colombo Showroom &amp; Islandwide Team
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {solution.ctaLabel}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Share your equipment capacity, floor area, or fault description and our engineering desk will prepare a clear LKR quotation or schedule an on-site visit.
              </p>
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-energy rounded-2xl px-6 py-3.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="h-4 w-4" /> Chat +94 77 768 8628
              </a>
              <Link
                href="/contact"
                className="btn-glass rounded-2xl px-6 py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                Contact Form <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </motion.section>

      {/* 8. SIBLING SOLUTIONS CROSS-NAVIGATION (SEO Internal Linking) */}
      <section className="space-y-5 pt-4 border-t border-white/10">
        <div className="text-xs font-mono uppercase tracking-[0.22em] text-slate-400">
          Explore Other Comprehensive Energy Solutions
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {siblingSolutions.map((sib) => {
            const SIcon = ICON_MAP[sib.icon] || Zap;
            return (
              <Link
                key={sib.slug}
                href={`/solutions/${sib.slug}`}
                className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div className="relative h-24 w-full overflow-hidden bg-[#050914]">
                  <img
                    src={sib.heroImage}
                    alt={sib.heroImageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1328] via-transparent to-transparent" />
                  <SIcon className="absolute bottom-2 left-3 h-4 w-4 text-amber-300 drop-shadow" />
                </div>
                <div className="p-3.5 flex flex-col justify-between gap-2 flex-1">
                  <div className="font-display text-sm font-bold text-white group-hover:text-amber-300 transition leading-snug">
                    {sib.shortTitle}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 group-hover:text-white inline-flex items-center gap-1">
                    Explore <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
