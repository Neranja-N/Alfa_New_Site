"use client";

import Link from "next/link";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import type { Category } from "@/types";

interface BentoFeature {
  slug: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  span: string;
  glow: string;
}

const PRIMARY_BENTO: BentoFeature[] = [
  {
    slug: "ups",
    tag: "01 / CRITICAL PROTECTION",
    title: "True Online & SLine UPS",
    subtitle:
      "650VA to 10kVA double-conversion & line-interactive power architectures with 0ms transfer and pure sine wave output.",
    image: "/hero/alfa-sline-lineup.webp",
    span: "lg:col-span-7 lg:row-span-2",
    glow: "from-cyan-500/20 via-blue-600/10 to-transparent",
  },
  {
    slug: "battery",
    tag: "02 / ENERGY STORAGE",
    title: "VRLA & Deep Cycle Batteries",
    subtitle:
      "Sealed AGM backup batteries from 5Ah to 100Ah engineered for telecom, UPS & continuous cycling.",
    image: "/hero/alfa-vrla-batteries.webp",
    span: "lg:col-span-5",
    glow: "from-emerald-500/20 via-teal-600/10 to-transparent",
  },
  {
    slug: "inverters",
    tag: "03 / CLEAN CONVERSION",
    title: "Solar Hybrid & Pure Sine Inverters",
    subtitle:
      "Smart Huawei solar inverters, pure sine wave off-grid systems & isolation transformers.",
    image: "/hero/alfa-solar-unit.webp",
    span: "lg:col-span-5",
    glow: "from-amber-500/20 via-orange-600/10 to-transparent",
  },
];

export function PowerBentoSection({ categories }: { categories: Category[] }) {
  const countMap = new Map(categories.map((c) => [c.slug, c.products_count ?? 0]));
  const extraCats = categories.filter(
    (c) => !["ups", "battery", "inverters"].includes(c.slug)
  );

  return (
    <section className="w-full py-16 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2.5">
              <span className="h-[2px] w-8 bg-amber-400" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-400">
                Power Portfolio
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Engineered Systems by Architecture
            </h2>
          </div>

          <Link
            href="/shop"
            className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
            Open Technical Filter Finder
          </Link>
        </div>

        {/* Clean Asymmetrical Architectural Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {PRIMARY_BENTO.map((card, i) => {
            const count = countMap.get(card.slug) ?? 0;
            const isHeroTile = i === 0;
            return (
              <div key={card.slug} className={card.span}>
                <Link
                  href={`/shop?category=${card.slug}`}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/12 bg-[#0a142b] p-6 sm:p-8 h-full transition-all duration-500 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] ${
                    isHeroTile ? "min-h-[420px] lg:min-h-[540px]" : "min-h-[255px]"
                  }`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${card.glow} opacity-85 transition-opacity duration-500 group-hover:opacity-100`}
                  />
                  {/* Soft backlight behind hardware */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-70"
                    style={{
                      background:
                        "radial-gradient(ellipse 55% 50% at 50% 48%, rgba(255,255,255,0.16) 0%, transparent 70%)",
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-200">
                      {card.tag}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 font-mono text-[11px] text-white">
                      {count} Models
                      <ArrowUpRight className="h-3.5 w-3.5 text-amber-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <div
                    className={`relative z-10 my-5 flex items-center justify-center ${
                      isHeroTile ? "flex-1 py-2" : "h-36 sm:h-40"
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className={`w-auto object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-105 ${
                        isHeroTile
                          ? "max-h-[290px] sm:max-h-[340px]"
                          : "max-h-[155px]"
                      }`}
                    />
                  </div>

                  <div className="relative z-10 max-w-lg">
                    <h3
                      className={`font-display font-bold text-white group-hover:text-amber-300 transition ${
                        isHeroTile ? "text-2xl sm:text-3xl" : "text-xl"
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2">
                      {card.subtitle}
                    </p>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Clean Secondary Category Strip */}
        {extraCats.length > 0 && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {extraCats.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group glass-card rounded-2xl px-5 py-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-white group-hover:text-amber-300 truncate transition">
                    {cat.name}
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 mt-0.5">
                    {cat.products_count ?? 0} model{(cat.products_count ?? 0) === 1 ? "" : "s"}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-amber-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
