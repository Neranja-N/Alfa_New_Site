"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BatteryCharging,
  Calculator,
  ChevronDown,
  Cpu,
  HelpCircle,
  Search,
  ShieldCheck,
  LayoutGrid,
  Sun,
  Zap,
} from "lucide-react";
import { FAQ_ITEMS } from "@/data/faqs";

const CATEGORIES = [
  { id: "All", label: "All Questions", icon: LayoutGrid },
  { id: "UPS Fundamentals", label: "UPS Fundamentals", icon: Zap },
  { id: "Sizing & Runtime", label: "Sizing & Runtime", icon: Calculator },
  { id: "Batteries & Care", label: "Batteries & Care", icon: BatteryCharging },
  { id: "Solar & Protection", label: "Solar & Protection", icon: Sun },
  { id: "Orders & Support", label: "Orders & Support", icon: ShieldCheck },
] as const;

export function FaqsPageClient() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [openIds, setOpenIds] = useState<string[]>(["why-need-ups", "choose-ups-capacity"]);

  // Interactive UPS Capacity & Load Estimator state
  const [workstations, setWorkstations] = useState(4); // ~250W each
  const [servers, setServers] = useState(1); // ~600W each
  const [customWatts, setCustomWatts] = useState(400);
  const [headroomPct, setHeadroomPct] = useState(25);
  const [isCritical, setIsCritical] = useState(true);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catOk = activeCategory === "All" || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, search]);

  const toggle = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const expandAll = () => setOpenIds(filteredFaqs.map((f) => f.id));
  const collapseAll = () => setOpenIds([]);

  // UPS Sizing Computation
  const rawWatts = workstations * 250 + servers * 600 + customWatts;
  const targetWatts = Math.round(rawWatts * (1 + headroomPct / 100));
  const powerFactor = isCritical ? 0.9 : 0.8;
  const rawKva = targetWatts / (1000 * powerFactor);
  const recommendedTier = useMemo(() => {
    const tiers = [1, 1.5, 2, 3, 6, 10, 15, 20, 30, 40, 60];
    return tiers.find((t) => t >= rawKva) || Math.ceil(rawKva / 10) * 10;
  }, [rawKva]);

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-emerald-500/12 blur-[130px]" />
      <div className="pointer-events-none absolute top-96 right-0 h-96 w-96 rounded-full bg-amber-500/12 blur-[140px]" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-10 pb-20 space-y-10">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel relative overflow-hidden rounded-[2rem] p-7 sm:p-11"
        >
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-emerald-300 whitespace-nowrap">
              <HelpCircle className="h-3.5 w-3.5 shrink-0" />
              Power Engineering Knowledge Center
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              Frequently Asked{" "}
              <span className="energy-gradient-text">Technical Questions</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Clear engineering guidance on Online UPS topology, capacity sizing, generator handover, battery life,
              solar hybrid backup, and warranty coverage — plus an interactive UPS kVA Load Estimator.
            </p>

            {/* Instant Search Bar */}
            <div className="relative max-w-xl pt-1">
              <Search className="h-4 w-4 text-amber-400 absolute left-4 top-1/2 -translate-y-1/2 mt-0.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions (e.g., generator, battery, 10 kVA, online UPS, solar)..."
                className="w-full rounded-2xl border border-white/15 bg-white/[0.06] pl-11 pr-4 py-3.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-400/50 focus:outline-none backdrop-blur-xl transition"
              />
            </div>
          </div>
        </motion.section>

        {/* Category Filter Tabs */}
        <div className="glass-panel rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active ? "text-slate-950" : "text-slate-300 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="faq-category-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <cat.icon className="h-3.5 w-3.5" />
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button type="button" onClick={expandAll} className="btn-glass rounded-lg px-3 py-1.5 text-slate-300 hover:text-white">
              Expand All
            </button>
            <button type="button" onClick={collapseAll} className="btn-glass rounded-lg px-3 py-1.5 text-slate-300 hover:text-white">
              Collapse
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout: Accordions + Live UPS Capacity Estimator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Futuristic Glass Accordions */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-3.5">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openIds.includes(faq.id);
              return (
                <motion.div
                  key={faq.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.25) }}
                  className={`rounded-3xl border transition-all duration-300 overflow-hidden backdrop-blur-xl ${
                    isOpen
                      ? "border-amber-400/45 bg-gradient-to-br from-amber-400/[0.08] via-[#0e1a36]/85 to-[#081024]/90 shadow-[0_18px_45px_-16px_rgba(242,162,29,0.25)]"
                      : "border-white/10 bg-white/[0.035] hover:border-white/25"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-5 sm:px-6 py-5 flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-emerald-300">
                        {faq.category}
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                        {faq.question}
                      </h2>
                    </div>
                    <span
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 ${
                        isOpen
                          ? "rotate-180 border-amber-400/50 bg-amber-400/15 text-amber-300"
                          : "border-white/15 bg-white/5 text-slate-400"
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-1 space-y-4 border-t border-white/10">
                          <p className="text-sm text-slate-200 leading-relaxed pt-3">{faq.answer}</p>

                          {faq.highlights && faq.highlights.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {faq.highlights.map((h) => (
                                <div
                                  key={h}
                                  className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] px-3 py-2 text-xs text-emerald-200"
                                >
                                  • {h}
                                </div>
                              ))}
                            </div>
                          )}

                          {faq.ctaLabel && faq.ctaHref && (
                            <div className="pt-1">
                              <Link
                                href={faq.ctaHref}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 hover:underline"
                              >
                                {faq.ctaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}

            {filteredFaqs.length === 0 && (
              <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
                <p className="font-display text-lg text-white">No matching FAQ found</p>
                <p className="text-xs text-slate-400">
                  Ask our engineering team directly via email at <span className="font-mono text-amber-300">info@alfa.lk</span>.
                </p>
                <Link href="/contact" className="btn-energy inline-flex rounded-xl px-5 py-2.5 text-xs">
                  Ask an Engineer
                </Link>
              </div>
            )}
          </div>

          {/* Right: Interactive Futuristic UPS Load & kVA Estimator */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="glass-strong rounded-[2rem] p-6 space-y-5 border border-emerald-400/25">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
                  <Calculator className="h-4 w-4" /> Interactive Tool
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
                  Live Sizing
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-white">UPS Capacity Estimator</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Estimate your ideal UPS rating with Alfa’s recommended 20%–30% safety headroom.
                </p>
              </div>

              {/* Controls */}
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-slate-300">Office Workstations (~250W ea)</span>
                    <span className="font-mono font-bold text-amber-300">{workstations} units</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={workstations}
                    onChange={(e) => setWorkstations(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-slate-300">Servers / Medical Units (~600W ea)</span>
                    <span className="font-mono font-bold text-white">{servers} units</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    value={servers}
                    onChange={(e) => setServers(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-slate-300">Other Equipment Load (Watts)</span>
                    <span className="font-mono font-bold text-emerald-300">{customWatts} W</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10000}
                    step={100}
                    value={customWatts}
                    onChange={(e) => setCustomWatts(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-[11px] text-slate-400 mb-1.5">Safety Headroom</div>
                    <div className="grid grid-cols-3 gap-1">
                      {[20, 25, 30].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setHeadroomPct(pct)}
                          className={`rounded-lg py-1.5 font-mono text-[11px] border transition cursor-pointer ${
                            headroomPct === pct
                              ? "border-amber-400 bg-amber-400/20 text-amber-300 font-bold"
                              : "border-white/10 bg-white/5 text-slate-400"
                          }`}
                        >
                          +{pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 mb-1.5">Load Priority</div>
                    <button
                      type="button"
                      onClick={() => setIsCritical((v) => !v)}
                      className={`w-full rounded-lg py-1.5 px-2.5 text-[11px] font-semibold border transition cursor-pointer ${
                        isCritical
                          ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
                          : "border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      {isCritical ? "Mission-Critical" : "Standard Office"}
                    </button>
                  </div>
                </div>
              </div>

              {/* HUD Result */}
              <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/15 via-[#0a142d] to-emerald-500/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-slate-300">Recommended Rating</span>
                  <Cpu className="h-4 w-4 text-amber-400" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold energy-gradient-text">
                    {recommendedTier} kVA
                  </span>
                  <span className="text-xs font-mono text-slate-300">
                    ({isCritical || recommendedTier >= 3 ? "True Online UPS" : "Line-Interactive / Online"})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Base Load</span>
                    <span className="font-mono text-white font-semibold">{rawWatts.toLocaleString()} W</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">With +{headroomPct}% Headroom</span>
                    <span className="font-mono text-emerald-300 font-semibold">{targetWatts.toLocaleString()} W</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  href="/shop?category=ups"
                  className="w-full btn-energy rounded-xl py-2.5 px-4 text-xs inline-flex items-center justify-center gap-1.5"
                >
                  Browse {recommendedTier} kVA UPS Systems <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/contact?service=UPS%20Systems&subject=${encodeURIComponent(`Site Load Assessment (~${recommendedTier} kVA UPS)`)}`}
                  className="w-full btn-glass rounded-xl py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-emerald-300"
                >
                  Book Precise On-Site Load Audit
                </Link>
              </div>
            </div>

            {/* Still Have Questions Card */}
            <div className="glass-panel rounded-3xl p-5 space-y-3">
              <div className="font-display text-base font-bold text-white">Need a Custom Engineering Answer?</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Send your electrical schematic or power challenge directly to our engineers at{" "}
                <a href="mailto:info@alfa.lk" className="font-mono text-amber-300 hover:underline">
                  info@alfa.lk
                </a>
                .
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:underline"
              >
                Open Contact Form <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
