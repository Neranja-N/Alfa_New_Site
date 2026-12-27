"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BatteryCharging,
  Building2,
  Cpu,
  Eye,
  Factory,
  HeartPulse,
  Home,
  Network,
  Quote,
  Server,
  ShieldCheck,
  Star,
  Sun,
  Target,
  Wrench,
  Zap,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { KineticCounter } from "@/components/ui/KineticCounter";

const MILESTONES = [
  {
    year: "2016",
    title: "Origins as Alfa Solutions",
    tag: "Foundation",
    summary:
      "Launched in Sri Lanka by power-engineering specialists with a mission to end costly downtime for commercial offices and industrial equipment.",
    highlight: "Built on 25+ years of combined hands-on electrical & power electronics mastery.",
  },
  {
    year: "2019",
    title: "Enterprise UPS & Battery Division",
    tag: "Scale-Up",
    summary:
      "Expanded into True Online Double-Conversion UPS systems, high-rate VRLA battery banks, and multi-site Preventive Maintenance Agreements (AMC).",
    highlight: "Trusted by banking, logistics, and manufacturing leaders across Western Province.",
  },
  {
    year: "2022",
    title: "Clean Solar & HVAC Engineering",
    tag: "Sustainability",
    summary:
      "Integrated On-Grid & Off-Grid Solar PV deployments, Solis/Hybrid inverters, and energy-saving HVAC thermal insulation services.",
    highlight: "Helping Sri Lankan homes and enterprises slash grid dependency and carbon output.",
  },
  {
    year: "2024–2026",
    title: "Powering Mission Critical Infrastructure at Every Scale",
    tag: "Next-Gen Era",
    summary:
      "Working with best-in-class suppliers is essential for our success. Alfa Energy values quality, customer focus and integrity. This means we strive to produce the highest possible quality of goods and services, deliver them to our customers.",
    highlight: "Evolved into Alfa Energy Tech (Pvt) Ltd — Powering The Future, Today.",
  },
];

const PILLARS = [
  {
    icon: Zap,
    title: "UPS Systems",
    desc: "Offering comprehensive uninterruptible power supply (UPS), Line Interactive from 650VA to 24MW True Online Double conversion UPS’s of Three Phase system. High efficiency, compact space-saving design, scalable architecture with parallel capacity. Modular UPS solutions offer scalable capacity and built-in redundancy.",
    href: "/solutions/uninterrupted-power-supply",
    accent: "from-amber-400/20 to-amber-500/5 border-amber-400/30 text-amber-300",
  },
  {
    icon: Sun,
    title: "Solar & Hybrid Energy",
    desc: "On-grid, off-grid, and smart hybrid solar installations engineered for Sri Lanka's climate with live cloud yield telemetry.",
    href: "/shop?category=inverters",
    accent: "from-emerald-400/20 to-emerald-500/5 border-emerald-400/30 text-emerald-300",
  },
  {
    icon: BatteryCharging,
    title: "Battery Storage System",
    desc: "The battery is what keeps your equipment running when mains power fails. VRLA / Deep Cycle batteries are a proven, cost-effective choice, while lithium-ion batteries offer longer life, faster charging and a smaller footprint. Regular testing and timely replacement help ensure dependable backup when you need it most.",
    href: "/solutions/battery-backup-solutions",
    accent: "from-amber-400/20 to-amber-500/5 border-amber-400/30 text-amber-300",
  },
  {
    icon: Cpu,
    title: "Galvanic Isolation Transformer",
    desc: "An isolation transformer separates connected equipment from the incoming mains, with no direct electrical connection between input and output. It helps reduce electrical noise and, when the output neutral is properly earthed, limits neutral-to-earth voltage. This makes it well suited to UPS systems, medical equipment, data centers and industrial controls.",
    href: "/solutions/isolation-transformers",
    accent: "from-emerald-400/20 to-emerald-500/5 border-emerald-400/30 text-emerald-300",
  },
  {
    icon: Wrench,
    title: "Maintenance Care",
    desc: "Regular maintenance keeps your power protection ready when you need it. Alfa Energy Tech services UPS systems, batteries and isolation transformers, with checks on battery health, electrical connections, cooling fans, ventilation and load levels. Preventive visits help spot faults early, reduce unplanned downtime and extend equipment life. An Annual Maintenance Contract (AMC) gives you scheduled servicing and a clear support plan for your critical systems.",
    href: "/solutions/repair-and-maintenance",
    accent: "from-amber-400/20 to-amber-500/5 border-amber-400/30 text-amber-300",
  },
];

const CLIENT_LOGOS = [
  { name: "SriLankan Airlines", src: "/clients/srilankan-airlines.svg" },
  { name: "LECO", src: "/clients/leco.png" },
  { name: "Lanka Hospitals", src: "/clients/lanka-hospitals.png" },
  { name: "Kings Hospital", src: "/clients/kings-hospital.png" },
  { name: "Orange Electric", src: "/clients/orange-electric.svg" },
  { name: "Ceylon Tea", src: "/clients/ceylon-tea.png" },
  { name: "A. Baur & Co. / Martin Baur", src: "/clients/martin-baur.png" },
  { name: "Macson", src: "/clients/macson.png" },
  { name: "Orit Apparels", src: "/clients/orit.png" },
  { name: "Hiru Media Network", src: "/clients/hiru.svg" },
  { name: "AA Partner", src: "/clients/aa.svg" },
  { name: "GPS Partner", src: "/clients/gps.jpg" },
];

const TESTIMONIALS = [
  {
    author: "Mr. Muhammedh Rishan",
    role: "Operations Leadership",
    company: "Redlines Shipping & Logistics (Pvt) Ltd",
    sector: "HVAC & Office Relocation",
    quote:
      "Over three years of working with Alfa Energy Tech, their consistency has been outstanding. During our office relocation, their skilled technicians delivered the entire air-conditioning scope on a tight deadline without compromising workmanship. We strongly recommend Director Mr. Anas and his engineering team.",
  },
  {
    author: "Mr. Himaz Ramiz",
    role: "Managing Director",
    company: "Global Consumer Products (Pvt) Ltd",
    sector: "UPS, Batteries & HVAC",
    quote:
      "We rely on UPS systems, industrial batteries, and air conditioners supplied and maintained by Alfa Energy Tech. Their product reliability, competitive pricing, and responsive after-sales technical support make them our preferred long-term energy partner.",
  },
  {
    author: "Board of Directors",
    role: "Production Management",
    company: "Excell Grafix (Pvt) Ltd",
    sector: "10 kVA Online UPS Deployment",
    quote:
      "Since Alfa Energy Tech commissioned our 10 kVA Online UPS system, our large-format printing presses and servers have experienced rock-solid power stability even through grid outages. Seamless execution from audit to handover.",
  },
];

const MARKET_VERTICALS = [
  {
    id: "manufacturing",
    title: "Manufacturing",
    tag: "Industrial Power",
    image: "/about/verticals/manufacturing.jpg",
    alt: "Automated industrial manufacturing plant and precision robotic assembly line",
    icon: Factory,
    glow: "amber" as const,
    description:
      "Reliable True Online UPS, galvanic isolation, and heavy-duty battery backup protecting CNC lines, industrial automation, and mission-critical production floors.",
    systems: ["3-Phase Online UPS", "Isolation Transformers", "Battery Banks"],
  },
  {
    id: "residential-soho",
    title: "Residential & SOHO",
    tag: "Home & Office",
    image: "/about/verticals/residential-soho.jpg",
    alt: "Modern residential apartment architecture at twilight",
    icon: Home,
    glow: "emerald" as const,
    description:
      "Silent pure sine-wave inverters, solar hybrid backup, and dependable line-interactive UPS systems keeping modern homes and home offices running seamlessly.",
    systems: ["Hybrid Solar", "Pure Sine Inverters", "Long-Backup UPS"],
  },
  {
    id: "infrastructure",
    title: "Infrastructure",
    tag: "Utilities & Transit",
    image: "/about/verticals/infrastructure.jpg",
    alt: "Illuminated highway interchange and urban power infrastructure at night",
    icon: Network,
    glow: "amber" as const,
    description:
      "Powering national electricity utilities, transport corridors, aviation hubs, and public infrastructure with engineered high-availability continuity.",
    systems: ["Enterprise UPS", "Surge & Isolation", "Preventive AMC"],
  },
  {
    id: "healthcare",
    title: "Healthcare",
    tag: "Zero-Transfer Medical",
    image: "/about/verticals/healthcare.jpg",
    alt: "Modern hospital diagnostic and clinical operating suite equipment",
    icon: HeartPulse,
    glow: "emerald" as const,
    description:
      "Zero-millisecond True Online double-conversion power and medical-grade isolation transformers safeguarding hospital ICUs, imaging suites, and clinical labs.",
    systems: ["0 ms Online UPS", "Medical Isolation", "24/7 Rapid SLA"],
  },
  {
    id: "it-datacenter",
    title: "IT & Datacenter",
    tag: "24/7 Mission Critical",
    image: "/about/verticals/it-datacenter.jpg",
    alt: "Enterprise data center corridor with black server racks",
    icon: Server,
    glow: "amber" as const,
    description:
      "N+1 parallel redundant UPS arrays, Static Transfer Switches (STS), high-rate VRLA racks, and precision cooling keeping enterprise servers online 24/7.",
    systems: ["Parallel N+1 UPS", "Static Transfer Switch", "Precision Cooling"],
  },
  {
    id: "commercial",
    title: "Commercial",
    tag: "Corporate & Retail",
    image: "/about/verticals/commercial.jpg",
    alt: "Modern glass commercial high-rise office towers illuminated at twilight",
    icon: Building2,
    glow: "emerald" as const,
    description:
      "Energy-efficient backup power, commercial rooftop solar PV, and VRF / concealed ducted air conditioning tailored for corporate towers, banks, and retail spaces.",
    systems: ["Commercial Solar", "VRF & Ducted HVAC", "Annual AMC Care"],
  },
];

export function AboutPageClient() {
  const [activeMilestone, setActiveMilestone] = useState(3);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Futuristic Glows */}
      <div className="pointer-events-none absolute -top-24 left-1/3 h-[420px] w-[420px] rounded-full bg-amber-500/14 blur-[140px]" />
      <div className="pointer-events-none absolute top-[520px] -right-24 h-96 w-96 rounded-full bg-emerald-500/12 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-40 -left-24 h-96 w-96 rounded-full bg-emerald-500/12 blur-[140px]" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-10 pb-20 space-y-16">
        {/* Kinetic Glass Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="glass-panel relative overflow-hidden rounded-[2.25rem] p-7 sm:p-11 lg:p-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-amber-300 whitespace-nowrap max-w-full">
                <Award className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Alfa Energy Tech • Est. 2016</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.07] tracking-tight text-white">
                Powering The Future,{" "}
                <span className="energy-gradient-text">Today.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Born in <strong className="text-white">2016</strong> as <em>Alfa Solutions</em> and driven by over{" "}
                <strong className="text-amber-300">25 years of collective power-engineering expertise</strong>, Alfa
                Energy Tech architects resilient electricity, clean solar generation, and precision climate systems
                for Sri Lanka’s most demanding enterprises, hospitals, utilities, and modern homes.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/projects" className="btn-energy rounded-xl px-6 py-3 text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto">
                  Explore Live Deployments <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-glass rounded-xl px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-auto">
                  Talk to Our Engineers
                </Link>
              </div>
            </div>

            {/* Holographic Visual & Telemetry Stack */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-slate-900/90 to-[#060b18] p-3 shadow-2xl">
                <img
                  src="/about/hero-about.png"
                  alt="Alfa Energy Tech Engineering Team & Solutions"
                  className="w-full h-64 sm:h-72 object-cover rounded-2xl"
                />
                <div className="absolute bottom-5 left-5 right-5 glass-strong rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                      Dehiwala HQ • Colombo
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      24/7 Mission-Critical Engineering Desk
                    </div>
                  </div>
                  <span className="flex h-3 w-3 relative shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { target: 25, suffix: "+", decimals: 0, label: "Yrs Experience", tone: "text-amber-300" },
                  { target: 50, suffix: "+", decimals: 0, label: "Partners", tone: "text-white" },
                  { target: 99.99, suffix: "%", decimals: 2, label: "Uptime SLA", tone: "text-emerald-300" },
                ].map((kpi) => (
                  <div key={kpi.label} className="glass-card rounded-2xl p-2.5 sm:p-3.5 text-center">
                    <div className={`font-display text-lg sm:text-2xl font-bold ${kpi.tone}`}>
                      <KineticCounter target={kpi.target} suffix={kpi.suffix} decimals={kpi.decimals} />
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-0.5 truncate">
                      {kpi.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Vision & Mission Holographic Split (Specular Glass Borders) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpotlightCard glow="amber" tilt={false} roundedClass="rounded-[2rem]" innerRoundedClass="rounded-[30.5px]" innerClassName="p-7 sm:p-9">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-400/15 text-amber-300">
                  <Eye className="h-6 w-6" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-amber-300">
                  Our Vision
                </h2>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                Sri Lanka’s Most Trusted Energy Partner
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                To be the most trusted partner in delivering reliable power, energy, and technology solutions
                that empower businesses and homes towards the future.
              </p>
            </div>
          </SpotlightCard>

          <SpotlightCard glow="emerald" tilt={false} roundedClass="rounded-[2rem]" innerRoundedClass="rounded-[30.5px]" innerClassName="p-7 sm:p-9">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/15 text-emerald-300">
                  <Target className="h-6 w-6" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-emerald-300">
                  Our Mission
                </h2>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                Zero Downtime, Sustainable Excellence
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Our mission is to deliver high-quality power and energy solutions through advanced technology,
                professional service, and sustainable practices. We strive to ensure uninterrupted power for
                businesses and homes while building long-term trust with our customers and partners.
              </p>
            </div>
          </SpotlightCard>
        </section>

        {/* Deep Footprints Across Market Verticals — Creative Atmospheric Glass Showcase */}
        <section id="market-verticals" className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-emerald-400">
                Industries &amp; Service Areas
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
                Deep Footprints Across{" "}
                <span className="energy-gradient-text">Market Verticals</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                From heavy industrial plants and clinical operating rooms to tier-3 data centers and residential
                living, we engineer resilient energy solutions that keep Sri Lanka’s core sectors running without
                interruption.
              </p>
            </div>
            <Link
              href="/projects"
              className="btn-glass rounded-xl px-5 py-2.5 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 self-start lg:self-auto shrink-0"
            >
              View Live Deployments <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MARKET_VERTICALS.map((vertical, idx) => {
              const Icon = vertical.icon;
              const isAmber = vertical.glow === "amber";
              return (
                <motion.div
                  key={vertical.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <div className="group h-full">
                    <SpotlightCard
                      glow={vertical.glow}
                      tilt
                      maxTilt={3}
                      className="h-full"
                      innerClassName="p-0 overflow-hidden"
                    >
                      <div className="flex h-full flex-col">
                        {/* Full-bleed atmospheric photo stage with obsidian depth scrim */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060b18]">
                          <img
                            src={vertical.image}
                            alt={vertical.alt}
                            loading="lazy"
                            className="h-full w-full object-cover object-center brightness-[0.82] contrast-[1.06] transition-transform duration-700 group-hover:scale-105 group-hover:brightness-[0.92]"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070e20] via-[#070e20]/35 to-[#060b18]/20" />

                          {/* Top Floating Glass Chips */}
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-xl transition-transform duration-300 group-hover:scale-110 ${
                                isAmber
                                  ? "border-amber-400/40 bg-[#060b18]/75 text-amber-300"
                                  : "border-emerald-400/40 bg-[#060b18]/75 text-emerald-300"
                              }`}
                            >
                              <Icon className="h-4.5 w-4.5" />
                            </div>
                            <span
                              className={`rounded-full border bg-[#060b18]/75 backdrop-blur-xl px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${
                                isAmber
                                  ? "border-amber-400/30 text-amber-300"
                                  : "border-emerald-400/30 text-emerald-300"
                              }`}
                            >
                              {vertical.tag}
                            </span>
                          </div>

                          {/* Overlapping Title Bar Anchored on Bottom of Photo */}
                          <div className="absolute bottom-3 left-4 right-4">
                            <h3 className="font-display text-xl font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                              {vertical.title}
                            </h3>
                          </div>
                        </div>

                        {/* Frosted Glass Detail Body */}
                        <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            {vertical.description}
                          </p>

                          <div className="pt-3 border-t border-white/10 flex flex-wrap gap-1.5">
                            {vertical.systems.map((sys) => (
                              <span
                                key={sys}
                                className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-mono text-slate-200"
                              >
                                {sys}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Interactive Engineering Timeline */}
        <section className="glass-panel rounded-[2.25rem] p-7 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-emerald-400">Our Evolution</div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white mt-1">
                A Decade of Power Engineering Mastery
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-sm">
              Select a milestone node to trace how Alfa Solutions evolved into a full-spectrum energy technology leader.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {MILESTONES.map((m, i) => {
              const active = i === activeMilestone;
              return (
                <button
                  key={m.year}
                  type="button"
                  onClick={() => setActiveMilestone(i)}
                  className="relative text-left rounded-2xl p-4 border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition cursor-pointer overflow-hidden"
                >
                  {active && (
                    <motion.span
                      layoutId="about-timeline-active"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-2xl border border-amber-400/55 bg-amber-400/12 shadow-[0_0_28px_rgba(242,162,29,0.2)]"
                    />
                  )}
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-lg font-bold ${active ? "text-amber-300" : "text-slate-300"}`}>
                        {m.year}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                        {m.tag}
                      </span>
                    </div>
                    <div className="mt-2 font-display text-sm font-bold text-white">{m.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeMilestone}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-white/12 bg-gradient-to-r from-white/[0.05] via-emerald-500/[0.04] to-amber-500/[0.05] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-3xl">
                <div className="font-mono text-xs uppercase tracking-widest text-amber-300">
                  {MILESTONES[activeMilestone].year} — {MILESTONES[activeMilestone].tag}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {MILESTONES[activeMilestone].title}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {MILESTONES[activeMilestone].summary}
                </p>
              </div>
              <div className="lg:w-80 shrink-0 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-200 flex items-start gap-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{MILESTONES[activeMilestone].highlight}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Core Power Engineering Pillars */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-amber-400">
              Engineering Capabilities
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">
              Five Pillars of Uninterrupted Power
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {PILLARS.map((pillar, idx) => {
              const glow = (["amber", "emerald", "amber", "emerald", "amber"] as const)[idx % 5];
              return (
                <Link key={pillar.title} href={pillar.href} className="group block h-full">
                  <SpotlightCard glow={glow} tilt maxTilt={4.5} className="h-full" innerClassName="p-5">
                    <div className="flex flex-col h-full gap-4">
                      <div
                        className={`h-11 w-11 rounded-2xl border bg-gradient-to-br flex items-center justify-center ${pillar.accent}`}
                      >
                        <pillar.icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-display text-base font-bold text-white group-hover:text-amber-300 transition">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{pillar.desc}</p>
                      </div>
                      <div className="mt-auto pt-3 border-t border-white/10 text-xs font-semibold text-amber-300 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Explore <ArrowUpRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Trusted Clients Dual-Row Infinite Glass Marquee */}
        <section className="glass-panel rounded-[2.25rem] py-10 sm:py-12 overflow-hidden space-y-7">
          <div className="px-6 sm:px-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-emerald-400">
                Enterprise Trust Network
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Clients &amp; Institutions Powered by Alfa
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              Trusted across aviation, national electricity utilities, premier hospitals, telecom, and leading Sri Lankan
              enterprises.
            </p>
          </div>

          <div className="alfa-marquee-mask space-y-5 px-2">
            {/* Row 1 */}
            <div className="overflow-hidden py-1">
              <div className="animate-alfa-marquee items-center">
                {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((client, i) => (
                  <div
                    key={`r1-${i}`}
                    className="mx-2.5 flex h-24 sm:h-28 w-48 sm:w-56 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white px-4 py-3 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.65)] hover:scale-[1.04] transition-transform duration-300"
                    title={client.name}
                  >
                    <img
                      src={client.src}
                      alt={client.name}
                      className="h-16 sm:h-[74px] w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Row 2 Reverse */}
            <div className="overflow-hidden py-1">
              <div className="animate-alfa-marquee-reverse items-center">
                {[...CLIENT_LOGOS.slice().reverse(), ...CLIENT_LOGOS.slice().reverse()].map((client, i) => (
                  <div
                    key={`r2-${i}`}
                    className="mx-2.5 flex h-24 sm:h-28 w-48 sm:w-56 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white px-4 py-3 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.65)] hover:scale-[1.04] transition-transform duration-300"
                    title={client.name}
                  >
                    <img
                      src={client.src}
                      alt={client.name}
                      className="h-16 sm:h-[74px] w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Verified Client Testimonials Deck */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-amber-400">Client Voices</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Verified Partner Endorsements
              </h2>
            </div>
            <div className="flex gap-2">
              {TESTIMONIALS.map((t, idx) => (
                <button
                  key={t.company}
                  type="button"
                  onClick={() => setActiveTestimonial(idx)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    activeTestimonial === idx
                      ? "bg-amber-400 text-slate-950"
                      : "btn-glass text-slate-300"
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, idx) => {
              const highlighted = idx === activeTestimonial;
              return (
                <motion.div
                  key={t.company}
                  onClick={() => setActiveTestimonial(idx)}
                  whileHover={{ y: -4 }}
                  className={`glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer ${
                    highlighted ? "border-amber-400/50 shadow-[0_0_40px_-10px_rgba(242,162,29,0.3)]" : ""
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-mono uppercase text-emerald-300">
                        {t.sector}
                      </span>
                      <div className="flex gap-0.5 text-amber-400">
                        {[...Array(5)].map((_, s) => (
                          <Star key={s} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <Quote className="h-7 w-7 text-amber-400/40" />
                    <p className="text-sm text-slate-200 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="font-display text-sm font-bold text-white">{t.author}</div>
                    <div className="text-xs text-amber-300">{t.role}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{t.company}</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="glass-panel rounded-[2rem] p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to Future-Proof Your Facility’s Power?
            </h2>
            <p className="text-sm text-slate-300">
              Visit our Dehiwala showroom at No. 18, Campbell Place, or message our engineering team at{" "}
              <span className="font-mono text-amber-300">info@alfa.lk</span>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <Link href="/contact" className="btn-energy rounded-xl px-6 py-3 text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto">
              Contact Engineering Team <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/shop" className="btn-glass rounded-xl px-5 py-3 text-sm font-semibold inline-flex items-center justify-center w-full sm:w-auto">
              Browse Power Catalog
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
