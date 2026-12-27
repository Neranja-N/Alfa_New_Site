"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  FileText,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Plug,
  ShieldCheck,
  Sun,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { formatLKR, mediaUrl } from "@/lib/api";
import type { BlogPost, Category, Product, Project } from "@/types";

interface Props {
  categories: Category[];
  products: Product[];
  projects: Project[];
  posts: BlogPost[];
}

type PaletteMode = "warm" | "cool";

const PALETTES: Record<
  PaletteMode,
  {
    label: string;
    darkBg: string;
    darkBgElevated: string;
    darkCard: string;
    darkText: string;
    darkMuted: string;
    darkBorder: string;
    darkGlass: string;
    lightBg: string;
    lightBgSubtle: string;
    lightCard: string;
    lightText: string;
    lightMuted: string;
    lightBorder: string;
    lightGlass: string;
    dotColor: string;
    accentDark: string;
    accentLight: string;
    accentDot: string;
    glowDark: string;
    glowLight: string;
  }
> = {
  warm: {
    label: "Warm Stone",
    darkBg: "#111317",
    darkBgElevated: "#171a20",
    darkCard: "#1d2129",
    darkText: "#eff0f3",
    darkMuted: "#9ba1ad",
    darkBorder: "rgba(255,255,255,0.09)",
    darkGlass: "rgba(17,19,23,0.82)",
    lightBg: "#f2f0eb",
    lightBgSubtle: "#e8e5dd",
    lightCard: "#fcfbf8",
    lightText: "#1c2026",
    lightMuted: "#5c616b",
    lightBorder: "rgba(28,32,38,0.11)",
    lightGlass: "rgba(242,240,235,0.86)",
    dotColor: "rgba(28,32,38,0.08)",
    accentDark: "#e6b355",
    accentLight: "#996810",
    accentDot: "#d89c2e",
    glowDark: "rgba(230, 179, 85, 0.13)",
    glowLight: "rgba(153, 104, 16, 0.08)",
  },
  cool: {
    label: "Cool Mist",
    darkBg: "#0e131b",
    darkBgElevated: "#141b25",
    darkCard: "#1a222f",
    darkText: "#ecf0f5",
    darkMuted: "#96a0b2",
    darkBorder: "rgba(255,255,255,0.09)",
    darkGlass: "rgba(14,19,27,0.82)",
    lightBg: "#eef1f6",
    lightBgSubtle: "#e2e6ee",
    lightCard: "#fafbfd",
    lightText: "#18202c",
    lightMuted: "#556072",
    lightBorder: "rgba(24,32,44,0.10)",
    lightGlass: "rgba(238,241,246,0.86)",
    dotColor: "rgba(24,32,44,0.075)",
    accentDark: "#7eb8ea",
    accentLight: "#28618e",
    accentDot: "#4a93cf",
    glowDark: "rgba(126, 184, 234, 0.13)",
    glowLight: "rgba(40, 97, 142, 0.08)",
  },
};

const CLIENT_LOGOS = [
  { name: "SriLankan Airlines", src: "/clients/srilankan-airlines.svg" },
  { name: "LECO", src: "/clients/leco.png" },
  { name: "CEB", src: "/clients/ceb.svg" },
  { name: "Lanka Hospitals", src: "/clients/lanka-hospitals.png" },
  { name: "Kings Hospital", src: "/clients/kings-hospital.png" },
  { name: "Orange Electric", src: "/clients/orange-electric.svg" },
  { name: "Ceylon Tea", src: "/clients/ceylon-tea.png" },
  { name: "Martin Baur", src: "/clients/martin-baur.png" },
  { name: "Orit", src: "/clients/orit.png" },
  { name: "Macson", src: "/clients/macson.png" },
  { name: "Hiru TV", src: "/clients/hiru.svg" },
  { name: "Automobile Association", src: "/clients/aa.svg" },
];

const FALLBACK_CATEGORIES = [
  { id: 1, name: "Online UPS Systems", slug: "ups", description: "True Double-Conversion 1 kVA – 200 kVA rack & tower systems." },
  { id: 2, name: "Deep-Cycle Batteries", slug: "battery", description: "Maintenance-free AGM banks engineered for long backup runtime." },
  { id: 3, name: "Solar & Hybrid Inverters", slug: "inverters", description: "Pure sine wave MPPT conversion for homes & commercial sites." },
  { id: 4, name: "Isolation Transformers", slug: "isolation-transformer", description: "Galvanic noise shielding for medical labs, CNC & data centers." },
  { id: 5, name: "Accessories & STS", slug: "accessories", description: "Static transfer switches, bypass panels & precision racks." },
];

const ENGINEERING_STEPS = [
  {
    step: "01",
    title: "Site Load & Harmonic Audit",
    detail: "On-site measurement of active kW load, peak inrush currents, neutral-earth noise, and backup runtime targets before recommending hardware.",
    deliverables: ["Power quality & thermal log", "Peak inrush & PF report", "Backup autonomy target"],
    metricLabel: "Turnaround",
    metricValue: "24 Hours",
  },
  {
    step: "02",
    title: "System Sizing & Architecture",
    detail: "Matched True Online UPS topology, battery bank autonomy, galvanic isolation class, and N+1 redundancy engineered for your site.",
    deliverables: ["Single-line diagram (SLD)", "Official LKR quotation", "Battery cabinet footprint"],
    metricLabel: "Efficiency",
    metricValue: "Up to 96%",
  },
  {
    step: "03",
    title: "Clean Commissioning & Load Test",
    detail: "Turnkey cabling, changeover simulation, battery discharge validation, and certified handover documentation.",
    deliverables: ["0 ms failover test", "Labelled breaker schedule", "Warranty dossier"],
    metricLabel: "Transfer",
    metricValue: "0 ms Online",
  },
  {
    step: "04",
    title: "Islandwide Preventive AMC",
    detail: "Scheduled thermal inspections, battery impedance checks, and rapid engineering dispatch across Sri Lanka.",
    deliverables: ["Quarterly battery logs", "Priority loaner units", "24/7 WhatsApp desk"],
    metricLabel: "Support",
    metricValue: "Rapid SLA",
  },
];

function getCatIcon(slug: string) {
  if (slug.includes("battery")) return BatteryCharging;
  if (slug.includes("inverter") || slug.includes("solar")) return Sun;
  if (slug.includes("transformer")) return Cpu;
  if (slug.includes("hvac") || slug.includes("air")) return Wind;
  if (slug.includes("accessor")) return Plug;
  return Zap;
}

function CountUp({ to, suffix = "", decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const duration = 1000;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(to * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}
      {suffix}
    </span>
  );
}

function TactileSurface({
  children,
  className = "",
  style,
  glowColor,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  glowColor: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        setSpot({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
          active: true,
        });
      }}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden ${className}`}
      style={style}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
}

export function BlackWhiteSitePreview({ categories, products, projects, posts }: Props) {
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [paletteMode, setPaletteMode] = useState<PaletteMode>("warm");
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [navIsLight, setNavIsLight] = useState(false);

  const p = PALETTES[paletteMode];
  const heroWrapRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: pageProgress } = useScroll();
  const scaleX = useSpring(pageProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroWrapRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.968]);
  const heroY = useTransform(heroScroll, [0, 1], [0, 42]);
  const heroDim = useTransform(heroScroll, [0, 0.85], [1, 0.56]);

  // Multi-chapter Adaptive Navbar: seamlessly detects whichever Dark/Light zone sits under y = 40px
  useEffect(() => {
    const updateNavTone = () => {
      const bands = document.querySelectorAll<HTMLElement>("[data-nav-tone]");
      let tone = "dark";
      bands.forEach((band) => {
        const rect = band.getBoundingClientRect();
        if (rect.top <= 42 && rect.bottom > 42) {
          tone = band.dataset.navTone || "dark";
        }
      });
      setNavIsLight(tone === "light");
    };
    updateNavTone();
    window.addEventListener("scroll", updateNavTone, { passive: true });
    window.addEventListener("resize", updateNavTone, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateNavTone);
      window.removeEventListener("resize", updateNavTone);
    };
  }, []);

  const catList = categories.length > 0 ? categories.slice(0, 5) : FALLBACK_CATEGORIES;
  const heroProduct = products[0];
  const activeStep = ENGINEERING_STEPS[activeStepIdx];

  const filterTabs = useMemo(() => {
    const base = [{ id: "all", label: "All" }];
    const cats = catList.slice(0, 4).map((c) => ({
      id: c.slug,
      label: c.name.replace(" Systems", "").replace("Deep-Cycle ", ""),
    }));
    return [...base, ...cats];
  }, [catList]);

  const filteredProducts = useMemo(() => {
    if (selectedCat === "all") return products.slice(0, 6);
    const match = products.filter((prod) => prod.category?.slug === selectedCat);
    return match.length > 0 ? match.slice(0, 6) : products.slice(0, 6);
  }, [products, selectedCat]);

  const primaryProject = projects[0];
  const secondaryProjects = projects.slice(1, 3);
  const latestPosts = posts.slice(0, 3);

  const paperTextureStyle: React.CSSProperties = {
    backgroundColor: p.lightBg,
    color: p.lightText,
    backgroundImage: `radial-gradient(${p.dotColor} 1px, transparent 1px)`,
    backgroundSize: "24px 24px",
  };

  return (
    <div
      className="min-h-screen w-full font-sans antialiased transition-colors duration-500"
      style={{ backgroundColor: p.darkBg, color: p.darkText }}
    >
      {/* Top Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left"
        style={{ scaleX, backgroundColor: p.accentDot }}
      />

      {/* ADAPTIVE GLASS NAVBAR (flips automatically per chapter!) */}
      <header
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-2xl border-b transition-all duration-300"
        style={{
          backgroundColor: navIsLight ? p.lightGlass : p.darkGlass,
          borderColor: navIsLight ? p.lightBorder : p.darkBorder,
          color: navIsLight ? p.lightText : p.darkText,
        }}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={navIsLight ? "/brand/logo-color.png?v=3" : "/brand/logo-white.png?v=3"}
              alt="Alfa Energy Tech"
              className="h-10 w-auto object-contain transition-opacity duration-300"
            />
            <span
              className="hidden lg:inline-block pl-3 font-mono text-[10px] uppercase tracking-[0.2em] border-l"
              style={{
                color: navIsLight ? p.lightMuted : p.darkMuted,
                borderColor: navIsLight ? p.lightBorder : p.darkBorder,
              }}
            >
              50/50 Balanced Flow
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
            {[
              ["Systems", "#bw-systems"],
              ["Catalog", "#bw-catalog"],
              ["Projects", "#bw-projects"],
              ["Process", "#bw-process"],
              ["Insights", "#bw-insights"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="transition hover:opacity-100 opacity-75"
                style={{ color: navIsLight ? p.lightText : p.darkText }}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="#bw-quote"
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition inline-flex items-center gap-1 hover:opacity-90"
              style={{
                backgroundColor: navIsLight ? p.darkBg : p.lightCard,
                color: navIsLight ? p.darkText : p.lightText,
              }}
            >
              Request Quote <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="md:hidden h-9 w-9 rounded-full border flex items-center justify-center"
              style={{
                borderColor: navIsLight ? p.lightBorder : p.darkBorder,
                color: navIsLight ? p.lightText : p.darkText,
              }}
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div
            className="md:hidden border-t px-5 py-4 space-y-3 text-sm"
            style={{
              backgroundColor: navIsLight ? p.lightBg : p.darkBg,
              borderColor: navIsLight ? p.lightBorder : p.darkBorder,
            }}
          >
            {[
              ["Systems", "#bw-systems"],
              ["Catalog", "#bw-catalog"],
              ["Projects", "#bw-projects"],
              ["Process", "#bw-process"],
              ["Insights", "#bw-insights"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenu(false)}
                className="block py-1"
                style={{ color: navIsLight ? p.lightText : p.darkText }}
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ============================================================
          CHAPTER 1 [DARK — ~35%]: Hero + Power Lines + Verified Clients
          Compact, authoritative obsidian opening — moves clients UP out
          of the light area so the light area stays lean and purposeful!
      ============================================================ */}
      <div
        ref={heroWrapRef}
        data-nav-tone="dark"
        className="relative overflow-hidden"
        style={{ backgroundColor: p.darkBg }}
      >
        <motion.div style={{ scale: heroScale, y: heroY, opacity: heroDim }} className="origin-top">
          {/* Hero */}
          <section className="relative pt-28 sm:pt-32 pb-12 sm:pb-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-[6%] h-[500px] w-[500px] rounded-full blur-[150px] opacity-[0.16]"
              style={{ backgroundColor: p.accentDark }}
            />
            <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                  className="lg:col-span-7 space-y-6"
                >
                  <div
                    className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.22em]"
                    style={{ color: p.darkMuted }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: p.accentDot }} />
                    Alfa Energy Tech (Pvt) Ltd — Colombo
                  </div>

                  <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-semibold tracking-[-0.036em] leading-[1.03]">
                    Quiet Confidence for{" "}
                    <span style={{ color: p.darkMuted }}>Critical Power.</span>
                  </h1>

                  <p className="text-sm sm:text-lg max-w-xl leading-relaxed" style={{ color: p.darkMuted }}>
                    True Online Double-Conversion UPS, Deep-Cycle VRLA Batteries, Solar Hybrid Inverters, and Galvanic
                    Isolation Systems — commissioned across Sri Lankan hospitals, utilities, and enterprise data centers.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href="#bw-catalog"
                      className="rounded-full px-7 py-3 text-xs sm:text-sm font-semibold transition inline-flex items-center gap-2 hover:scale-[1.02]"
                      style={{ backgroundColor: p.lightCard, color: p.lightText }}
                    >
                      Explore Hardware <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#bw-quote"
                      className="rounded-full border px-6 py-3 text-xs sm:text-sm font-medium transition inline-flex items-center gap-2 hover:bg-white/[0.08]"
                      style={{ borderColor: p.darkBorder, color: p.darkText }}
                    >
                      <FileText className="h-4 w-4" /> Instant Quotation PDF
                    </a>
                  </div>

                  <div
                    className="pt-6 mt-2 border-t grid grid-cols-3 gap-6 max-w-lg"
                    style={{ borderColor: p.darkBorder }}
                  >
                    <div>
                      <div className="font-display text-2xl sm:text-3xl font-semibold">0 ms</div>
                      <div className="text-[11px] font-mono uppercase tracking-wider mt-0.5" style={{ color: p.darkMuted }}>
                        Transfer
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-2xl sm:text-3xl font-semibold">
                        <CountUp to={99.99} decimals={2} suffix="%" />
                      </div>
                      <div className="text-[11px] font-mono uppercase tracking-wider mt-0.5" style={{ color: p.darkMuted }}>
                        Availability
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-2xl sm:text-3xl font-semibold">
                        <CountUp to={500} suffix="+" />
                      </div>
                      <div className="text-[11px] font-mono uppercase tracking-wider mt-0.5" style={{ color: p.darkMuted }}>
                        Sites Live
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="lg:col-span-5"
                >
                  <div
                    className="rounded-[2rem] p-6 sm:p-7 shadow-[0_36px_90px_-28px_rgba(0,0,0,0.72)]"
                    style={{ backgroundColor: p.lightCard, color: p.lightText }}
                  >
                    <div
                      className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] mb-4"
                      style={{ color: p.lightMuted }}
                    >
                      <span>Featured Release</span>
                      <span className="inline-flex items-center gap-1 font-semibold" style={{ color: p.lightText }}>
                        <ShieldCheck className="h-3.5 w-3.5" /> Certified
                      </span>
                    </div>
                    <div
                      className="aspect-[4/3] w-full flex items-center justify-center rounded-2xl p-6 overflow-hidden"
                      style={{ backgroundColor: p.lightBgSubtle }}
                    >
                      {heroProduct?.primary_image ? (
                        <motion.img
                          whileHover={{ scale: 1.05 }}
                          transition={{ type: "spring", stiffness: 260, damping: 22 }}
                          src={mediaUrl(heroProduct.primary_image)}
                          alt={heroProduct.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Zap className="h-14 w-14 opacity-25" />
                      )}
                    </div>
                    <div
                      className="mt-4 pt-4 border-t flex items-end justify-between gap-4"
                      style={{ borderColor: p.lightBorder }}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: p.accentLight }}>
                          {heroProduct?.category?.name || "Online UPS"}
                        </div>
                        <div className="font-display text-base sm:text-lg font-semibold truncate mt-0.5">
                          {heroProduct?.name || "Alfa Energy Neo Plus 10 kVA"}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] font-mono uppercase" style={{ color: p.lightMuted }}>From</div>
                        <div className="font-mono text-sm sm:text-base font-bold">
                          {heroProduct ? formatLKR(heroProduct.effective_price) : "LKR 385,000"}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Compact Power Architecture Matrix */}
          <section id="bw-systems" className="border-t py-10" style={{ borderColor: p.darkBorder }}>
            <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px rounded-2xl overflow-hidden"
                style={{ backgroundColor: p.darkBorder }}
              >
                {catList.map((cat, idx) => {
                  const Icon = getCatIcon(cat.slug);
                  return (
                    <a
                      key={cat.id}
                      href="#bw-catalog"
                      onClick={() => setSelectedCat(cat.slug)}
                      className="group block"
                      style={{ backgroundColor: p.darkBgElevated }}
                    >
                      <TactileSurface glowColor={p.glowDark} className="p-5 h-full">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px]" style={{ color: p.darkMuted }}>0{idx + 1}</span>
                            <Icon className="h-4 w-4 opacity-75 group-hover:opacity-100 transition" />
                          </div>
                          <h3 className="font-display text-sm font-semibold leading-snug">{cat.name}</h3>
                          <p className="text-[11px] leading-relaxed line-clamp-2" style={{ color: p.darkMuted }}>
                            {cat.description || "Engineered for continuous reliability."}
                          </p>
                        </div>
                        <div className="pt-3 mt-3 flex items-center gap-1 text-[11px] font-medium" style={{ color: p.darkMuted }}>
                          <span className="group-hover:text-white transition">Explore</span>
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                        </div>
                      </TactileSurface>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Compact Trusted Clients Rail — cleanly inside Dark Opening (with crisp subtle white pills) */}
          <section className="border-t pt-8 pb-24 sm:pb-28" style={{ borderColor: p.darkBorder }}>
            <div className="mx-auto max-w-[1360px] px-4 sm:px-8 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: p.darkMuted }}>
                  Trusted by Leading Sri Lankan Institutions
                </span>
                <span className="hidden sm:inline font-mono text-[10px]" style={{ color: p.accentDark }}>
                  Aviation · Healthcare · Utilities · Enterprise
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {CLIENT_LOGOS.map((client) => (
                  <div
                    key={client.name}
                    className="rounded-xl h-14 px-3 flex items-center justify-center transition opacity-90 hover:opacity-100 hover:scale-[1.03]"
                    style={{ backgroundColor: "rgba(252,251,248,0.96)" }}
                  >
                    <img
                      src={client.src}
                      alt={client.name}
                      className="max-h-8 max-w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </motion.div>
      </div>

      {/* ============================================================
          CHAPTER 2 [COMPACT WARM STONE LIGHT SHEET — ~25%]
          ONLY the Hardware Catalog lives here — zero massive white stretch!
          Subtle architectural micro-dot texture gives rich tactile depth.
      ============================================================ */}
      <div
        data-nav-tone="light"
        className="relative z-20 -mt-12 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] shadow-[0_-22px_65px_-22px_rgba(0,0,0,0.45)] transition-colors duration-500"
        style={paperTextureStyle}
      >
        <div className="pt-4 flex justify-center">
          <div className="h-1 w-10 rounded-full opacity-20" style={{ backgroundColor: p.lightText }} />
        </div>

        <section id="bw-catalog" className="pt-8 pb-24 sm:pt-12 sm:pb-28">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: p.accentLight }}>
                  01 — Hardware Catalog
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] mt-1">
                  Precision Power Systems
                </h2>
              </div>

              <div
                className="flex flex-wrap gap-1 rounded-full p-1 w-fit border"
                style={{ backgroundColor: p.lightCard, borderColor: p.lightBorder }}
              >
                {filterTabs.map((tab) => {
                  const active = selectedCat === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedCat(tab.id)}
                      className="relative px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer"
                      style={{ color: active ? p.darkText : p.lightMuted }}
                    >
                      {active && (
                        <motion.span
                          layoutId="bwTightCatalogTab"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full"
                          style={{ backgroundColor: p.darkBg }}
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCat}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filteredProducts.map((product) => (
                  <TactileSurface
                    key={product.id}
                    glowColor={p.glowLight}
                    className="group rounded-[1.5rem] border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-26px_rgba(24,28,36,0.22)]"
                    style={{ backgroundColor: p.lightCard, borderColor: p.lightBorder }}
                  >
                    <div
                      className="relative aspect-[16/11] p-7 flex items-center justify-center overflow-hidden"
                      style={{ backgroundColor: p.lightBgSubtle }}
                    >
                      <span
                        className="absolute top-3.5 left-3.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium"
                        style={{ backgroundColor: p.lightCard, color: p.lightText }}
                      >
                        {product.category?.name || "Hardware"}
                      </span>
                      {product.primary_image ? (
                        <img
                          src={mediaUrl(product.primary_image)}
                          alt={product.name}
                          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <Zap className="h-10 w-10 opacity-20" />
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1">
                        {product.sku && (
                          <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: p.lightMuted }}>
                            SKU · {product.sku}
                          </div>
                        )}
                        <h3 className="font-display text-base sm:text-lg font-semibold leading-snug line-clamp-2">
                          {product.name}
                        </h3>
                      </div>

                      <div
                        className="pt-3.5 border-t flex items-center justify-between gap-3"
                        style={{ borderColor: p.lightBorder }}
                      >
                        <div className="font-mono text-base sm:text-lg font-bold tracking-tight">
                          {formatLKR(product.effective_price)}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Link
                            href="/quotation"
                            className="rounded-full border px-3 py-1.5 text-[11px] font-medium transition hover:bg-black/5"
                            style={{ borderColor: p.lightBorder, color: p.lightText }}
                          >
                            + Quote
                          </Link>
                          <Link
                            href={`/product/${product.slug}`}
                            className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition inline-flex items-center gap-1 hover:scale-[1.03]"
                            style={{ backgroundColor: p.darkBg, color: p.darkText }}
                          >
                            Specs <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </TactileSurface>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Compact Catalog Utility Strip */}
            <div
              className="rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              style={{ backgroundColor: p.lightCard, borderColor: p.lightBorder }}
            >
              <span style={{ color: p.lightMuted }}>
                Looking for bulk rackmount sizing, parallel redundancy, or hospital isolation specs?
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <Link href="/shop" className="font-semibold underline underline-offset-4 hover:opacity-75">
                  Browse Full Catalog
                </Link>
                <a
                  href="https://wa.me/94777688628"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold inline-flex items-center gap-1"
                  style={{ color: p.accentLight }}
                >
                  Ask Engineer <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ============================================================
          CHAPTER 3 [DARK — ~30%]: Projects + Engineering Process
          Moves rich project photography onto soft obsidian so images POP
          and cuts the page's white area right in half (~50% Dark / ~50% Light)!
      ============================================================ */}
      <div
        data-nav-tone="dark"
        className="relative z-30 -mt-12 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] shadow-[0_-22px_65px_-22px_rgba(0,0,0,0.52)] transition-colors duration-500"
        style={{ backgroundColor: p.darkBg, color: p.darkText }}
      >
        <div className="pt-4 flex justify-center">
          <div className="h-1 w-10 rounded-full opacity-20 bg-white" />
        </div>

        {/* Asymmetric Projects Showcase on Rich Charcoal */}
        <section id="bw-projects" className="pt-10 sm:pt-14 pb-14 sm:pb-16">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 space-y-9">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: p.accentDark }}>
                  02 — Commissioned Projects
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] mt-1">
                  Proven in Mission-Critical Sites
                </h2>
              </div>
              <Link
                href="/projects"
                className="rounded-full border px-5 py-2 text-xs font-semibold transition inline-flex items-center gap-1.5 w-fit hover:bg-white/10"
                style={{ borderColor: p.darkBorder, color: p.darkText }}
              >
                All 8 Case Studies <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {primaryProject && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <Link
                  href={`/projects/${primaryProject.slug}`}
                  className="lg:col-span-7 group rounded-[1.75rem] overflow-hidden border flex flex-col transition-all duration-300 hover:border-white/25"
                  style={{ backgroundColor: p.darkBgElevated, borderColor: p.darkBorder }}
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-black">
                    {primaryProject.featured_image && (
                      <img
                        src={mediaUrl(primaryProject.featured_image)}
                        alt={primaryProject.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                    <span
                      className="absolute top-4 left-4 rounded-full px-3 py-1 font-mono text-[10px] font-semibold backdrop-blur-md"
                      style={{ backgroundColor: "rgba(17,19,23,0.82)", color: p.darkText }}
                    >
                      Flagship · {primaryProject.category}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono" style={{ color: p.darkMuted }}>
                        {primaryProject.client_name} · {primaryProject.location}
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold leading-tight group-hover:underline">
                        {primaryProject.title}
                      </h3>
                      <p className="text-xs sm:text-sm line-clamp-2" style={{ color: p.darkMuted }}>
                        {primaryProject.summary}
                      </p>
                    </div>
                    <div className="pt-3 border-t flex items-center justify-between text-xs font-semibold" style={{ borderColor: p.darkBorder }}>
                      <span className="font-mono" style={{ color: p.accentDark }}>{primaryProject.capacity}</span>
                      <span className="inline-flex items-center gap-1">Inspect Study <ArrowUpRight className="h-4 w-4" /></span>
                    </div>
                  </div>
                </Link>

                <div className="lg:col-span-5 flex flex-col gap-5">
                  {secondaryProjects.map((project, idx) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.slug}`}
                      className="group flex-1 rounded-[1.5rem] overflow-hidden border grid grid-cols-1 sm:grid-cols-12 transition-all duration-300 hover:border-white/25"
                      style={{ backgroundColor: p.darkBgElevated, borderColor: p.darkBorder }}
                    >
                      <div className="sm:col-span-5 relative min-h-[145px] overflow-hidden bg-black">
                        {project.featured_image && (
                          <img
                            src={mediaUrl(project.featured_image)}
                            alt={project.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-3">
                        <div className="space-y-1">
                          <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: p.accentDark }}>
                            0{idx + 2} · {project.category}
                          </span>
                          <h3 className="font-display text-base font-semibold leading-snug line-clamp-2 group-hover:underline">
                            {project.title}
                          </h3>
                          <p className="text-[11px] line-clamp-1" style={{ color: p.darkMuted }}>
                            {project.client_name} — {project.location}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="font-mono truncate" style={{ color: p.darkMuted }}>{project.capacity}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Interactive Engineering Process — Integrated smoothly below Projects */}
        <section id="bw-process" className="border-t pt-14 pb-24 sm:pb-28" style={{ borderColor: p.darkBorder }}>
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 space-y-9">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: p.accentDark }}>
                  03 — Engineering Method
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] mt-1">
                  Engineered &amp; Supported End to End
                </h2>
              </div>
              <div className="flex items-center gap-6 text-xs font-mono">
                <div>
                  <strong className="font-display text-2xl font-semibold text-white"><CountUp to={10} suffix="+" /></strong>{" "}
                  <span style={{ color: p.darkMuted }}>Years</span>
                </div>
                <div className="h-6 w-px bg-white/15" />
                <div>
                  <strong className="font-display text-2xl font-semibold text-white">24/7</strong>{" "}
                  <span style={{ color: p.darkMuted }}>AMC SLA</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 flex flex-col gap-2">
                {ENGINEERING_STEPS.map((item, idx) => {
                  const active = activeStepIdx === idx;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      className="relative text-left rounded-2xl border px-5 py-3.5 transition cursor-pointer overflow-hidden"
                      style={{
                        backgroundColor: active ? p.darkCard : "transparent",
                        borderColor: active ? "rgba(255,255,255,0.2)" : p.darkBorder,
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="bwBalancedStepBar"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full"
                          style={{ backgroundColor: p.accentDot }}
                        />
                      )}
                      <div className="flex items-center justify-between gap-3 pl-2">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold" style={{ color: active ? p.accentDark : p.darkMuted }}>
                            {item.step}
                          </span>
                          <span className="font-display text-sm sm:text-base font-semibold">{item.title}</span>
                        </div>
                        <ArrowRight className={`h-4 w-4 transition ${active ? "opacity-100" : "opacity-30"}`} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep.step}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="h-full rounded-3xl border p-6 sm:p-8 flex flex-col justify-between gap-6"
                    style={{ backgroundColor: p.darkBgElevated, borderColor: p.darkBorder }}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: p.accentDark }}>
                          Phase {activeStep.step} / 04
                        </span>
                        <span className="rounded-full border px-3 py-1 font-mono text-[10px]" style={{ borderColor: p.darkBorder }}>
                          {activeStep.metricLabel}: <strong>{activeStep.metricValue}</strong>
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold">{activeStep.title}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: p.darkMuted }}>{activeStep.detail}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeStep.deliverables.map((d) => (
                        <div
                          key={d}
                          className="rounded-xl border px-3 py-2 text-xs flex items-center gap-2"
                          style={{ backgroundColor: p.darkCard, borderColor: p.darkBorder }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: p.accentDark }} />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ============================================================
          CHAPTER 4 [COMPACT WARM STONE — ~15%]: Insights + Quotation Bar
      ============================================================ */}
      <div
        data-nav-tone="light"
        className="relative z-40 -mt-12 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] shadow-[0_-22px_65px_-22px_rgba(0,0,0,0.42)] transition-colors duration-500"
        style={paperTextureStyle}
      >
        <div className="pt-4 flex justify-center">
          <div className="h-1 w-10 rounded-full opacity-20" style={{ backgroundColor: p.lightText }} />
        </div>

        {latestPosts.length > 0 && (
          <section id="bw-insights" className="pt-8 sm:pt-12 pb-12">
            <div className="mx-auto max-w-[1360px] px-4 sm:px-8 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: p.accentLight }}>
                    04 — Knowledge Hub
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] mt-1">
                    Technical Guides &amp; Field Notes
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="rounded-full border px-4 py-1.5 text-xs font-semibold transition inline-flex items-center gap-1.5 w-fit hover:bg-black/5"
                  style={{ borderColor: p.lightBorder, color: p.lightText }}
                >
                  All Articles <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y border-y" style={{ borderColor: p.lightBorder }}>
                {latestPosts.map((post, idx) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center transition hover:px-2"
                  >
                    <div className="md:col-span-1 font-mono text-xs" style={{ color: p.lightMuted }}>0{idx + 1}</div>
                    <div className="md:col-span-3">
                      {post.featured_image && (
                        <div className="aspect-[16/9] rounded-xl overflow-hidden" style={{ backgroundColor: p.lightBgSubtle }}>
                          <img
                            src={mediaUrl(post.featured_image)}
                            alt={post.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-6 space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: p.accentLight }}>
                        {post.category} · {post.reading_time_min} min read
                      </span>
                      <h3 className="font-display text-lg font-semibold leading-snug group-hover:underline">
                        {post.title}
                      </h3>
                      <p className="text-xs line-clamp-1" style={{ color: p.lightMuted }}>{post.excerpt}</p>
                    </div>
                    <div className="md:col-span-2 flex md:justify-end">
                      <span
                        className="h-10 w-10 rounded-full border flex items-center justify-center transition group-hover:scale-110"
                        style={{ borderColor: p.lightBorder }}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Compact Closing CTA Ribbon inside Warm Light */}
        <section id="bw-quote" className="pb-20 sm:pb-24 px-4 sm:px-8">
          <div
            className="mx-auto max-w-[1360px] rounded-[2rem] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_24px_60px_-28px_rgba(17,19,23,0.45)]"
            style={{ backgroundColor: p.darkBg, color: p.darkText }}
          >
            <div className="space-y-1.5 max-w-xl">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: p.accentDark }}>
                Instant Procurement
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                Need an Official LKR Quotation?
              </h3>
              <p className="text-xs sm:text-sm" style={{ color: p.darkMuted }}>
                Generate a stamped letterhead PDF in seconds, or message our engineering team on WhatsApp.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/quotation"
                className="rounded-full px-6 py-3 text-xs sm:text-sm font-semibold text-center transition inline-flex items-center justify-center gap-2 hover:scale-[1.02]"
                style={{ backgroundColor: p.lightCard, color: p.lightText }}
              >
                <FileText className="h-4 w-4" /> Quotation PDF
              </Link>
              <a
                href="https://wa.me/94777688628"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border px-6 py-3 text-xs sm:text-sm font-medium text-center transition inline-flex items-center justify-center gap-2 hover:bg-white/10"
                style={{ borderColor: p.darkBorder, color: p.darkText }}
              >
                <MessageCircle className="h-4 w-4" /> +94 77 768 8628
              </a>
            </div>
          </div>
        </section>

        {/* Grounded Dark Footer */}
        <footer
          data-nav-tone="dark"
          className="rounded-t-[2.5rem] sm:rounded-t-[3.25rem] pt-14 pb-28 transition-colors duration-500"
          style={{ backgroundColor: p.darkBg, color: p.darkText }}
        >
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b" style={{ borderColor: p.darkBorder }}>
              <div className="md:col-span-5 space-y-4">
                <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-14 w-auto object-contain opacity-95" />
                <p className="text-xs sm:text-sm max-w-sm leading-relaxed" style={{ color: p.darkMuted }}>
                  Powering The Future, Today! Industrial-grade UPS, Deep-Cycle Batteries, Solar Inverters, and
                  Isolation Transformers across Sri Lanka.
                </p>
              </div>
              <div className="md:col-span-3 space-y-2 text-xs" style={{ color: p.darkMuted }}>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] mb-2.5" style={{ color: p.darkText }}>
                  Navigation
                </div>
                <Link href="/" className="block hover:text-white transition">Live Storefront</Link>
                <Link href="/shop" className="block hover:text-white transition">All Products</Link>
                <Link href="/projects" className="block hover:text-white transition">Projects Portfolio</Link>
                <Link href="/about" className="block hover:text-white transition">About Us</Link>
                <Link href="/contact" className="block hover:text-white transition">Contact</Link>
              </div>
              <div className="md:col-span-4 space-y-2 text-xs" style={{ color: p.darkMuted }}>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] mb-2.5" style={{ color: p.darkText }}>
                  Colombo HQ
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5 opacity-80" />
                  <span>No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 opacity-80" />
                  <span>+94 11 244 9944 • +94 77 768 8628</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 opacity-80" />
                  <span>info@alfa.lk</span>
                </div>
              </div>
            </div>
            <div
              className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono"
              style={{ color: p.darkMuted }}
            >
              <span>© {new Date().getFullYear()} Alfa Energy Tech (Pvt) Ltd.</span>
              <span>BALANCED 50/50 DARK &amp; LIGHT CONCEPT (/testbw)</span>
            </div>
          </div>
        </footer>
      </div>

      {/* Minimal Floating Tone Switcher */}
      <div
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full border backdrop-blur-xl px-2.5 py-1.5 shadow-2xl text-xs"
        style={{
          backgroundColor: "rgba(17, 19, 23, 0.90)",
          borderColor: "rgba(255,255,255,0.16)",
          color: "#eff0f3",
        }}
      >
        <Link
          href="/testui"
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-zinc-300 hover:text-white hover:bg-white/10 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> /testui
        </Link>
        <span className="h-4 w-px bg-white/15" />
        {(["warm", "cool"] as const).map((mode) => {
          const active = paletteMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setPaletteMode(mode)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-medium transition cursor-pointer"
              style={{
                backgroundColor: active ? PALETTES[mode].lightCard : "transparent",
                color: active ? PALETTES[mode].lightText : "#a1a7b3",
              }}
            >
              <span
                className="h-2 w-2 rounded-full border border-black/15"
                style={{ backgroundColor: PALETTES[mode].lightBgSubtle }}
              />
              {PALETTES[mode].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
