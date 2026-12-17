"use client";

import { useEffect, useRef } from "react";

export type BgEffectId = "none" | "constellation" | "circuit" | "silk" | "contour" | "aurora";

interface Props {
  effect: BgEffectId;
  /** When true, renders fixed full-viewport behind the entire page; when false, fills parent card */
  fullPage?: boolean;
}

export function LiveBackgroundEffect({ effect, fullPage = false }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (effect === "none" || effect === "aurora") return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let visible = true;
    let width = 1;
    let height = 1;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    const resize = () => {
      const rect = fullPage
        ? { width: window.innerWidth, height: window.innerHeight }
        : wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const targetEl: EventTarget = fullPage ? window : wrap;
    const onMove = (e: Event) => {
      const me = e as MouseEvent;
      if (fullPage) {
        mouse.tx = me.clientX;
        mouse.ty = me.clientY;
      } else {
        const rect = wrap.getBoundingClientRect();
        mouse.tx = me.clientX - rect.left;
        mouse.ty = me.clientY - rect.top;
      }
      if (!mouse.active) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    targetEl.addEventListener("mousemove", onMove, { passive: true });
    if (!fullPage) wrap.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    let observer: IntersectionObserver | null = null;
    if (!fullPage) {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      observer.observe(wrap);
    }

    // ---- BG 01: Constellation / Energy Mesh State ----
    const nodeCount = fullPage ? 68 : 38;
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 1.4 + Math.random() * 1.8,
      hue: Math.random() > 0.65 ? "#f2a21d" : Math.random() > 0.3 ? "#38bdf8" : "#34d399",
    }));

    // ---- BG 02: Circuit Pulse Grid State ----
    const grid = fullPage ? 56 : 42;
    const pulses: Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number; maxLife: number }> = [];
    const spawnPulse = (ox?: number, oy?: number) => {
      const sx = ox !== undefined ? Math.round(ox / grid) * grid : Math.floor(Math.random() * Math.max(1, Math.floor(width / grid))) * grid;
      const sy = oy !== undefined ? Math.round(oy / grid) * grid : Math.floor(Math.random() * Math.max(1, Math.floor(height / grid))) * grid;
      const horiz = Math.random() > 0.5;
      const dir = Math.random() > 0.5 ? 1 : -1;
      const speed = 2.4;
      const colors = ["#38bdf8", "#f2a21d", "#34d399"];
      pulses.push({
        x: sx,
        y: sy,
        vx: horiz ? dir * speed : 0,
        vy: horiz ? 0 : dir * speed,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: 90 + Math.random() * 80,
      });
    };
    if (effect === "circuit") {
      for (let i = 0; i < (fullPage ? 12 : 7); i++) spawnPulse();
    }

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      animId = requestAnimationFrame(drawFrame);
      if (!visible) return;

      const t = (now - startTime) * 0.001;
      if (mouse.active) {
        mouse.x += (mouse.tx - mouse.x) * 0.1;
        mouse.y += (mouse.ty - mouse.y) * 0.1;
      }

      ctx.clearRect(0, 0, width, height);

      if (effect === "constellation") {
        // Soft pointer halo
        if (mouse.active) {
          const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 240);
          g.addColorStop(0, "rgba(56, 189, 248, 0.14)");
          g.addColorStop(0.5, "rgba(242, 162, 29, 0.06)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
        }

        const linkDist = fullPage ? 155 : 125;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Subtle magnetic pull toward cursor
          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 220 && dist > 1) {
              n.x += (dx / dist) * 0.35;
              n.y += (dy / dist) * 0.35;
            }
          }

          // Connect nearby nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const d = Math.hypot(n.x - m.x, n.y - m.y);
            if (d < linkDist) {
              const a = (1 - d / linkDist) * 0.24;
              ctx.strokeStyle = `rgba(56, 189, 248, ${a})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          // Connect node to cursor with luminous amber energy line
          if (mouse.active) {
            const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
            if (md < 185) {
              const a = (1 - md / 185) * 0.55;
              ctx.strokeStyle = `rgba(242, 162, 29, ${a})`;
              ctx.lineWidth = 1.25;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = n.hue;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (effect === "circuit") {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.065)";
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

        if (mouse.active) {
          const rad = 210;
          const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, rad);
          g.addColorStop(0, "rgba(56, 189, 248, 0.18)");
          g.addColorStop(0.55, "rgba(242, 162, 29, 0.08)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(mouse.x - rad, mouse.y - rad, rad * 2, rad * 2);

          const sx = Math.max(0, Math.floor((mouse.x - rad) / grid) * grid);
          const ex = Math.min(width, Math.ceil((mouse.x + rad) / grid) * grid);
          const sy = Math.max(0, Math.floor((mouse.y - rad) / grid) * grid);
          const ey = Math.min(height, Math.ceil((mouse.y + rad) / grid) * grid);
          for (let gx = sx; gx <= ex; gx += grid) {
            for (let gy = sy; gy <= ey; gy += grid) {
              const d = Math.hypot(gx - mouse.x, gy - mouse.y);
              if (d < rad) {
                const s = 1 - d / rad;
                ctx.fillStyle = s > 0.55 ? `rgba(251,191,36,${s * 0.9})` : `rgba(56,189,248,${s * 0.8})`;
                ctx.beginPath();
                ctx.arc(gx, gy, 1.4 + s * 2.2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          if (Math.random() < 0.08 && pulses.length < 22) spawnPulse(mouse.x, mouse.y);
        }

        if (Math.random() < 0.05 && pulses.length < 18) spawnPulse();

        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life++;
          if (Math.abs(p.x % grid) < 3 && Math.abs(p.y % grid) < 3 && Math.random() < 0.09) {
            const sp = Math.hypot(p.vx, p.vy);
            if (p.vx !== 0) {
              p.vx = 0;
              p.vy = (Math.random() > 0.5 ? 1 : -1) * sp;
            } else {
              p.vy = 0;
              p.vx = (Math.random() > 0.5 ? 1 : -1) * sp;
            }
          }
          const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.85;
          const tail = 34;
          const grad = ctx.createLinearGradient(p.x, p.y, p.x - Math.sign(p.vx) * tail, p.y - Math.sign(p.vy) * tail);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - Math.sign(p.vx) * tail, p.y - Math.sign(p.vy) * tail);
          ctx.stroke();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (p.life >= p.maxLife || p.x < -40 || p.x > width + 40 || p.y < -40 || p.y > height + 40) {
            pulses.splice(i, 1);
          }
        }
      } else if (effect === "silk") {
        // Luxury Plasma Silk Ribbons (Harmonic Waves bending gently toward cursor)
        const ribbons = [
          { yRatio: 0.30, amp: 46, freq: 0.0042, speed: 0.65, color: "rgba(56, 189, 248, 0.24)", fill: "rgba(56, 189, 248, 0.045)" },
          { yRatio: 0.48, amp: 56, freq: 0.0034, speed: -0.52, color: "rgba(242, 162, 29, 0.24)", fill: "rgba(242, 162, 29, 0.04)" },
          { yRatio: 0.66, amp: 44, freq: 0.0048, speed: 0.45, color: "rgba(52, 211, 153, 0.22)", fill: "rgba(52, 211, 153, 0.04)" },
          { yRatio: 0.54, amp: 34, freq: 0.0058, speed: 0.85, color: "rgba(129, 140, 248, 0.18)", fill: "rgba(129, 140, 248, 0.025)" },
        ];

        const mx = mouse.active ? mouse.x : width * 0.5;
        const my = mouse.active ? mouse.y : height * 0.5;

        ribbons.forEach((rb, idx) => {
          const baseY = height * rb.yRatio;
          ctx.beginPath();
          const step = 10;
          for (let x = 0; x <= width + step; x += step) {
            const wave =
              Math.sin(x * rb.freq + t * rb.speed + idx * 1.4) * rb.amp +
              Math.cos(x * rb.freq * 0.55 - t * rb.speed * 0.7) * (rb.amp * 0.45);
            let bend = 0;
            if (mouse.active) {
              const dx = x - mx;
              const inf = Math.exp(-(dx * dx) / 48000);
              bend = (my - (baseY + wave)) * inf * 0.28;
            }
            const y = baseY + wave + bend;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = rb.color;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();
          ctx.fillStyle = rb.fill;
          ctx.fill();
        });
      } else if (effect === "contour") {
        // Futuristic Electromagnetic Field Contour Lines warping around cursor
        const spacing = fullPage ? 34 : 26;
        const rows = Math.ceil(height / spacing) + 2;
        const cols = Math.ceil(width / 22) + 2;

        for (let r = 0; r < rows; r++) {
          const baseY = r * spacing;
          ctx.beginPath();
          let maxHeat = 0;
          for (let c = 0; c <= cols; c++) {
            const x = c * 22;
            const organic =
              Math.sin(x * 0.0055 + t * 0.55 + r * 0.35) * 14 +
              Math.cos(x * 0.003 - t * 0.35 - r * 0.25) * 10;
            let push = 0;
            if (mouse.active) {
              const dx = x - mouse.x;
              const dy = baseY - mouse.y;
              const d = Math.hypot(dx, dy);
              if (d < 210) {
                const f = Math.cos((d / 210) * (Math.PI / 2));
                push = (dy >= 0 ? 1 : -1) * f * f * 38;
                maxHeat = Math.max(maxHeat, f);
              }
            }
            const y = baseY + organic + push;
            if (c === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            maxHeat > 0.35
              ? `rgba(242, 162, 29, ${0.14 + maxHeat * 0.38})`
              : `rgba(56, 189, 248, ${0.11 + (r % 3 === 0 ? 0.06 : 0)})`;
          ctx.lineWidth = maxHeat > 0.35 ? 1.5 : 1;
          ctx.stroke();
        }
      }
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
      observer?.disconnect();
      targetEl.removeEventListener("mousemove", onMove);
      if (!fullPage) wrap.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, [effect, fullPage]);

  if (effect === "none") return null;

  const positionClass = fullPage
    ? "pointer-events-none fixed inset-0 z-0 overflow-hidden"
    : "pointer-events-none absolute inset-0 overflow-hidden";

  if (effect === "aurora") {
    return (
      <div className={positionClass} aria-hidden="true">
        <div
          className="absolute -top-32 left-[12%] h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[120px] animate-pulse"
          style={{ animationDuration: "9s" }}
        />
        <div
          className="absolute top-[28%] right-[8%] h-[460px] w-[460px] rounded-full bg-amber-500/18 blur-[130px] animate-pulse"
          style={{ animationDuration: "12s" }}
        />
        <div
          className="absolute bottom-[-80px] left-[36%] h-[400px] w-[400px] rounded-full bg-emerald-500/16 blur-[125px] animate-pulse"
          style={{ animationDuration: "11s" }}
        />
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={positionClass} aria-hidden="true">
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
