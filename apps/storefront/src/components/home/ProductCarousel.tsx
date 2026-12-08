"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types";

export function ProductCarousel({
  products,
  title,
  subtitle,
  actionHref,
  actionLabel = "View All",
}: {
  products: Product[];
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: "start", loop: products.length > 4, dragFree: true },
    [Autoplay({ delay: 5000, stopOnInteraction: true })]
  );

  if (!products.length) return null;

  return (
    <section className="w-full py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            {subtitle && (
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-amber-400 mb-2">
                {subtitle}
              </div>
            )}
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {actionHref && (
              <a
                href={actionHref}
                className="btn-glass rounded-xl px-4 py-2 text-xs font-semibold mr-1"
              >
                {actionLabel}
              </a>
            )}
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Scroll left"
              className="flex h-10 w-10 items-center justify-center rounded-xl glass-panel text-white hover:border-amber-400/50 hover:text-amber-400 transition"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Scroll right"
              className="flex h-10 w-10 items-center justify-center rounded-xl glass-panel text-white hover:border-amber-400/50 hover:text-amber-400 transition"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="pl-4 flex-[0_0_84%] sm:flex-[0_0_48%] lg:flex-[0_0_25%] min-w-0"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
