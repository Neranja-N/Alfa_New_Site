"use client";

import { usePathname } from "next/navigation";

/**
 * Calibrated low-glare Obsidian Volumetric Aurora Glow backdrop.
 * Pure GPU-composited CSS transforms — designed for zero eye strain
 * and crisp contrast behind frosted glass content.
 */
export function ObsidianAuroraBackground() {
  const pathname = usePathname();

  // Keep /testui independent so its own live switcher can toggle backgrounds cleanly
  if (pathname === "/testui") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Top-left deep electric cyan volumetric veil */}
      <div className="alfa-aurora-orb-a absolute -top-40 left-[6%] h-[480px] w-[480px] rounded-full bg-cyan-500/[0.085] blur-[145px]" />
      {/* Mid-right warm solar amber volumetric veil */}
      <div className="alfa-aurora-orb-b absolute top-[26%] -right-24 h-[520px] w-[520px] rounded-full bg-amber-500/[0.07] blur-[155px]" />
      {/* Lower-center calm emerald energy veil */}
      <div className="alfa-aurora-orb-c absolute -bottom-36 left-[34%] h-[460px] w-[460px] rounded-full bg-emerald-500/[0.06] blur-[150px]" />
    </div>
  );
}
