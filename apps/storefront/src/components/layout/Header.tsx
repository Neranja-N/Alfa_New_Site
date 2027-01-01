"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Search,
  ShoppingBag,
  User,
  GitCompareArrows,
  FileText,
  Zap,
  BatteryCharging,
  Sun,
  Cpu,
  Wind,
  Plug,
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
  Phone,
  MapPin,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { apiFetch, formatShortLKR, mediaUrl } from "@/lib/api";
import type { Category } from "@/types";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  BatteryCharging,
  Sun,
  Cpu,
  Wind,
  Plug,
  ShieldCheck,
};

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCat, setActiveCat] = useState<Category | null>(null);

  const cart = useShopStore((s) => s.cart);
  const compareCount = useShopStore((s) => s.compareList.length);
  const user = useShopStore((s) => s.user);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/categories", { revalidate: 120 })
      .then((res) => {
        const normalized = (res.categories || []).map((c) =>
          c.slug === "vrla-battery" ||
          c.name === "UPS & Deep Cycle Batteries" ||
          c.name === "Storage Systems"
            ? { ...c, name: "Battery Storage Systems" }
            : c
        );
        const sorted = [...normalized].sort((a, b) => {
          const diff = (b.products_count ?? 0) - (a.products_count ?? 0);
          return diff !== 0 ? diff : a.name.localeCompare(b.name);
        });
        setCategories(sorted);
        if (sorted.length) setActiveCat(sorted[0]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  const itemCount = cart?.item_count ?? 0;

  return (
    <>
      {/* Sleek Single-Line Top Utility Bar */}
      <div className="hidden lg:block w-full border-b border-white/[0.07] bg-[#040814] text-[11px] text-slate-400">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-5 whitespace-nowrap">
            <span className="inline-flex items-center gap-2 text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Powering the Future, Today!
            </span>
            <span className="text-white/15">|</span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <MapPin className="h-3 w-3 text-amber-400/80" />
              No: 18, Campbell Place, Dehiwala 10350
            </span>
          </div>
          <div className="flex items-center gap-5 whitespace-nowrap">
            <a href="tel:+94112449944" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-400 transition">
              <Phone className="h-3 w-3 text-amber-400" />
              +94 11 244 9944
            </a>
            <Link href="/quotation" className="hover:text-emerald-400 transition">
              Instant PDF Quotation
            </Link>
            <Link href="/compare" className="hover:text-amber-400 transition">
              Compare ({compareCount})
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Futuristic Glass Navbar — Strictly Single-Line, Zero Wrapping */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "glass-strong border-b border-white/15 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.85)]"
            : "bg-[#060b18]/80 backdrop-blur-2xl border-b border-white/[0.08]"
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center shrink-0 group">
            <img
              src="/brand/logo-white.png?v=3"
              alt="Alfa Energy Tech"
              className="h-11 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Center: Floating Glass Navigation Pill Rail */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-1 backdrop-blur-xl"
          >
            <Link
              href="/"
              className={`whitespace-nowrap shrink-0 px-3.5 py-2 rounded-xl text-[13px] font-medium transition ${
                pathname === "/"
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Home
            </Link>

            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((v) => !v)}
              className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-[13px] font-medium transition ${
                megaOpen || pathname.startsWith("/shop")
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Products
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
            </button>

            <Link
              href="/projects"
              className={`whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-[13px] font-medium transition ${
                pathname.startsWith("/projects")
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Projects
            </Link>
            <Link
              href="/about"
              className={`whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-[13px] font-medium transition ${
                pathname.startsWith("/about")
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              About Us
            </Link>
            <Link
              href="/faqs"
              className={`whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-[13px] font-medium transition ${
                pathname.startsWith("/faqs")
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              FAQs
            </Link>
            <Link
              href="/blog"
              className={`whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-[13px] font-medium transition ${
                pathname.startsWith("/blog")
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Blog
            </Link>
            <Link
              href="/contact"
              className={`whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-[13px] font-medium transition ${
                pathname.startsWith("/contact")
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                  : "text-slate-200 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right: Crisp Single-Line Utility & Commerce Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Search Pill */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="h-10 shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3 text-xs text-slate-300 hover:border-amber-400/50 hover:text-white transition"
              aria-label="Search catalog"
            >
              <Search className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="hidden xl:inline text-slate-400">Search products...</span>
              <kbd className="hidden xl:inline rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Compare */}
            <Link
              href="/compare"
              className="relative hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-slate-300 hover:border-amber-400/50 hover:text-amber-300 transition"
              title="Compare Products"
            >
              <GitCompareArrows className="h-4 w-4" />
              {compareCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-slate-950">
                  {compareCount}
                </span>
              )}
            </Link>

            {/* Quote Button (Strictly Single-Line) */}
            <Link
              href="/quotation"
              className="hidden md:inline-flex h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/22 transition"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span>Quote</span>
            </Link>

            {/* Account */}
            <Link
              href="/account"
              className="hidden sm:inline-flex h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 text-xs font-medium text-slate-200 hover:border-white/30 hover:text-white transition"
              title="Account"
            >
              <User className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="hidden xl:inline max-w-[82px] truncate">
                {user ? user.name.split(" ")[0] : "Account"}
              </span>
            </Link>

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="h-10 shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-xl btn-energy px-3.5 text-xs font-bold"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950/90 px-1.5 text-[11px] font-bold text-amber-400">
                {itemCount}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Full-Width Glass Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="hidden lg:block absolute left-0 right-0 top-full border-b border-white/15 bg-[#081024]/97 backdrop-blur-2xl shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)]"
            >
              <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-6 px-6 py-7">
                <div className="col-span-4 space-y-1.5 border-r border-white/10 pr-5">
                  <div className="mb-3 text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400">
                    Power Engineering Categories
                  </div>
                  {categories.map((cat) => {
                    const Icon = iconMap[cat.icon || "Zap"] || Zap;
                    const selected = activeCat?.id === cat.id;
                    return (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${cat.slug}`}
                        onMouseEnter={() => setActiveCat(cat)}
                        onClick={() => setMegaOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition ${
                          selected
                            ? "bg-gradient-to-r from-amber-500/20 to-emerald-500/10 text-white border border-amber-400/35"
                            : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-3 whitespace-nowrap">
                          <Icon className={`h-4 w-4 ${selected ? "text-amber-400" : "text-slate-400"}`} />
                          {cat.name}
                        </span>
                        <span className="text-xs font-mono text-slate-400">{cat.products_count ?? 0}</span>
                      </Link>
                    );
                  })}
                  <Link
                    href="/shop"
                    onClick={() => setMegaOpen(false)}
                    className="mt-3 flex items-center justify-between rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/20 transition"
                  >
                    <span>Open Technical Filter Finder</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="col-span-8">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {activeCat?.name || "Featured Equipment"}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-1">{activeCat?.description}</p>
                    </div>
                    {activeCat && (
                      <Link
                        href={`/shop?category=${activeCat.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="text-xs font-semibold text-amber-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        Browse all {activeCat.name} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {(activeCat?.products || []).map((prod) => (
                      <Link
                        key={prod.id}
                        href={`/product/${prod.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="glass-card rounded-2xl p-3.5 flex flex-col gap-3 group"
                      >
                        <div className="h-28 w-full rounded-xl bg-white p-2 flex items-center justify-center overflow-hidden">
                          <img
                            src={mediaUrl(prod.primary_image)}
                            alt={prod.name}
                            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="text-xs font-semibold text-white line-clamp-2 group-hover:text-amber-300 transition">
                          {prod.name}
                        </div>
                        <div className="mt-auto font-mono text-xs font-bold text-amber-400">
                          {formatShortLKR(prod.effective_price)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-white/10 bg-[#070e20]/98 backdrop-blur-2xl"
            >
              <div className="px-4 py-4 space-y-3">
                <div className="space-y-1">
                  {[
                    { href: "/", label: "Home", match: pathname === "/" },
                    { href: "/shop", label: "Products", match: pathname.startsWith("/shop") || pathname.startsWith("/product") },
                    { href: "/projects", label: "Projects", match: pathname.startsWith("/projects") },
                    { href: "/about", label: "About Us", match: pathname.startsWith("/about") },
                    { href: "/faqs", label: "FAQs", match: pathname.startsWith("/faqs") },
                    { href: "/blog", label: "Blog", match: pathname.startsWith("/blog") },
                    { href: "/contact", label: "Contact", match: pathname.startsWith("/contact") },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        item.match
                          ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                          : "text-slate-200 hover:bg-white/10 hover:text-amber-400"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                  <Link
                    href="/quotation"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 py-2.5 text-xs font-semibold text-emerald-300"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Quote</span>
                  </Link>
                  <Link
                    href="/compare"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] py-2.5 text-xs font-medium text-slate-200"
                  >
                    <GitCompareArrows className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Compare{compareCount > 0 ? ` (${compareCount})` : ""}</span>
                  </Link>
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] py-2.5 text-xs font-medium text-slate-200"
                  >
                    <User className="h-3.5 w-3.5 text-amber-400" />
                    <span>Account</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
