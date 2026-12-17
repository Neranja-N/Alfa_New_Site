"use client";

import { useState } from "react";
import { Zap, ShieldCheck, Sun, ArrowUpRight, Sliders } from "lucide-react";

interface CardSpec {
  badge: string;
  title: string;
  subtitle: string;
  price: string;
  accent: string;
  glow: string;
  icon: typeof Zap;
  specs: string[];
}

const SAMPLE_CARDS: CardSpec[] = [
  {
    badge: "True Online UPS",
    title: "Alfa Energy Neo Plus 10 kVA / 10 kW",
    subtitle: "Unity Power Factor • 0 ms Transfer Time",
    price: "LKR 385,000",
    accent: "text-amber-300 border-amber-400/35 bg-amber-400/10",
    glow: "rgba(242, 162, 29, 0.38)",
    icon: Zap,
    specs: ["PF 1.0 Output", "LCD Telemetry", "2 Yr Warranty"],
  },
  {
    badge: "Hospital Case Study",
    title: "Lanka Hospitals — 10 kVA UPS + Isolation",
    subtitle: "SNIBE Clinical Diagnostic Laboratory",
    price: "99.99% Uptime",
    accent: "text-cyan-300 border-cyan-400/35 bg-cyan-400/10",
    glow: "rgba(56, 189, 248, 0.38)",
    icon: ShieldCheck,
    specs: ["10 kVA Galvanic", "Noise Isolated", "Colombo 05"],
  },
  {
    badge: "Solar Hybrid",
    title: "6 kW Smart Single-Phase Solar Array",
    subtitle: "Solis MPPT Inverter • Cloud Yield Telemetry",
    price: "780 kWh / mo",
    accent: "text-emerald-300 border-emerald-400/35 bg-emerald-400/10",
    glow: "rgba(52, 211, 153, 0.36)",
    icon: Sun,
    specs: ["IP65 Rated", "Net-Metering", "Smart App"],
  },
];

function SpotlightGlassCard({ card, enableTilt }: { card: CardSpec; enableTilt: boolean }) {
  const [coords, setCoords] = useState({ x: 50, y: 50, rx: 0, ry: 0, hovered: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    const ry = enableTilt ? ((x / rect.width) - 0.5) * 9 : 0;
    const rx = enableTilt ? -((y / rect.height) - 0.5) * 9 : 0;
    setCoords({ x: px, y: py, rx, ry, hovered: true });
  };

  const handleLeave = () => {
    setCoords((c) => ({ ...c, rx: 0, ry: 0, hovered: false }));
  };

  const Icon = card.icon;

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: `perspective(900px) rotateX(${coords.rx}deg) rotateY(${coords.ry}deg) translateY(${coords.hovered ? -4 : 0}px)`,
        transition: coords.hovered
          ? "transform 120ms ease-out, box-shadow 250ms ease"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease",
      }}
      className="relative rounded-3xl p-[1.5px] overflow-hidden cursor-pointer select-none"
    >
      {/* Dynamic Specular Rim Border */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.hovered ? 1 : 0.25,
          background: coords.hovered
            ? `radial-gradient(280px circle at ${coords.x}% ${coords.y}%, ${card.glow}, rgba(255,255,255,0.10) 60%, transparent 100%)`
            : "linear-gradient(145deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))",
        }}
      />

      {/* Frosted Inner Glass Surface */}
      <div className="relative h-full rounded-[22.5px] bg-[#0a1328]/92 backdrop-blur-2xl p-6 flex flex-col gap-4 overflow-hidden">
        {/* Internal Surface Sheen Tracking Cursor */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: coords.hovered ? 1 : 0,
            background: `radial-gradient(320px circle at ${coords.x}% ${coords.y}%, ${card.glow.replace("0.38", "0.14").replace("0.36", "0.14")}, transparent 65%)`,
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-mono uppercase tracking-wider ${card.accent}`}>
            <Icon className="h-3 w-3" /> {card.badge}
          </span>
          <ArrowUpRight
            className={`h-4 w-4 transition-transform duration-300 ${
              coords.hovered ? "text-amber-300 translate-x-0.5 -translate-y-0.5" : "text-slate-500"
            }`}
          />
        </div>

        <div className="relative z-10 space-y-1.5">
          <h4 className="font-display text-lg font-bold text-white leading-snug">{card.title}</h4>
          <p className="text-xs text-slate-400">{card.subtitle}</p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-1.5">
          {card.specs.map((s) => (
            <span
              key={s}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-mono text-slate-300"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="relative z-10 mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
          <span className="font-mono text-sm font-bold text-amber-300">{card.price}</span>
          <span className="text-[11px] font-semibold text-cyan-300">Hover across edges</span>
        </div>
      </div>
    </div>
  );
}

export function SpecularGlassDemo() {
  const [enableTilt, setEnableTilt] = useState(true);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-300">
          Move your mouse slowly across the cards and edges below to feel the VisionOS / Linear specular glass light reflection.
        </p>
        <button
          type="button"
          onClick={() => setEnableTilt((v) => !v)}
          className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Sliders className="h-3.5 w-3.5 text-amber-400" />
          3D Depth Tilt: <span className={enableTilt ? "text-emerald-300" : "text-slate-400"}>{enableTilt ? "ON" : "OFF"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SAMPLE_CARDS.map((card) => (
          <SpotlightGlassCard key={card.title} card={card} enableTilt={enableTilt} />
        ))}
      </div>
    </div>
  );
}
