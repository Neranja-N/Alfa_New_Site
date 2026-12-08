import Link from "next/link";
import {
  ArrowRight,
  Zap,
  BatteryCharging,
  Sun,
  Cpu,
  Wind,
  Plug,
  ShieldCheck,
  FileText,
  GitCompareArrows,
  Clock,
  Wrench,
  BookOpen,
} from "lucide-react";
import { apiFetch, mediaUrl } from "@/lib/api";
import { HeroSlider } from "@/components/home/HeroSlider";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import type { BlogPost, Brand, Category, HeroSlide, Product } from "@/types";

export const revalidate = 30;

interface HomePayload {
  slides: HeroSlide[];
  categories: Category[];
  featured_products: Product[];
  best_sellers: Product[];
  latest_posts: BlogPost[];
  brands: Brand[];
  stats: {
    products_count: number;
    orders_fulfilled: number;
    categories_count: number;
    warranty_support: string;
  };
}

const catIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  BatteryCharging,
  Sun,
  Cpu,
  Wind,
  Plug,
  ShieldCheck,
};

export default async function HomePage() {
  let data: HomePayload = {
    slides: [],
    categories: [],
    featured_products: [],
    best_sellers: [],
    latest_posts: [],
    brands: [],
    stats: {
      products_count: 37,
      orders_fulfilled: 475,
      categories_count: 7,
      warranty_support: "24/7 Islandwide",
    },
  };

  try {
    data = await apiFetch<HomePayload>("/home", { revalidate: 60 });
  } catch {
    // Graceful empty fallback if API is offline during static analysis
  }

  return (
    <div className="w-full">
      {/* 1. Full-Width Enterprise Hero Slider (Clean ABB / Vertiv / KSTAR Layout) */}
      <HeroSlider slides={data.slides} />

      {/* 1b. Clean Architectural Trust Bar (Below Hero, Never Covering Media) */}
      <section className="w-full border-b border-white/[0.07] bg-[#070e1f]/90">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
            {[
              { value: `${data.stats.products_count}+`, label: "Engineered Power Systems", accent: "text-amber-400" },
              { value: `${data.stats.orders_fulfilled}+`, label: "Orders Delivered Across LK", accent: "text-emerald-400" },
              { value: "0 ms", label: "True Online Transfer Time", accent: "text-cyan-400" },
              { value: "24/7", label: "Colombo Technical Support", accent: "text-white" },
            ].map((m) => (
              <div key={m.label} className="flex items-baseline gap-3 pt-2 lg:pt-0 lg:pl-6 first:pl-0 first:pt-0">
                <span className={`font-mono text-xl sm:text-2xl font-bold ${m.accent}`}>{m.value}</span>
                <span className="text-xs uppercase tracking-wider text-slate-400">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Structured Power Category Matrix */}
      <section className="w-full py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-2">
                Engineered Product Lines
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                Explore by Power Architecture
              </h2>
            </div>
            <Link
              href="/shop"
              className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
            >
              Open Technical Filter Finder <ArrowRight className="h-4 w-4 text-amber-400" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.categories.map((cat) => {
              const Icon = catIcons[cat.icon || "Zap"] || Zap;
              return (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-4 group relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/20 to-emerald-400/10 border border-amber-400/25 text-amber-400 group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-slate-300">
                      {cat.products_count ?? 0} models
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                    Explore Lineup <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Systems Sliding Carousel */}
      <ProductCarousel
        products={data.featured_products}
        subtitle="Flagship Engineering"
        title="Featured Power Protection Systems"
        actionHref="/shop"
        actionLabel="Browse Full Catalog"
      />

      {/* 4. Futuristic Glass Engineering Pillars (Redlines-inspired dramatic full-width showcase) */}
      <section className="w-full py-16 border-y border-white/[0.07] bg-[#060b19]/80">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-400 mb-2">
              Why Alfa Energy Tech
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Precision Power. <span className="energy-gradient-text">Zero Downtime.</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Every system we supply is backed by verified technical datasheets, official Sri Lankan warranty support, and transparent retail pricing in LKR.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: FileText,
                title: "Live Technical Datasheets",
                desc: "Inspect full electrical specs inline or download official Alfa Energy PDF spec sheets directly from every product page.",
                accent: "text-amber-400 bg-amber-400/15 border-amber-400/30",
              },
              {
                icon: GitCompareArrows,
                title: "Side-by-Side Spec Matrix",
                desc: "Compare up to 4 UPS units, batteries, or inverters with automatic specification difference highlighting.",
                accent: "text-cyan-400 bg-cyan-400/15 border-cyan-400/30",
              },
              {
                icon: Wrench,
                title: "Instant Official Quotations",
                desc: "Generate branded LKR PDF quotations with company details and Commercial Bank info in seconds for corporate procurement.",
                accent: "text-emerald-400 bg-emerald-400/15 border-emerald-400/30",
              },
              {
                icon: Clock,
                title: "Islandwide Delivery & Support",
                desc: "Rapid Colombo & islandwide dispatch, free delivery over LKR 150,000, or convenient showroom pickup at Dehiwala.",
                accent: "text-amber-300 bg-amber-300/15 border-amber-300/30",
              },
            ].map((item) => (
              <div key={item.title} className="glass-panel rounded-3xl p-6 space-y-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${item.accent}`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Best Sellers Carousel */}
      <ProductCarousel
        products={data.best_sellers}
        subtitle="Most Trusted Across Sri Lanka"
        title="Best-Selling UPS & Battery Solutions"
        actionHref="/shop?sort=popular"
        actionLabel="See Most Popular"
      />

      {/* 6. Full-Width Glass Quotation & Compare CTA Banner */}
      <section className="w-full py-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] glass-strong border border-amber-400/25 p-8 sm:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-400/20 blur-[90px]" />
            <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-[90px]" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-widest text-emerald-300 mb-4">
                  <FileText className="h-3.5 w-3.5" /> Corporate &amp; Retail Procurement
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
                  Need a Formal LKR Quotation PDF for Your Office or Project?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300">
                  Select any combination of UPS units, VRLA batteries, inverters, or isolation transformers and download a stamped Alfa Energy Tech PDF quotation instantly.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/quotation"
                  className="btn-energy rounded-2xl px-6 py-4 text-sm inline-flex items-center gap-2"
                >
                  Generate Quotation PDF <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/compare"
                  className="btn-glass rounded-2xl px-6 py-4 text-sm font-semibold inline-flex items-center gap-2"
                >
                  <GitCompareArrows className="h-4 w-4 text-cyan-400" />
                  Compare Products
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Authorized Brands Strip */}
      {data.brands.length > 0 && (
        <section className="w-full py-10">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
            <div className="text-center text-xs font-mono uppercase tracking-[0.25em] text-slate-500 mb-6">
              Trusted Global &amp; Local Power Brands
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {data.brands.map((b) => (
                <Link
                  key={b.id}
                  href={`/shop?brand=${b.slug}`}
                  className="glass-panel rounded-2xl px-5 py-3 font-display text-sm font-semibold text-slate-300 hover:border-amber-400/40 hover:text-white transition"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Latest Knowledge Hub / Blog Posts */}
      {data.latest_posts.length > 0 && (
        <section className="w-full py-14">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="text-xs font-mono uppercase tracking-[0.22em] text-amber-400 mb-2">
                  Insights &amp; Technical Guides
                </div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                  Alfa Energy Knowledge Hub
                </h2>
              </div>
              <Link
                href="/blog"
                className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <BookOpen className="h-4 w-4 text-amber-400" /> Read All Articles
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.latest_posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="glass-card rounded-3xl overflow-hidden flex flex-col group"
                >
                  <div className="h-44 w-full bg-slate-900 overflow-hidden">
                    <img
                      src={mediaUrl(post.featured_image)}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400 mb-2">
                      <span>{post.category}</span>
                      <span className="text-slate-500">{post.reading_time_min} min read</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white line-clamp-2 group-hover:text-amber-300 transition">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto pt-4 text-xs font-semibold text-amber-400 flex items-center gap-1">
                      Read Article <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
