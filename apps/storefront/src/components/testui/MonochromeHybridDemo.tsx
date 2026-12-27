"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BatteryCharging,
  Check,
  Contrast,
  FileText,
  Gauge,
  Layers,
  ShieldCheck,
  Sun,
  Zap,
} from "lucide-react";

type BwConceptId = "editorial" | "bento" | "stealth";

interface BwConcept {
  id: BwConceptId;
  code: string;
  title: string;
  vibe: string;
  summary: string;
  bestFor: string;
}

const BW_CONCEPTS: BwConcept[] = [
  {
    id: "editorial",
    code: "BW 01",
    title: "Alternating Editorial Split (Black Hero + White Catalog)",
    vibe: "Polestar • Apple Pro • Leica",
    summary:
      "Commands attention with a deep matte-black hero band, then flows into a crisp pure-white product catalog for effortless reading of prices, datasheets, and specs.",
    bestFor: "Best overall balance — luxury look + maximum readability for buyers",
  },
  {
    id: "bento",
    code: "BW 02",
    title: "Interleaved Monochrome Bento Grid",
    vibe: "Nothing OS • Teenage Engineering • Swiss Grid",
    summary:
      "Pairs pitch-black obsidian modules directly beside chalk-white modules in the same section, connected by razor-thin hairline borders and bold monospace telemetry.",
    bestFor: "Best for futuristic architectural impact & standing out from competitors",
  },
  {
    id: "stealth",
    code: "BW 03",
    title: "Obsidian Titanium & Liquid White Surfaces",
    vibe: "Linear • Vercel • Bang & Olufsen",
    summary:
      "Stealth carbon-black backdrop anchored by high-contrast solid white action cards, bright white CTAs, and brushed silver glass dividers for a true executive feel.",
    bestFor: "Closest upgrade path from the current dark site (fastest to adopt)",
  },
];

const DEMO_TABS = [
  { id: "ups", label: "Online UPS", icon: Zap, spec: "0 ms Transfer • PF 1.0" },
  { id: "battery", label: "VRLA Batteries", icon: BatteryCharging, spec: "Deep-Cycle • 12V 7Ah–200Ah" },
  { id: "solar", label: "Solar Inverters", icon: Sun, spec: "MPPT Hybrid • Pure Sine" },
];

const DEMO_PRODUCTS = [
  {
    id: "neo-10kva",
    tag: "TRUE ONLINE • PF 1.0",
    name: "Alfa Energy Neo Plus 10 kVA",
    subtitle: "Double-Conversion Tower / Rack UPS",
    price: "LKR 385,000",
    specs: ["10 kVA / 10 kW", "0 ms Transfer", "2 Yr Warranty"],
    image: "/brand/logo-color.png",
  },
  {
    id: "vrla-100ah",
    tag: "AGM DEEP CYCLE",
    name: "12V 100Ah Long-Life Battery",
    subtitle: "Maintenance-Free Sealed VRLA Bank",
    price: "LKR 68,500",
    specs: ["12V / 100Ah", "High Discharge", "1 Yr Warranty"],
    image: "/brand/logo-color.png",
  },
];

export function MonochromeHybridDemo({
  shortlist,
  onToggleShortlist,
}: {
  shortlist: string[];
  onToggleShortlist: (code: string) => void;
}) {
  const [concept, setConcept] = useState<BwConceptId>("editorial");
  const [activeTab, setActiveTab] = useState("ups");
  const [withBrandPulse, setWithBrandPulse] = useState(true);

  const activeMeta = BW_CONCEPTS.find((c) => c.id === concept)!;
  const activeTabMeta = DEMO_TABS.find((t) => t.id === activeTab)!;
  const picked = shortlist.includes(activeMeta.code);

  // Tiny optional brand pulse accent (amber dot / border glint) vs 100% pure monochrome
  const accentDot = withBrandPulse ? "bg-[#f2a21d]" : "bg-current";
  const accentText = withBrandPulse ? "text-[#f2a21d]" : "";
  const accentBadgeDark = withBrandPulse
    ? "border-[#f2a21d]/40 bg-[#f2a21d]/10 text-[#fbbf24]"
    : "border-white/20 bg-white/10 text-zinc-200";
  const accentBadgeLight = withBrandPulse
    ? "border-amber-600/30 bg-amber-50 text-amber-700"
    : "border-zinc-900/20 bg-zinc-100 text-zinc-800";

  return (
    <section
      id="bw-monochrome-lab"
      className="scroll-mt-32 rounded-[2rem] border border-white/25 bg-[#050505]/90 backdrop-blur-2xl p-5 sm:p-8 space-y-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)]"
    >
      {/* Lab Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-white/12 pb-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white text-black px-2.5 py-0.5 font-mono text-xs font-bold">
              <Contrast className="h-3.5 w-3.5" /> NEW • B&amp;W LAB
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 py-0.5 text-[11px] font-mono text-zinc-300">
              <Gauge className="h-3 w-3" /> ~0% GPU • Ultra Sharp
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-mono text-emerald-300">
              <ShieldCheck className="h-3 w-3" /> Preview Only — Live Site Untouched
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Black &amp; White Mixed Advanced UI Setup
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Interactive preview showing 3 ways to blend <strong className="text-white">matte obsidian black</strong> and{" "}
            <strong className="text-white">crisp architectural white</strong> for Alfa Energy Tech. Toggle between pure
            monochrome and monochrome with a subtle 5% brand amber pulse to show your customer directly.
          </p>
        </div>

        {/* Pure B&W vs Subtle Brand Pulse Toggle + Full-Page Link + Shortlist */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/testbw"
            className="rounded-xl px-4 py-2 text-xs font-bold bg-white text-black hover:bg-zinc-200 transition inline-flex items-center gap-1.5"
          >
            Open Full-Page B&amp;W Demo <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setWithBrandPulse((v) => !v)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-2 ${
              withBrandPulse
                ? "border-amber-400/45 bg-amber-400/15 text-amber-200"
                : "border-white/25 bg-white text-black"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                withBrandPulse ? "bg-[#f2a21d]" : "bg-black border border-black"
              }`}
            />
            {withBrandPulse ? "B&W + 5% Brand Accent" : "100% Pure B&W"}
          </button>

          <button
            type="button"
            onClick={() => onToggleShortlist(activeMeta.code)}
            className={`rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
              picked
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                : "border-white/20 bg-white/5 text-zinc-200 hover:bg-white/10"
            }`}
          >
            <Check className={`h-4 w-4 ${picked ? "opacity-100" : "opacity-40"}`} />
            {picked ? `${activeMeta.code} Shortlisted` : `Shortlist ${activeMeta.code}`}
          </button>
        </div>
      </div>

      {/* 3 Concept Switcher Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {BW_CONCEPTS.map((item) => {
          const active = concept === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setConcept(item.id)}
              className={`relative text-left rounded-2xl border p-4 transition cursor-pointer ${
                active
                  ? "border-white bg-white text-black shadow-[0_12px_32px_-8px_rgba(255,255,255,0.28)]"
                  : "border-white/12 bg-zinc-950/70 text-zinc-200 hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                    active ? "bg-black text-white" : "bg-white/10 text-zinc-300"
                  }`}
                >
                  {item.code}
                </span>
                <span className={`text-[10px] font-mono ${active ? "text-zinc-600" : "text-zinc-500"}`}>
                  {item.vibe}
                </span>
              </div>
              <div className="font-display text-sm font-bold leading-snug">{item.title}</div>
            </button>
          );
        })}
      </div>

      {/* Concept Summary Strip */}
      <div className="rounded-2xl border border-white/10 bg-zinc-950/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <p className="text-zinc-300 leading-relaxed">{activeMeta.summary}</p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-100 bg-white/10 rounded-full px-3 py-1 shrink-0">
          <Layers className="h-3 w-3" /> {activeMeta.bestFor}
        </span>
      </div>

      {/* LIVE INTERACTIVE CONCEPT STAGE */}
      <AnimatePresence mode="wait">
        {concept === "editorial" && (
          <motion.div
            key="editorial"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden rounded-[1.75rem] border border-white/20 shadow-2xl"
          >
            {/* BAND 1: MATTE OBSIDIAN BLACK HERO */}
            <div className="bg-[#09090b] text-white p-6 sm:p-10 space-y-8">
              {/* Mock Minimal Navbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
                <div className="flex items-center gap-2.5">
                  <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-10 w-auto object-contain" />
                  <span className="hidden sm:inline font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase border-l border-white/20 pl-2.5">
                    Colombo • Est. 2016
                  </span>
                </div>
                <div className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-300">
                  <span className="text-white">Home</span>
                  <span>Products</span>
                  <span>Projects</span>
                  <span>About</span>
                  <span>Contact</span>
                </div>
                <span className="rounded-full bg-white text-black px-4 py-1.5 text-[11px] font-bold inline-flex items-center gap-1">
                  Instant Quote <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* Hero Content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8 space-y-5">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${accentBadgeDark}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${accentDot}`} />
                    Industrial Power Architecture
                  </span>
                  <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-white">
                    Uninterrupted Power.
                    <br />
                    <span className="text-zinc-400">Engineered in Pure Contrast.</span>
                  </h3>
                  <p className="text-sm text-zinc-400 max-w-xl leading-relaxed">
                    True Online Double-Conversion UPS, Deep-Cycle VRLA Batteries &amp; Galvanic Isolation Systems
                    trusted by Sri Lankan hospitals, banks, utilities, and data centers.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <span className="rounded-full bg-white text-black px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2">
                      Explore Products <ArrowUpRight className="h-4 w-4" />
                    </span>
                    <span className="rounded-full border border-white/25 text-white px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 hover:bg-white/10">
                      <FileText className="h-4 w-4" /> Request PDF Quotation
                    </span>
                  </div>
                </div>

                {/* High-contrast crisp white KPI inset inside black hero */}
                <div className="lg:col-span-4 rounded-2xl bg-white text-black p-5 space-y-4">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                    <span>System Standard</span>
                    <span className={`font-bold ${withBrandPulse ? "text-amber-600" : "text-black"}`}>LIVE</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 divide-x divide-zinc-200">
                    <div>
                      <div className="font-display text-3xl font-bold tracking-tight">0 ms</div>
                      <div className="text-[11px] text-zinc-600">Transfer Time</div>
                    </div>
                    <div className="pl-4">
                      <div className="font-display text-3xl font-bold tracking-tight">99.99%</div>
                      <div className="text-[11px] text-zinc-600">Uptime Rating</div>
                    </div>
                  </div>
                  <div className="border-t border-zinc-200 pt-3 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-zinc-500">Islandwide SLA</span>
                    <span className="font-bold">500+ Installations</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BAND 2: CRISP ARCHITECTURAL WHITE CATALOG */}
            <div className="bg-[#fafafa] text-[#09090b] p-6 sm:p-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                  <div className={`font-mono text-[10px] uppercase tracking-[0.2em] ${withBrandPulse ? "text-amber-600" : "text-zinc-500"}`}>
                    Featured Catalog
                  </div>
                  <h4 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-black mt-1">
                    Precision Power Hardware
                  </h4>
                </div>

                {/* Spring Monochrome Tabs */}
                <div className="inline-flex rounded-full bg-zinc-200/80 p-1 gap-1">
                  {DEMO_TABS.map((t) => {
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-full transition cursor-pointer ${
                          active ? "text-white" : "text-zinc-600 hover:text-black"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="bwEditorialTab"
                            transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-black"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <t.icon className="h-3.5 w-3.5" /> {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="text-xs font-mono text-zinc-500 flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${accentDot}`} />
                Selected Line: <strong className="text-black">{activeTabMeta.label}</strong> — {activeTabMeta.spec}
              </div>

              {/* Clean Editorial Product Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DEMO_PRODUCTS.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`group rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5 ${
                      idx === 0
                        ? "border-zinc-200 bg-white hover:border-black hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.18)]"
                        : "border-zinc-900 bg-[#0d0d0f] text-white hover:border-zinc-500 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.45)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider ${
                            idx === 0 ? accentBadgeLight : accentBadgeDark
                          }`}
                        >
                          {p.tag}
                        </span>
                        <h5 className="font-display text-lg font-bold tracking-tight">{p.name}</h5>
                        <p className={`text-xs ${idx === 0 ? "text-zinc-500" : "text-zinc-400"}`}>{p.subtitle}</p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 font-mono text-[10px] border shrink-0 ${
                          idx === 0 ? "border-zinc-200 text-zinc-700" : "border-white/20 text-zinc-200"
                        }`}
                      >
                        {idx === 0 ? "LIGHT CARD" : "DARK CARD"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {p.specs.map((s) => (
                        <span
                          key={s}
                          className={`rounded-md px-2.5 py-1 font-mono text-[10px] ${
                            idx === 0 ? "bg-zinc-100 text-zinc-700" : "bg-white/10 text-zinc-200"
                          }`}
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    <div
                      className={`pt-4 border-t flex items-center justify-between gap-3 ${
                        idx === 0 ? "border-zinc-200" : "border-white/15"
                      }`}
                    >
                      <div>
                        <div className={`text-[10px] font-mono uppercase ${idx === 0 ? "text-zinc-500" : "text-zinc-400"}`}>
                          Official Price
                        </div>
                        <div className="font-mono text-lg font-bold">{p.price}</div>
                      </div>
                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 ${
                          idx === 0 ? "bg-black text-white" : "bg-white text-black"
                        }`}
                      >
                        View Datasheet <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {concept === "bento" && (
          <motion.div
            key="bento"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="rounded-[1.75rem] border border-white/20 bg-zinc-900/90 p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            {/* Giant Black Hero Bento */}
            <div className="md:col-span-7 rounded-2xl bg-[#070708] border border-white/10 text-white p-6 sm:p-8 flex flex-col justify-between gap-8">
              <div className="flex items-center justify-between">
                <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-10 w-auto object-contain" />
                <span className={`font-mono text-[10px] uppercase tracking-widest ${accentText || "text-zinc-400"}`}>
                  ● Online Grid
                </span>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-tight">
                  Powering Sri Lanka’s Critical Infrastructure.
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
                  Stark architectural bento tiles alternating black and white create unmistakable visual rhythm without
                  heavy glowing animations.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <span className="rounded-full bg-white text-black px-5 py-2 text-xs font-bold">Shop Systems</span>
                <span className="rounded-full border border-white/20 text-white px-5 py-2 text-xs font-semibold">
                  View Case Studies
                </span>
              </div>
            </div>

            {/* Right Stack: Solid White + Solid Black */}
            <div className="md:col-span-5 grid grid-rows-2 gap-3">
              <div className="rounded-2xl bg-white text-black p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  <span>Healthcare Flagship</span>
                  <ArrowUpRight className="h-4 w-4 text-black" />
                </div>
                <div>
                  <div className="font-display text-xl font-bold tracking-tight">Lanka Hospitals</div>
                  <p className="text-xs text-zinc-600 mt-1">10 kVA Online UPS + Galvanic Isolation Transformer</p>
                </div>
                <div className="font-mono text-[11px] font-bold flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${accentDot}`} />
                  0 ms Medical Grade Continuity
                </div>
              </div>

              <div className="rounded-2xl bg-zinc-950 border border-white/12 text-white p-6 flex items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-400">Instant Procurement</div>
                  <div className="font-display text-lg font-bold mt-1">Official LKR Quotation</div>
                  <div className="text-xs text-zinc-400 mt-0.5">Stamped letterhead PDF in 10s</div>
                </div>
                <span className="rounded-xl bg-white text-black h-11 w-11 flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5" />
                </span>
              </div>
            </div>

            {/* Bottom Row: White / Black / White Rhythm */}
            <div className="md:col-span-4 rounded-2xl bg-[#f4f4f5] text-black p-5 space-y-1">
              <div className="font-mono text-[10px] uppercase text-zinc-500">Years Active</div>
              <div className="font-display text-4xl font-bold tracking-tight">10+</div>
              <div className="text-xs text-zinc-600">Colombo HQ • Islandwide SLA</div>
            </div>
            <div className="md:col-span-4 rounded-2xl bg-[#070708] border border-white/10 text-white p-5 space-y-1">
              <div className="font-mono text-[10px] uppercase text-zinc-400">Completed Sites</div>
              <div className="font-display text-4xl font-bold tracking-tight">500+</div>
              <div className="text-xs text-zinc-400">Hospitals, BPOs, Utilities &amp; Solar</div>
            </div>
            <div className="md:col-span-4 rounded-2xl bg-white text-black p-5 space-y-1 flex flex-col justify-between">
              <div className="font-mono text-[10px] uppercase text-zinc-500">Live WhatsApp Desk</div>
              <div className="font-mono text-lg font-bold">+94 77 768 8628</div>
              <div className="text-xs text-zinc-600">Direct engineering consultation</div>
            </div>
          </motion.div>
        )}

        {concept === "stealth" && (
          <motion.div
            key="stealth"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="rounded-[1.75rem] border border-white/15 bg-black p-6 sm:p-10 text-white space-y-8 relative overflow-hidden"
          >
            {/* Subtle silver monochrome top sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-64 w-[680px] rounded-full bg-white/[0.08] blur-3xl"
            />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                  Stealth Titanium Edition
                </div>
                <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight mt-1">
                  Pure Black Glass. Solid White Action.
                </h3>
              </div>
              <span className="rounded-full bg-white text-black px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 shadow-[0_0_28px_rgba(255,255,255,0.22)]">
                Generate Quotation <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4">
              {DEMO_TABS.map((item, i) => {
                const isFeatured = i === 1;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-6 space-y-4 transition duration-300 hover:-translate-y-0.5 ${
                      isFeatured
                        ? "bg-white text-black shadow-[0_20px_50px_-15px_rgba(255,255,255,0.22)]"
                        : "border border-white/14 bg-white/[0.04] backdrop-blur-xl text-white hover:border-white/35"
                    }`}
                  >
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                        isFeatured ? "bg-black text-white" : "bg-white/10 text-white"
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-display text-lg font-bold">{item.label}</h4>
                      <p className={`font-mono text-[11px] ${isFeatured ? "text-zinc-600" : "text-zinc-400"}`}>
                        {item.spec}
                      </p>
                    </div>
                    <div
                      className={`pt-3 border-t text-xs font-semibold flex items-center justify-between ${
                        isFeatured ? "border-zinc-200 text-black" : "border-white/10 text-zinc-200"
                      }`}
                    >
                      <span>Explore Line</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
