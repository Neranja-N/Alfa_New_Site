import Link from "next/link";
import {
  ArrowRight,
  FileText,
  GitCompareArrows,
  BookOpen,
} from "lucide-react";
import { apiFetch, mediaUrl } from "@/lib/api";
import { HeroSlider } from "@/components/home/HeroSlider";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import {
  HomeCategorySpotlightGrid,
  HomeEngineeringTelemetry,
} from "@/components/home/HomeInteractiveSections";
import {
  GoogleReviewsCarousel,
  type GoogleReviewsPayload,
} from "@/components/about/GoogleReviewsCarousel";
import type { BlogPost, Brand, Category, HeroSlide, Product } from "@/types";

export const revalidate = 30;

interface HomePayload {
  slides: HeroSlide[];
  categories: Category[];
  featured_products: Product[];
  best_sellers: Product[];
  latest_posts: BlogPost[];
  brands: Brand[];
}

export default async function HomePage() {
  let data: HomePayload = {
    slides: [],
    categories: [],
    featured_products: [],
    best_sellers: [],
    latest_posts: [],
    brands: [],
  };

  const [homeRes, googleReviews] = await Promise.all([
    apiFetch<HomePayload>("/home", { revalidate: 30 }).catch(() => null),
    apiFetch<GoogleReviewsPayload>("/google-reviews", { revalidate: 60 }).catch(
      () => null
    ),
  ]);

  if (homeRes) {
    data = homeRes;
  }

  return (
    <div className="w-full">
      {/* 1. Full-Width Multi-Layer Parallax Hero Slider */}
      <HeroSlider slides={data.slides} />

      {/* 2. Comprehensive Energy Solutions (6 SEO Informative Hubs) */}
      <section id="energy-solutions" className="w-full py-16 scroll-mt-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-2">
                Power • Storage • Protection • Climate • Support
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                Comprehensive Energy Solutions
              </h2>
            </div>
            <Link
              href="/shop"
              className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
            >
              Browse All Products <ArrowRight className="h-4 w-4 text-amber-400" />
            </Link>
          </div>

          <HomeCategorySpotlightGrid categories={data.categories} />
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

      {/* 4. Engineering Telemetry, Spring Solutions Tabs & Value Pillars */}
      <HomeEngineeringTelemetry />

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
          <div className="relative overflow-hidden rounded-[2rem] glass-strong border border-amber-400/25 p-6 sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-400/20 blur-[90px]" />
            <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-[90px]" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 sm:px-3.5 py-1 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] sm:tracking-widest text-emerald-300 mb-4 whitespace-nowrap">
                  <FileText className="h-3.5 w-3.5 shrink-0" /> Corporate &amp; Retail Procurement
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
                  Need a Formal LKR Quotation PDF for Your Office or Project?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Select any combination of UPS units, VRLA batteries, inverters, or isolation transformers and download an official Alfa Energy Tech PDF quotation instantly.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
                <Link
                  href="/quotation"
                  className="btn-energy rounded-2xl px-6 py-3.5 sm:py-4 text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  Generate Quotation PDF <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  href="/compare"
                  className="btn-glass rounded-2xl px-6 py-3.5 sm:py-4 text-sm font-semibold inline-flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  <GitCompareArrows className="h-4 w-4 text-emerald-400 shrink-0" />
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

      {/* 7B. Verified Google Business Reviews Carousel */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10">
        <GoogleReviewsCarousel payload={googleReviews} />
      </div>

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
