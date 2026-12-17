"use client";

import { useEffect, useRef, useState } from "react";
import { Zap, Activity, ArrowUpRight } from "lucide-react";

interface Pulse {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

export function SmartPowerGridDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [intensity, setIntensity] = useState<"subtle" | "vivid">("vivid");
  const [fps, setFps] = useState(60);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999, active: false };
    const pulses: Pulse[] = [];
    const grid = 46;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnPulse = (originX?: number, originY?: number) => {
      const cols = Math.max(1, Math.floor(width / grid));
      const rows = Math.max(1, Math.floor(height / grid));
      const sx = originX !== undefined ? Math.round(originX / grid) * grid : Math.floor(Math.random() * cols) * grid;
      const sy = originY !== undefined ? Math.round(originY / grid) * grid : Math.floor(Math.random() * rows) * grid;
      const horiz = Math.random() > 0.5;
      const dir = Math.random() > 0.5 ? 1 : -1;
      const speed = intensity === "vivid" ? 2.8 : 1.9;
      const colors = ["#38bdf8", "#f2a21d", "#34d399"];
      pulses.push({
        x: sx,
        y: sy,
        vx: horiz ? dir * speed : 0,
        vy: horiz ? 0 : dir * speed,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: 85 + Math.random() * 75,
      });
    };

    for (let i = 0; i < 8; i++) spawnPulse();

    const onMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
      if (Math.random() < 0.16 && pulses.length < 24) {
        spawnPulse(mouse.x, mouse.y);
      }
    };
    const onLeave = () => {
      mouse.active = false;
    };

    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let frames = 0;
    let lastFpsTick = performance.now();

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (!visible) return;

      frames++;
      if (now - lastFpsTick >= 600) {
        setFps(Math.round((frames * 1000) / (now - lastFpsTick)));
        frames = 0;
        lastFpsTick = now;
      }

      ctx.clearRect(0, 0, width, height);

      const baseLineAlpha = intensity === "vivid" ? 0.085 : 0.045;
      const radius = intensity === "vivid" ? 210 : 145;

      // Architectural grid lines
      ctx.strokeStyle = `rgba(148, 163, 184, ${baseLineAlpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += grid) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += grid) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Mouse radial energy field & glowing grid intersections
      if (mouse.active) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, radius);
        grad.addColorStop(0, intensity === "vivid" ? "rgba(56, 189, 248, 0.22)" : "rgba(56, 189, 248, 0.11)");
        grad.addColorStop(0.55, intensity === "vivid" ? "rgba(242, 162, 29, 0.10)" : "rgba(242, 162, 29, 0.05)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(mouse.x - radius, mouse.y - radius, radius * 2, radius * 2);

        const startX = Math.max(0, Math.floor((mouse.x - radius) / grid) * grid);
        const endX = Math.min(width, Math.ceil((mouse.x + radius) / grid) * grid);
        const startY = Math.max(0, Math.floor((mouse.y - radius) / grid) * grid);
        const endY = Math.min(height, Math.ceil((mouse.y + radius) / grid) * grid);

        for (let gx = startX; gx <= endX; gx += grid) {
          for (let gy = startY; gy <= endY; gy += grid) {
            const dist = Math.hypot(gx - mouse.x, gy - mouse.y);
            if (dist < radius) {
              const strength = 1 - dist / radius;
              ctx.fillStyle =
                strength > 0.55
                  ? `rgba(251, 191, 36, ${strength * 0.95})`
                  : `rgba(56, 189, 248, ${strength * 0.85})`;
              ctx.beginPath();
              ctx.arc(gx, gy, 1.5 + strength * 2.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Animated current packets traveling along bus lines
      if (Math.random() < (intensity === "vivid" ? 0.08 : 0.04) && pulses.length < 22) {
        spawnPulse();
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        // Occasional 90-degree circuit turn at grid intersection
        if (Math.abs(p.x % grid) < 3 && Math.abs(p.y % grid) < 3 && Math.random() < 0.08) {
          const speed = Math.hypot(p.vx, p.vy);
          if (p.vx !== 0) {
            p.vx = 0;
            p.vy = (Math.random() > 0.5 ? 1 : -1) * speed;
          } else {
            p.vy = 0;
            p.vx = (Math.random() > 0.5 ? 1 : -1) * speed;
          }
        }

        const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * (intensity === "vivid" ? 0.9 : 0.55);
        const tailLen = 28;
        const grad = ctx.createLinearGradient(
          p.x,
          p.y,
          p.x - Math.sign(p.vx) * tailLen,
          p.y - Math.sign(p.vy) * tailLen
        );
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, "rgba(0,0,0,0)");

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - Math.sign(p.vx) * tailLen, p.y - Math.sign(p.vy) * tailLen);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.life >= p.maxLife || p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30) {
          pulses.splice(i, 1);
        }
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#050a16] min-h-[370px] flex flex-col justify-between p-6 sm:p-10"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Top Controls Overlay */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-[#060b18]/80 backdrop-blur-xl px-3.5 py-1 text-[11px] font-mono text-cyan-300">
          <Activity className="h-3.5 w-3.5" /> Move cursor across this grid • {fps} FPS
        </span>

        <div className="inline-flex rounded-xl border border-white/12 bg-[#060b18]/80 p-1 backdrop-blur-xl text-xs">
          {(["subtle", "vivid"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setIntensity(mode)}
              className={`rounded-lg px-3 py-1 font-medium capitalize transition cursor-pointer ${
                intensity === mode ? "bg-amber-400 text-slate-950 font-bold" : "text-slate-300 hover:text-white"
              }`}
            >
              {mode === "subtle" ? "Subtle (Site-Wide)" : "Vivid (Hero Mode)"}
            </button>
          ))}
        </div>
      </div>

      {/* Realistic Sample Hero Foreground */}
      <div className="relative z-10 my-6 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-300">
          <Zap className="h-3.5 w-3.5" /> Smart Power Grid Architecture
        </div>
        <h3 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
          Uninterrupted Clean Power, <span className="energy-gradient-text">Engineered for Zero Downtime</span>
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          Notice how the electrical bus traces and glowing grid intersections respond to your pointer while keeping
          every word, button, and glass panel effortlessly readable at 60 FPS.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <span className="btn-energy rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-1.5">
            Explore UPS Systems <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
          <span className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold">
            Request Load Assessment
          </span>
        </div>
      </div>

      <div className="relative z-10 text-[11px] font-mono text-slate-400">
        Engine: Native HTML5 2D Canvas • 0 KB extra libraries • Auto-pauses when scrolled off-screen
      </div>
    </div>
  );
}
