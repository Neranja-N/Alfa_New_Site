"use client";

import { useState } from "react";

type GlowTone = "amber" | "cyan" | "emerald";

const GLOW_MAP: Record<GlowTone, { rim: string; sheen: string }> = {
  amber: {
    rim: "rgba(242, 162, 29, 0.42)",
    sheen: "rgba(242, 162, 29, 0.11)",
  },
  cyan: {
    rim: "rgba(56, 189, 248, 0.42)",
    sheen: "rgba(56, 189, 248, 0.11)",
  },
  emerald: {
    rim: "rgba(52, 211, 153, 0.40)",
    sheen: "rgba(52, 211, 153, 0.10)",
  },
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  glow?: GlowTone;
  /** Enables subtle VisionOS 3D micro-tilt on desktop pointer hover */
  tilt?: boolean;
  /** Max tilt angle in degrees (kept tasteful at 4-6deg) */
  maxTilt?: number;
  roundedClass?: string;
  innerRoundedClass?: string;
}

export function SpotlightCard({
  children,
  className = "",
  innerClassName = "",
  glow = "amber",
  tilt = false,
  maxTilt = 5.5,
  roundedClass = "rounded-3xl",
  innerRoundedClass = "rounded-[22.5px]",
}: SpotlightCardProps) {
  const [state, setState] = useState({ x: 50, y: 50, rx: 0, ry: 0, hovered: false });
  const palette = GLOW_MAP[glow];

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / Math.max(rect.width, 1)) * 100;
    const py = (y / Math.max(rect.height, 1)) * 100;
    const ry = tilt ? (x / Math.max(rect.width, 1) - 0.5) * (maxTilt * 2) : 0;
    const rx = tilt ? -(y / Math.max(rect.height, 1) - 0.5) * (maxTilt * 2) : 0;
    setState({ x: px, y: py, rx, ry, hovered: true });
  };

  const handleLeave = () => {
    setState((s) => ({ ...s, rx: 0, ry: 0, hovered: false }));
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: tilt
          ? `perspective(950px) rotateX(${state.rx}deg) rotateY(${state.ry}deg) translateY(${state.hovered ? -3 : 0}px)`
          : `translateY(${state.hovered ? -2 : 0}px)`,
        transition: state.hovered
          ? "transform 130ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`relative p-[1.25px] overflow-hidden ${roundedClass} ${className}`}
    >
      {/* Dynamic Specular Rim Border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: state.hovered ? 1 : 0.35,
          background: state.hovered
            ? `radial-gradient(300px circle at ${state.x}% ${state.y}%, ${palette.rim}, rgba(255,255,255,0.12) 58%, transparent 100%)`
            : "linear-gradient(150deg, rgba(255,255,255,0.15), rgba(255,255,255,0.04))",
        }}
      />

      {/* Frosted Glass Surface */}
      <div
        className={`relative h-full bg-gradient-to-br from-[#121e3c]/82 via-[#0b142c]/86 to-[#070e20]/90 backdrop-blur-2xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_18px_42px_-20px_rgba(0,0,0,0.78)] ${innerRoundedClass} ${innerClassName}`}
      >
        {/* Subtle Internal Specular Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: state.hovered ? 1 : 0,
            background: `radial-gradient(340px circle at ${state.x}% ${state.y}%, ${palette.sheen}, transparent 68%)`,
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
}
