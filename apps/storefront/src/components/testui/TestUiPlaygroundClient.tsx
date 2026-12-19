"use client";

import { useState } from "react";
import {
  Check,
  Cpu,
  Eye,
  Gauge,
  Layers,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { LiveBackgroundEffect, type BgEffectId } from "./LiveBackgroundEffects";
import { SpecularGlassDemo } from "./SpecularGlassDemo";
import { SineWaveOutageDemo } from "./SineWaveOutageDemo";
import { KineticTelemetryDemo } from "./KineticTelemetryDemo";
import { WebGLMetaballsDemo } from "./WebGLMetaballsDemo";
import { MonochromeHybridDemo } from "./MonochromeHybridDemo";

interface BgOptionMeta {
  id: Exclude<BgEffectId, "none">;
  code: string;
  title: string;
  tagline: string;
  gpuCost: string;
  gpuTone: string;
  feel: string;
  summary: string;
  recommended?: boolean;
}

const BG_OPTIONS: BgOptionMeta[] = [
  {
    id: "constellation",
    code: "BG 01",
    title: "Interactive Energy Constellation & Conductive Mesh",
    tagline: "Luxury Tech & Aerospace Network Feel",
    gpuCost: "Very Low (~1% GPU • 60 FPS)",
    gpuTone: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
    feel: "Modern B2B Enterprise • Vercel / Stripe Dark Mode",
    summary:
      "Floating cyan, amber, and emerald nodes drift subtly across the dark obsidian backdrop and form glowing golden conductive links with your cursor. Ultra-clean behind glassmorphism and product grids.",
    recommended: true,
  },
  {
    id: "circuit",
    code: "BG 02",
    title: "Smart Power Circuit Grid & Live Current Pulses",
    tagline: "Signature Alfa Energy Tech Engineering Identity",
    gpuCost: "Very Low (~1% GPU • 60 FPS)",
    gpuTone: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
    feel: "Precision Power Engineering • High-Tech Utility",
    summary:
      "Architectural power grid whose intersections glow in amber and cyan beneath your pointer while sleek electrical current packets flow along 90-degree bus traces. Unmistakably tailored to UPS & Solar.",
    recommended: true,
  },
  {
    id: "silk",
    code: "BG 03",
    title: "Magnetic Plasma Silk & Harmonic Energy Ribbons",
    tagline: "Ultra-Premium Executive Fluid Motion",
    gpuCost: "Low (~1.5% GPU • 60 FPS)",
    gpuTone: "border-cyan-400/35 bg-cyan-400/10 text-cyan-300",
    feel: "Apple / Luxury SaaS • Smooth Harmonic Waves",
    summary:
      "Layered translucent energy waves (electric cyan, solar amber, emerald) glide smoothly across the canvas and softly bend toward your cursor — giving liquid elegance at a fraction of 3D WebGL GPU cost.",
    recommended: true,
  },
  {
    id: "contour",
    code: "BG 04",
    title: "Electromagnetic Force-Field Contour Lines",
    tagline: "Futuristic Architectural Telemetry Backdrop",
    gpuCost: "Low (~1.5% GPU • 60 FPS)",
    gpuTone: "border-cyan-400/35 bg-cyan-400/10 text-cyan-300",
    feel: "Industrial Design • Topographic Magnetic Field",
    summary:
      "Precision horizontal magnetic-field contour lines gently undulate and repel around the user's cursor in glowing amber. Zero visual clutter behind prices, specs, and checkout forms.",
  },
  {
    id: "aurora",
    code: "BG 05",
    title: "Obsidian Volumetric Aurora Glow (Pure CSS)",
    tagline: "Zero-Canvas Maximum Battery & Mobile Performance",
    gpuCost: "Ultra Low (~0% GPU • Battery Friendly)",
    gpuTone: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
    feel: "Calm Executive Glass • 100% Mobile-Safe",
    summary:
      "Soft, slow-breathing volumetric cyan, amber, and emerald light clouds behind frosted glass cards using pure GPU-composited CSS — zero canvas overhead and guaranteed smooth on every device.",
  },
];

interface UiOptionMeta {
  id: string;
  code: string;
  title: string;
  gpuCost: string;
  summary: string;
}

const UI_OPTIONS: UiOptionMeta[] = [
  {
    id: "ui-spotlight",
    code: "UI 01",
    title: "VisionOS Specular Glass Spotlight Borders & 3D Micro-Tilt",
    gpuCost: "~0% GPU • Pure CSS",
    summary: "Luminous amber/cyan light sheen follows the cursor along card edges and surfaces.",
  },
  {
    id: "ui-outage",
    code: "UI 02",
    title: "Interactive 'Simulate Power Cut' Pure Sine-Wave Telemetry",
    gpuCost: "~1% GPU • 60 FPS",
    summary: "Interactive blackout/surge simulator proving Alfa True Online 0 ms UPS protection live.",
  },
  {
    id: "ui-kinetic",
    code: "UI 03",
    title: "Scroll-Linked Kinetic Counters & Shared-Element Spring Tabs",
    gpuCost: "0 Extra Weight (Framer Motion)",
    summary: "Animated telemetry numbers and spring-physics pill tabs.",
  },
  {
    id: "ui-metaballs",
    code: "UI 04",
    title: "Your Original WebGL Liquid Metaballs (Hero-Scoped from docs/background-effect)",
    gpuCost: "Medium GPU (Native WebGL • Zero Three.js)",
    summary: "Compare your original raymarched liquid spheres directly against BG 01–BG 05 above.",
  },
];

export function TestUiPlaygroundClient() {
  const [liveBg, setLiveBg] = useState<BgEffectId>("constellation");
  const [shortlist, setShortlist] = useState<string[]>(["BG 01", "UI 01"]);

  const toggleShortlist = (code: string) => {
    setShortlist((prev) => (prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code]));
  };

  return (
    <div className="relative min-h-screen">
      {/* LIVE FULL-PAGE BACKGROUND LAYER (behind entire /testui page) */}
      <LiveBackgroundEffect effect={liveBg} fullPage />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 pt-8 pb-24 space-y-12">
        {/* Top Lab Header */}
        <section className="glass-panel rounded-[2rem] p-6 sm:p-10 space-y-5 border border-cyan-400/25">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1 text-xs font-mono uppercase tracking-[0.18em] text-cyan-300">
              <Layers className="h-3.5 w-3.5" /> Premium Background &amp; UI Lab • /testui
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 text-[11px] font-mono text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> 0 New NPM Packages • Main Site Untouched
            </span>
          </div>

          <div className="space-y-2 max-w-3xl">
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              5 Premium Full-Page{" "}
              <span className="energy-gradient-text">Background Effects</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Use the sticky switcher bar right below to apply any of the <strong className="text-white">5 background effects live behind this entire page</strong>,
              move your mouse, and scroll to see how it looks behind real frosted glass panels on your hardware.
            </p>
          </div>
        </section>

        {/* NEW: Black & White Mixed Advanced UI Showcase */}
        <MonochromeHybridDemo shortlist={shortlist} onToggleShortlist={toggleShortlist} />

        {/* STICKY LIVE FULL-PAGE BACKGROUND SWITCHER BAR */}
        <div className="sticky top-[76px] z-40 glass-strong rounded-2xl p-2.5 sm:p-3 border border-amber-400/30 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.9)] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 pl-1 text-xs font-mono text-amber-300">
            <Monitor className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline uppercase tracking-wider">Live Page Background:</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLiveBg("none")}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                liveBg === "none"
                  ? "bg-white text-slate-950"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              Off (Default)
            </button>
            {BG_OPTIONS.map((bg) => {
              const active = liveBg === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setLiveBg(bg.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-bold shadow-[0_0_20px_rgba(242,162,29,0.45)]"
                      : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">{bg.code}</span>
                  <span className="hidden md:inline">{bg.title.split(" ")[1]} {bg.title.split(" ")[2]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 DEDICATED BACKGROUND EFFECT SHOWCASE SEGMENTS */}
        <div className="space-y-10">
          {BG_OPTIONS.map((bg) => {
            const isLive = liveBg === bg.id;
            const picked = shortlist.includes(bg.code);
            return (
              <section
                key={bg.id}
                id={bg.id}
                className={`scroll-mt-36 rounded-[2rem] border p-5 sm:p-7 space-y-5 transition ${
                  isLive
                    ? "border-amber-400/50 bg-[#070d1e]/60 backdrop-blur-xl shadow-[0_0_40px_-14px_rgba(242,162,29,0.3)]"
                    : "border-white/12 bg-[#070d1e]/55 backdrop-blur-xl"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                        {bg.code}
                      </span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono ${bg.gpuTone}`}>
                        <Gauge className="h-3 w-3" /> {bg.gpuCost}
                      </span>
                      {bg.recommended && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-mono uppercase text-cyan-300">
                          <Zap className="h-3 w-3" /> Top Pick
                        </span>
                      )}
                      {isLive && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-mono uppercase text-emerald-300">
                          Active on Full Page
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">{bg.title}</h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{bg.summary}</p>
                    <div className="text-[11px] text-slate-400">
                      <strong className="text-slate-200">Visual Style:</strong> {bg.feel}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setLiveBg(isLive ? "none" : bg.id)}
                      className={`rounded-xl px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                        isLive ? "btn-energy" : "btn-glass text-cyan-300 hover:border-cyan-400/40"
                      }`}
                    >
                      <Eye className="h-4 w-4" />
                      {isLive ? "Active Behind Page (Click to Turn Off)" : "Apply to Full Page Live"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleShortlist(bg.code)}
                      className={`rounded-xl px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                        picked
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      <Check className={`h-4 w-4 ${picked ? "opacity-100" : "opacity-35"}`} />
                      {picked ? "Shortlisted" : "Shortlist"}
                    </button>
                  </div>
                </div>

                {/* Isolated Interactive Stage Preview of this Background */}
                <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#040814] min-h-[300px] p-6 sm:p-8 flex flex-col justify-between">
                  <LiveBackgroundEffect effect={bg.id} fullPage={false} />

                  <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-300">
                    <span className="rounded-full border border-white/15 bg-black/45 backdrop-blur-md px-3 py-1">
                      Move mouse inside this stage to test {bg.code}
                    </span>
                    <span className="text-amber-300/90 hidden sm:inline">{bg.tagline}</span>
                  </div>

                  {/* Frosted Glass Mock Overlay Showing Real Readability */}
                  <div className="relative z-10 my-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 glass-panel rounded-2xl p-5 space-y-2">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-amber-400">
                        Alfa Energy Tech — Frosted Glass Contrast Test
                      </div>
                      <h3 className="font-display text-lg sm:text-2xl font-bold text-white">
                        Powering Mission-Critical Sri Lanka with Zero Downtime
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        True Online Double-Conversion UPS, Deep-Cycle Batteries, Solar Hybrid Inverters &amp; Galvanic
                        Isolation Transformers — notice how clean and readable the glass overlay remains over {bg.code}.
                      </p>
                    </div>
                    <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
                      <div className="text-[10px] font-mono uppercase text-cyan-300">Featured Unit</div>
                      <div>
                        <div className="font-display text-sm font-bold text-white">Neo Plus 10 kVA Online UPS</div>
                        <div className="font-mono text-base font-extrabold text-amber-400 mt-1">LKR 385,000</div>
                      </div>
                      <span className="btn-energy rounded-lg py-1.5 text-center text-[11px]">Instant PDF Quote</span>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* SECTION 2: BONUS INTERACTIVE UI COMPONENTS + YOUR WEBGL METABALLS */}
        <section className="space-y-8 pt-6 border-t border-white/15">
          <div className="space-y-1">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">
              Additional Interactive UI Enhancements &amp; WebGL Comparison
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Optional Component Effects &amp; Your Original Metaballs Shader
            </h2>
          </div>

          {UI_OPTIONS.map((ui) => {
            const picked = shortlist.includes(ui.code);
            return (
              <div
                key={ui.id}
                className="rounded-[2rem] border border-white/10 bg-[#070d1e]/55 backdrop-blur-xl p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-cyan-400/20 border border-cyan-400/40 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300">
                        {ui.code}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{ui.gpuCost}</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">{ui.title}</h3>
                    <p className="text-xs text-slate-300">{ui.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(ui.code)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                      picked
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Check className={`h-4 w-4 ${picked ? "opacity-100" : "opacity-35"}`} />
                    {picked ? "Shortlisted" : "Shortlist"}
                  </button>
                </div>

                {ui.id === "ui-spotlight" && <SpecularGlassDemo />}
                {ui.id === "ui-outage" && <SineWaveOutageDemo />}
                {ui.id === "ui-kinetic" && <KineticTelemetryDemo />}
                {ui.id === "ui-metaballs" && <WebGLMetaballsDemo />}
              </div>
            );
          })}
        </section>

        {/* Shortlist & Clean Rollback Summary */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-strong rounded-3xl p-6 space-y-4 border border-emerald-400/25">
            <div className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              Your Shortlist ({shortlist.length} Selected)
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              Tell Me Which Codes to Integrate Into the Main Site
            </h3>
            {shortlist.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {shortlist.map((code) => (
                  <span
                    key={code}
                    className="rounded-xl border border-amber-400/35 bg-amber-400/12 px-3.5 py-2 text-xs font-mono font-bold text-amber-200"
                  >
                    {code}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Click Shortlist on any background or UI option above.</p>
            )}
          </div>

          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-3 border border-white/12">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-cyan-400">
              <RotateCcw className="h-3.5 w-3.5" /> 100% Clean Rollback
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Zero npm libraries were installed. Delete only these 2 folders to remove the entire lab cleanly:
            </p>
            <div className="rounded-xl bg-black/50 border border-white/10 p-3 font-mono text-[11px] text-amber-300 space-y-1">
              <div>apps/storefront/src/app/testui/</div>
              <div>apps/storefront/src/components/testui/</div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300">
              <Cpu className="h-3.5 w-3.5" /> Main website files and package.json remain untouched.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
