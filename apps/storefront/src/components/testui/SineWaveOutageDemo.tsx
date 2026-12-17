"use client";

import { useEffect, useRef, useState } from "react";
import { Zap, ZapOff, AlertTriangle, ShieldCheck, BatteryCharging, Activity } from "lucide-react";

type GridMode = "normal" | "spike" | "outage";

export function SineWaveOutageDemo() {
  const [mode, setMode] = useState<GridMode>("normal");
  const [batteryPct, setBatteryPct] = useState(100);
  const inputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<GridMode>("normal");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const timer = setInterval(() => {
      setBatteryPct((prev) => {
        if (modeRef.current === "outage") return Math.max(42, +(prev - 0.4).toFixed(1));
        return Math.min(100, +(prev + 0.8).toFixed(1));
      });
    }, 350);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const inCanvas = inputCanvasRef.current;
    const outCanvas = outputCanvasRef.current;
    if (!inCanvas || !outCanvas) return;
    const inCtx = inCanvas.getContext("2d");
    const outCtx = outCanvas.getContext("2d");
    if (!inCtx || !outCtx) return;

    let animId = 0;
    let phase = 0;

    const resize = () => {
      [inCanvas, outCanvas].forEach((c) => {
        const rect = c.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = Math.floor(rect.width * dpr);
        c.height = Math.floor(rect.height * dpr);
        const context = c.getContext("2d");
        if (context) context.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    };
    resize();
    window.addEventListener("resize", resize);

    const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    };

    const tick = () => {
      animId = requestAnimationFrame(tick);
      phase += 0.085;
      const curMode = modeRef.current;

      // 1. Utility Grid Input Waveform
      const iw = inCanvas.clientWidth;
      const ih = inCanvas.clientHeight;
      drawGrid(inCtx, iw, ih);

      inCtx.save();
      inCtx.lineWidth = 2.4;
      inCtx.strokeStyle = curMode === "outage" ? "#fb7185" : curMode === "spike" ? "#fbbf24" : "#38bdf8";
      inCtx.shadowColor = inCtx.strokeStyle;
      inCtx.shadowBlur = 10;
      inCtx.beginPath();
      for (let x = 0; x <= iw; x += 2) {
        let y = ih / 2;
        if (curMode === "normal") {
          y = ih / 2 + Math.sin(x * 0.045 + phase) * (ih * 0.32);
        } else if (curMode === "spike") {
          const base = Math.sin(x * 0.045 + phase) * (ih * 0.28);
          const noise = Math.sin(x * 0.31 + phase * 3.7) * 9 + (Math.sin(x * 0.17 - phase * 2) > 0.85 ? 18 : 0);
          y = ih / 2 + base + noise;
        } else {
          // Flat blackout line with tiny residual noise
          y = ih / 2 + Math.sin(x * 0.5 + phase) * 0.8;
        }
        if (x === 0) inCtx.moveTo(x, y);
        else inCtx.lineTo(x, y);
      }
      inCtx.stroke();
      inCtx.restore();

      // 2. Alfa Online UPS Protected Pure Sine Output (ALWAYS clean 0ms!)
      const ow = outCanvas.clientWidth;
      const oh = outCanvas.clientHeight;
      drawGrid(outCtx, ow, oh);

      outCtx.save();
      outCtx.lineWidth = 2.6;
      outCtx.strokeStyle = "#34d399";
      outCtx.shadowColor = "#34d399";
      outCtx.shadowBlur = 12;
      outCtx.beginPath();
      for (let x = 0; x <= ow; x += 2) {
        const y = oh / 2 + Math.sin(x * 0.045 + phase) * (oh * 0.34);
        if (x === 0) outCtx.moveTo(x, y);
        else outCtx.lineTo(x, y);
      }
      outCtx.stroke();
      outCtx.restore();
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
      {/* Control Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">
            Live Interactive Power Demonstration
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
            True Online Double-Conversion Simulator (0 ms Transfer)
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("normal")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === "normal"
                ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            <Zap className="h-3.5 w-3.5" /> Normal Grid (230V)
          </button>
          <button
            type="button"
            onClick={() => setMode("spike")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === "spike"
                ? "border-amber-400 bg-amber-400/20 text-amber-200"
                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Inject Voltage Surge
          </button>
          <button
            type="button"
            onClick={() => setMode("outage")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === "outage"
                ? "border-rose-400 bg-rose-500/25 text-rose-200 shadow-[0_0_24px_rgba(244,63,94,0.35)]"
                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            <ZapOff className="h-3.5 w-3.5" /> Simulate Power Cut
          </button>
        </div>
      </div>

      {/* Dual Oscilloscope Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
        {/* Input Wave */}
        <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-[#050914] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono uppercase text-slate-400">CEB / LECO Utility Input</span>
            <span
              className={`font-mono font-bold ${
                mode === "outage" ? "text-rose-400" : mode === "spike" ? "text-amber-300" : "text-cyan-300"
              }`}
            >
              {mode === "outage" ? "0 V (BLACKOUT)" : mode === "spike" ? "268 V (SURGE)" : "230.2 V • 50 Hz"}
            </span>
          </div>
          <canvas ref={inputCanvasRef} className="h-28 w-full rounded-xl bg-slate-950/90 border border-white/10" />
        </div>

        {/* Center UPS Core Telemetry */}
        <div className="lg:col-span-3 rounded-2xl border border-amber-400/35 bg-gradient-to-b from-amber-500/12 to-[#091229] p-4 space-y-3 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-0.5 text-[10px] font-mono uppercase text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {mode === "outage" ? "Battery Inverter Active" : mode === "spike" ? "AVR & Isolation Active" : "Online Double-Conversion"}
          </div>
          <div className="font-display text-sm font-bold text-white">Alfa Neo Plus 10 kVA</div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="inline-flex items-center gap-1 text-slate-400">
                <BatteryCharging className="h-3.5 w-3.5 text-amber-400" /> Battery Bank
              </span>
              <span className="text-emerald-300 font-bold">{batteryPct.toFixed(0)}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${batteryPct}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
            <div className="rounded-lg bg-black/30 p-1.5">
              <span className="text-slate-400 block">Transfer</span>
              <span className="text-amber-300 font-bold">0.0 ms</span>
            </div>
            <div className="rounded-lg bg-black/30 p-1.5">
              <span className="text-slate-400 block">THD</span>
              <span className="text-emerald-300 font-bold">&lt; 1.8%</span>
            </div>
          </div>
        </div>

        {/* Protected Pure Sine Wave Output */}
        <div className="lg:col-span-4 rounded-2xl border border-emerald-400/35 bg-[#050e14] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono uppercase text-emerald-300 inline-flex items-center gap-1">
              <Activity className="h-3.5 w-3.5" /> Protected Critical Load
            </span>
            <span className="font-mono font-bold text-emerald-400">230.0 V • PURE SINE</span>
          </div>
          <canvas ref={outputCanvasRef} className="h-28 w-full rounded-xl bg-slate-950/90 border border-emerald-400/20" />
        </div>
      </div>
    </div>
  );
}
