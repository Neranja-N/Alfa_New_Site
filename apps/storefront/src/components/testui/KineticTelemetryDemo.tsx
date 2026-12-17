"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Sun, BatteryCharging, Cpu, RotateCcw } from "lucide-react";

function AnimatedCounter({ target, suffix = "", decimals = 0, runKey }: { target: number; suffix?: string; decimals?: number; runKey: number }) {
  const [val, setVal] = useState(0);
  const startedRef = useRef<number>(-1);

  useEffect(() => {
    if (startedRef.current === runKey) return;
    startedRef.current = runKey;

    const duration = 1100;
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [target, runKey]);

  return (
    <span>
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}
      {suffix}
    </span>
  );
}

const TABS = [
  {
    id: "ups",
    label: "True Online UPS",
    icon: Zap,
    headline: "Zero-Transfer Double Conversion (1 kVA – 100+ kVA)",
    desc: "Continuous AC→DC→AC regeneration eliminates voltage sags, frequency drift, and blackout downtime for servers, BPO floors, and hospital labs.",
    metric: "0 ms Transfer • PF 1.0",
  },
  {
    id: "solar",
    label: "Solar & Hybrid",
    icon: Sun,
    headline: "Smart Grid-Tied & Hybrid Renewable Systems",
    desc: "High-efficiency monocrystalline arrays paired with Solis/Deye inverters delivering cloud yield monitoring and backup storage.",
    metric: "Up to 98.4% MPPT Efficiency",
  },
  {
    id: "battery",
    label: "Deep-Cycle Batteries",
    icon: BatteryCharging,
    headline: "Long-Life VRLA & LiFePO4 Energy Storage",
    desc: "High-discharge sealed batteries engineered for Sri Lanka's tropical ambient temperatures with 3–5 year reliable float life.",
    metric: "12V 7.2Ah – 200Ah+",
  },
  {
    id: "isolation",
    label: "Isolation Transformers",
    icon: Cpu,
    headline: "Galvanic Noise & Harmonic Suppression",
    desc: "Medical-grade isolation protecting sensitive SNIBE diagnostic analyzers, imaging labs, and precision CNC automation.",
    metric: "1 kVA – 1000 kVA Custom",
  },
];

export function KineticTelemetryDemo() {
  const [runKey, setRunKey] = useState(1);
  const [activeTab, setActiveTab] = useState("ups");
  const current = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="space-y-6">
      {/* Animated KPI Strip */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-amber-400">
            Kinetic Telemetry Counters
          </span>
          <button
            type="button"
            onClick={() => setRunKey((k) => k + 1)}
            className="btn-glass rounded-xl px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 text-cyan-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay Count-Up
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: "Collective Engineering", target: 25, suffix: "+ Yrs", decimals: 0, tone: "text-amber-300" },
            { label: "Uptime SLA Engineered", target: 99.99, suffix: "%", decimals: 2, tone: "text-emerald-300" },
            { label: "Enterprise Clients", target: 50, suffix: "+", decimals: 0, tone: "text-cyan-300" },
            { label: "Response SLA Target", target: 2, suffix: " Hrs", decimals: 0, tone: "text-white" },
          ].map((item, idx) => (
            <motion.div
              key={`${item.label}-${runKey}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
            >
              <div className={`font-display text-2xl sm:text-3xl font-extrabold ${item.tone}`}>
                <AnimatedCounter target={item.target} suffix={item.suffix} decimals={item.decimals} runKey={runKey} />
              </div>
              <div className="text-[11px] font-mono uppercase text-slate-400 mt-1">{item.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Shared-Element Spring Morphing Tabs */}
      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#050916]/80 p-1.5">
          {TABS.map((t) => {
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative flex-1 min-w-[140px] rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  active ? "text-slate-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="testui-kinetic-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 shadow-[0_0_24px_rgba(242,162,29,0.4)]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
                  <t.icon className="h-3.5 w-3.5" /> {t.label}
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
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <h4 className="font-display text-lg font-bold text-white">{current.headline}</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{current.desc}</p>
            </div>
            <span className="shrink-0 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 font-mono text-xs font-bold text-cyan-200">
              {current.metric}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
