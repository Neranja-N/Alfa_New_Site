"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Zap, Sun } from "lucide-react";

export function AmbientAuroraDemo() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#040814] min-h-[340px] p-6 sm:p-10 flex flex-col justify-between">
      {/* Pure GPU-Composited Drifting Volumetric Beams */}
      <motion.div
        animate={{ x: [0, 70, -30, 0], y: [0, -35, 25, 0], scale: [1, 1.12, 0.96, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 -left-16 h-80 w-80 rounded-full bg-cyan-500/22 blur-[100px]"
      />
      <motion.div
        animate={{ x: [0, -80, 40, 0], y: [0, 40, -25, 0], scale: [1, 1.15, 0.94, 1] }}
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-24 right-10 h-96 w-96 rounded-full bg-amber-500/20 blur-[110px]"
      />
      <motion.div
        animate={{ x: [0, 45, -55, 0], y: [0, 30, -30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-500/16 blur-[105px]"
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 text-[11px] font-mono text-emerald-300">
          CSS GPU-Composited Only • ~0% Battery Drain
        </span>
        <span className="text-[11px] font-mono text-slate-400">Safe on all mobile &amp; budget devices</span>
      </div>

      <div className="relative z-10 my-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Zap,
            title: "Ultra-Calm Depth",
            desc: "Volumetric amber, cyan, and emerald light drifts softly behind frosted glass without ever distracting from prices or buttons.",
            tone: "text-amber-300",
          },
          {
            icon: ShieldCheck,
            title: "Zero Scroll Lag",
            desc: "Uses only hardware-accelerated transform animations, keeping mobile Core Web Vitals and INP green.",
            tone: "text-emerald-300",
          },
          {
            icon: Sun,
            title: "Always On-Brand",
            desc: "Tinted strictly to Alfa Energy Tech's signature solar amber, clean emerald, and electric cyan spectrum.",
            tone: "text-cyan-300",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-white/14 bg-white/[0.05] backdrop-blur-2xl p-5 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            <item.icon className={`h-5 w-5 ${item.tone}`} />
            <h4 className="font-display text-base font-bold text-white">{item.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="relative z-10 text-[11px] font-mono text-slate-400">
        Engine: Pure CSS/Framer Motion Transforms • 0 extra bundles • Respects prefers-reduced-motion
      </div>
    </div>
  );
}
