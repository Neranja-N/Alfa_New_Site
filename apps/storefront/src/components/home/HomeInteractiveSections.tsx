"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Clock,
  Cpu,
  FileText,
  GitCompareArrows,
  Plug,
  ShieldCheck,
  Sun,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { KineticCounter } from "@/components/ui/KineticCounter";
import { mediaUrl } from "@/lib/api";
import { ENERGY_SOLUTIONS } from "@/data/solutions";
import type { Category } from "@/types";

const solutionIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  BatteryCharging,
  Sun,
  Cpu,
  Wind,
  Wrench,
};

const accentBox: Record<"amber" | "emerald", string> = {
  amber: "from-amber-400/20 to-emerald-400/10 border-amber-400/30 text-amber-300",
  emerald: "from-emerald-400/20 to-emerald-500/5 border-emerald-400/30 text-emerald-300",
};

const accentText: Record<"amber" | "emerald", string> = {
  amber: "text-amber-400",
  emerald: "text-emerald-400",
};

export function HomeCategorySpotlightGrid({ categories }: { categories: Category[] }) {
  const countBySlug = new Map(categories.map((c) => [c.slug, c.products_count ?? 0]));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {ENERGY_SOLUTIONS.map((sol, idx) => {
        const Icon = solutionIcons[sol.icon] || Zap;
        const count = sol.categorySlug ? countBySlug.get(sol.categorySlug) ?? 0 : 0;
        const metaBadge =
          sol.slug === "repair-and-maintenance"
            ? "Service & AMC"
            : sol.slug === "air-conditioning-solutions"
              ? "Design & Install"
              : count > 0
                ? `${count} models`
                : sol.cardTag;

        const hasSubLinks = Boolean(sol.subSolutions && sol.subSolutions.length > 0);

        const photoAndCopy = (
          <>
            {/* Full-Bleed Dark Editorial Photo Stage (No white boxes, no numbers) */}
            <div className="relative h-52 w-full overflow-hidden border-b border-white/10 bg-[#050914]">
              <img
                src={sol.heroImage}
                alt={sol.heroImageAlt}
                loading="lazy"
                className="h-full w-full object-cover object-[68%_center] transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081024] via-[#081024]/35 to-transparent" />

              {/* Top-right subtle model/service pill + bottom-left icon & tagline */}
              <div className="absolute top-3.5 right-3.5 z-20">
                <span className="rounded-full border border-white/15 bg-[#060b18]/75 backdrop-blur-md px-3 py-1 font-mono text-[10px] font-medium text-slate-100">
                  {metaBadge}
                </span>
              </div>

              <div className="absolute bottom-3.5 left-4 right-4 z-20 flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br backdrop-blur-md transition-transform duration-300 group-hover:scale-110 ${accentBox[sol.accent]}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className={`font-mono text-[10px] uppercase tracking-[0.16em] drop-shadow ${accentText[sol.accent]}`}>
                  {sol.cardTag}
                </span>
              </div>
            </div>
          </>
        );

        return (
          <motion.div
            key={sol.slug}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {hasSubLinks ? (
              <div className="group h-full">
                <SpotlightCard
                  glow={sol.accent}
                  tilt
                  maxTilt={3.5}
                  className="h-full"
                  innerClassName="p-0 overflow-hidden"
                >
                  <div className="flex h-full flex-col">
                    <Link href={`/solutions/${sol.slug}`} className="block">
                      {photoAndCopy}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                      <Link href={`/solutions/${sol.slug}`} className="block space-y-2">
                        <h3 className="font-display text-lg font-bold text-white leading-snug hover:text-amber-200 transition">
                          {sol.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {sol.cardSummary}
                        </p>
                      </Link>

                      <div className="pt-3 border-t border-white/8 grid grid-cols-2 gap-2">
                        {sol.subSolutions!.map((sub, sIdx) => (
                          <Link
                            key={sub.slug}
                            href={`/solutions/${sub.slug}`}
                            className={`rounded-xl border px-3 py-2 text-[11px] sm:text-xs font-semibold inline-flex items-center justify-between gap-1 transition ${
                              sIdx === 0
                                ? "border-amber-400/35 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20 hover:text-white"
                                : "border-emerald-400/35 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20 hover:text-white"
                            }`}
                          >
                            <span className="truncate">{sub.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            ) : (
              <Link href={`/solutions/${sol.slug}`} className="group block h-full">
                <SpotlightCard
                  glow={sol.accent}
                  tilt
                  maxTilt={3.5}
                  className="h-full"
                  innerClassName="p-0 overflow-hidden"
                >
                  <div className="flex h-full flex-col">
                    {photoAndCopy}

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                      <div className="space-y-2">
                        <h3 className="font-display text-lg font-bold text-white leading-snug group-hover:text-amber-200 transition">
                          {sol.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {sol.cardSummary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs font-semibold">
                        <span className={`${accentText[sol.accent]} inline-flex items-center gap-1.5`}>
                          Explore Solution{" "}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-white transition" />
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </Link>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

const SOLUTION_TABS = [
  {
    id: "ups",
    label: "True Online UPS",
    icon: Zap,
    headline: "Zero-Transfer Double Conversion (1 kVA – 100+ kVA)",
    desc: "Continuous AC→DC→AC pure sine-wave regeneration protecting enterprise servers, 24/7 BPO racks, national utility branches, and critical clinical diagnostic laboratories.",
    metricLabel: "Transfer & Power Factor",
    metricValue: "0 ms • Unity PF 1.0",
    ctaLabel: "Browse UPS Systems",
    ctaHref: "/shop?category=ups",
    secondaryLabel: "View UPS Deployments",
    secondaryHref: "/projects",
  },
  {
    id: "solar",
    label: "Solar & Hybrid",
    icon: Sun,
    headline: "Smart Grid-Tied & Hybrid Renewable Energy",
    desc: "High-yield monocrystalline solar installations engineered with Solis and hybrid inverters, cloud generation telemetry, and seamless CEB/LECO net-metering integration.",
    metricLabel: "Inverter Efficiency",
    metricValue: "Up to 98.4% MPPT",
    ctaLabel: "Browse Inverters & Solar",
    ctaHref: "/shop?category=inverters",
    secondaryLabel: "Solar Case Studies",
    secondaryHref: "/projects",
  },
  {
    id: "battery",
    label: "Deep-Cycle Batteries",
    icon: BatteryCharging,
    headline: "High-Rate Sealed VRLA & Backup Storage Banks",
    desc: "Maintenance-free AGM deep-cycle and VRLA battery arrays engineered for tropical operating temperatures, reliable generator bridging, and 3–5 year float service life.",
    metricLabel: "Available Capacities",
    metricValue: "12V 7.2Ah – 200Ah+",
    ctaLabel: "Shop Battery Banks",
    ctaHref: "/shop?category=battery",
    secondaryLabel: "Battery Care FAQs",
    secondaryHref: "/faqs",
  },
  {
    id: "isolation",
    label: "Isolation Transformers",
    icon: Cpu,
    headline: "Medical & Precision Galvanic Isolation",
    desc: "Eliminates neutral-to-earth electrical noise, spikes, and grid harmonics to safeguard SNIBE clinical analyzers, hospital imaging suites, and industrial CNC systems.",
    metricLabel: "Custom Engineering",
    metricValue: "1 kVA – 1000 kVA",
    ctaLabel: "View Isolation Units",
    ctaHref: "/shop?category=isolation-transformer",
    secondaryLabel: "Lanka Hospitals Case Study",
    secondaryHref: "/projects/lanka-hospitals-10kva-online-ups-isolation-transformer",
  },
  {
    id: "hvac",
    label: "HVAC & AMC Care",
    icon: Wind,
    headline: "Precision Air Conditioning & Preventive Maintenance",
    desc: "Commercial HVAC supply, acoustic/thermal duct insulation, and islandwide Annual Maintenance Contracts (AMC) keeping critical server and office rooms cool and online.",
    metricLabel: "Service Coverage",
    metricValue: "Islandwide Rapid SLA",
    ctaLabel: "Book Site Consultation",
    ctaHref: "/contact",
    secondaryLabel: "Explore Projects",
    secondaryHref: "/projects",
  },
];

const VALUE_PILLARS = [
  {
    icon: FileText,
    title: "Live Technical Datasheets",
    desc: "Inspect full electrical specs inline or download official Alfa Energy PDF spec sheets directly from every product page.",
    accent: "text-amber-400 bg-amber-400/15 border-amber-400/30",
    glow: "amber" as const,
  },
  {
    icon: GitCompareArrows,
    title: "Side-by-Side Spec Matrix",
    desc: "Compare up to 4 UPS units, batteries, or inverters with automatic specification difference highlighting.",
    accent: "text-emerald-400 bg-emerald-400/15 border-emerald-400/30",
    glow: "emerald" as const,
  },
  {
    icon: Wrench,
    title: "Instant Official Quotations",
    desc: "Generate branded LKR PDF quotations with Alfa letterhead and Commercial Bank info in seconds for corporate procurement.",
    accent: "text-emerald-400 bg-emerald-400/15 border-emerald-400/30",
    glow: "emerald" as const,
  },
  {
    icon: Clock,
    title: "Islandwide Delivery & Support",
    desc: "Rapid Colombo & islandwide dispatch, free delivery over LKR 150,000, or convenient showroom pickup at Dehiwala.",
    accent: "text-amber-300 bg-amber-300/15 border-amber-300/30",
    glow: "amber" as const,
  },
];

export function HomeEngineeringTelemetry() {
  const [activeTab, setActiveTab] = useState("ups");
  const current = SOLUTION_TABS.find((t) => t.id === activeTab) || SOLUTION_TABS[0];

  return (
    <section className="w-full py-16 border-y border-white/[0.07] bg-[#060b19]/65 backdrop-blur-sm">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 space-y-10">
        {/* Heading + Scroll-Linked Kinetic Telemetry Counters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-6 space-y-3">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400">
              Why Alfa Energy Tech
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Precision Power. <span className="energy-gradient-text">Zero Downtime.</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Backed by over 25 years of collective engineering expertise, official Sri Lankan warranty coverage,
              verified PDF datasheets, and transparent retail pricing in LKR.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Collective Exp.", target: 25, suffix: "+ Yrs", decimals: 0, tone: "text-amber-300" },
              { label: "Uptime Engineered", target: 99.99, suffix: "%", decimals: 2, tone: "text-emerald-300" },
              { label: "Enterprise Clients", target: 50, suffix: "+", decimals: 0, tone: "text-amber-300" },
              { label: "Official Warranty", target: 100, suffix: "%", decimals: 0, tone: "text-white" },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="glass-panel rounded-2xl p-4 text-center"
              >
                <div className={`font-display text-xl sm:text-2xl font-extrabold ${kpi.tone}`}>
                  <KineticCounter target={kpi.target} suffix={kpi.suffix} decimals={kpi.decimals} />
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shared-Element Spring Engineering Solutions Switcher */}
        <div className="glass-panel rounded-3xl p-3.5 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 rounded-2xl border border-white/10 bg-[#050916]/80 p-1.5">
            {SOLUTION_TABS.map((t, idx) => {
              const active = t.id === activeTab;
              const isLastOdd = idx === SOLUTION_TABS.length - 1;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative rounded-xl px-2.5 sm:px-3.5 py-2.5 text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                    isLastOdd ? "col-span-2 sm:col-span-1" : ""
                  } ${
                    active ? "text-slate-950" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-power-solution-tab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 shadow-[0_0_24px_rgba(242,162,29,0.38)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center justify-center gap-1.5 max-w-full">
                    <t.icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
                  <span>{current.metricLabel}:</span>
                  <span className="font-bold text-amber-300">{current.metricValue}</span>
                </div>
                <h3 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                  {current.headline}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{current.desc}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto shrink-0">
                <Link
                  href={current.ctaHref}
                  className="btn-energy rounded-xl px-5 py-3 text-xs inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
                >
                  {current.ctaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={current.secondaryHref}
                  className="btn-glass rounded-xl px-4 py-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
                >
                  {current.secondaryLabel}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4 Value Pillars — Subtle VisionOS Specular Borders (Tilt OFF for calm reading) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {VALUE_PILLARS.map((item) => (
            <SpotlightCard key={item.title} glow={item.glow} tilt={false} innerClassName="p-6">
              <div className="space-y-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${item.accent}`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
