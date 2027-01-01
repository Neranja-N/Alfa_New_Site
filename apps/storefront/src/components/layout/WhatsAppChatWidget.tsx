"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, Check, Package, ShoppingBag } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatLKR } from "@/lib/api";
import { trackGenerateLead } from "@/lib/analytics";

const WHATSAPP_NUMBER = "94777688628";
const WHATSAPP_DISPLAY = "+94 77 768 8628";

const QUICK_TOPICS = [
  { id: "product", label: "Product & Price", prompt: "Hi Alfa Energy Tech team, I would like to inquire about product availability and pricing." },
  { id: "quote", label: "Request Quote", prompt: "Hi Alfa Energy Tech team, I would like to request a formal quotation." },
  { id: "sizing", label: "UPS Sizing", prompt: "Hi Alfa Energy Tech team, I need help selecting the right UPS / battery capacity for my setup." },
  { id: "support", label: "Tech Support", prompt: "Hi Alfa Energy Tech team, I need technical support or servicing assistance." },
];

function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.16 1.6 5.97L0 24l6.29-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.88 9.88 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.87-9.91 9.87Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function WhatsAppChatWidget() {
  const pathname = usePathname();
  const cart = useShopStore((s) => s.cart);
  const user = useShopStore((s) => s.user);
  const cartOpen = useShopStore((s) => s.cartOpen);
  const searchOpen = useShopStore((s) => s.searchOpen);
  const compareCount = useShopStore((s) => s.compareList.length);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [includePage, setIncludePage] = useState(true);
  const [includeCart, setIncludeCart] = useState(false);
  const [pageTitle, setPageTitle] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const prefilledNameRef = useRef(false);

  const isProductPage = pathname.startsWith("/product/") && pathname.length > 9;
  const isProjectPage = pathname.startsWith("/projects/") && pathname.length > 10;
  const isContextPage = isProductPage || isProjectPage || pathname === "/quotation";
  const cartItems = cart?.items ?? [];

  // Populate page metadata on route change and when opening chat
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncMeta = () => {
      const rawTitle = document.title.split("|")[0]?.trim() || "Alfa Energy Tech";
      setPageTitle(rawTitle);
      setPageUrl(window.location.href);
    };
    syncMeta();
    const timer = window.setTimeout(syncMeta, 120);
    setIncludePage(isProductPage || isProjectPage);
    return () => window.clearTimeout(timer);
  }, [pathname, isProductPage, isProjectPage]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const rawTitle = document.title.split("|")[0]?.trim() || "Alfa Energy Tech";
    setPageTitle(rawTitle);
    setPageUrl(window.location.href);
  }, [open]);

  // Pre-fill signed-in user's name once (without overriding manual clearing)
  useEffect(() => {
    if (user?.name && !prefilledNameRef.current) {
      setName(user.name);
      prefilledNameRef.current = true;
    }
  }, [user?.name]);

  // Close popup on Escape or outside click
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // Build encoded WhatsApp message with optional user details & page/cart context
  const waHref = useMemo(() => {
    const lines: string[] = [];

    const bodyText =
      message.trim() ||
      (selectedTopic
        ? QUICK_TOPICS.find((t) => t.id === selectedTopic)?.prompt ?? ""
        : "Hi Alfa Energy Tech team, I would like to chat with you regarding your power solutions.");

    lines.push(bodyText);

    if (name.trim()) {
      lines.push(`\nName: ${name.trim()}`);
    }

    if (includePage && pageTitle && pageUrl) {
      lines.push(
        `\n${isProductPage ? "Product" : isProjectPage ? "Project" : "Page"}: ${pageTitle}\nLink: ${pageUrl}`
      );
    }

    if (includeCart && cartItems.length > 0) {
      lines.push("\nCart Items:");
      cartItems.slice(0, 6).forEach((item) => {
        const skuPart = item.sku ? ` [${item.sku}]` : "";
        lines.push(`• ${item.name}${skuPart} × ${item.quantity} (${formatLKR(item.line_total)})`);
      });
      if (cartItems.length > 6) {
        lines.push(`• +${cartItems.length - 6} more item(s)`);
      }
      if (cart?.total_amount) {
        lines.push(`Est. Total: ${formatLKR(cart.total_amount)}`);
      }
    }

    const encoded = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  }, [message, selectedTopic, name, includePage, includeCart, pageTitle, pageUrl, isProductPage, isProjectPage, cartItems, cart?.total_amount]);

  const handleSelectTopic = (topic: (typeof QUICK_TOPICS)[number]) => {
    setSelectedTopic(topic.id);
    setMessage(topic.prompt);
  };

  const handleSend = () => {
    trackGenerateLead("whatsapp_chat", 0, selectedTopic || (isProductPage ? "product_page" : isProjectPage ? "project_page" : "general"));
    window.open(waHref, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  // Hide on internal /testui page or while full-screen cart/search overlays are open
  if (pathname.startsWith("/testui") || cartOpen || searchOpen) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`fixed right-4 md:right-6 z-40 flex flex-col items-end gap-3 transition-[bottom] duration-300 ${
        compareCount > 0 ? "bottom-[148px] md:bottom-24 lg:bottom-6" : "bottom-[82px] md:bottom-6"
      }`}
    >
      {/* Glassmorphic WhatsApp Quick-Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="WhatsApp Chat with Alfa Energy Tech"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="w-[calc(100vw-2rem)] sm:w-[356px] max-h-[calc(100vh-140px)] flex flex-col rounded-3xl overflow-hidden border border-emerald-400/25 bg-[#081121]/95 backdrop-blur-2xl shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85),0_0_40px_-14px_rgba(37,211,102,0.28)]"
          >
            {/* Header */}
            <div className="relative px-4 py-3.5 bg-gradient-to-r from-[#0d3b26] via-[#0d2e24] to-[#0b1930] border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-[#041b0f] shadow-lg shadow-emerald-500/30">
                  <WhatsAppIcon className="h-5 w-5" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0d2e24] bg-emerald-300"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-white truncate">
                    Alfa Energy Tech
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-300/90">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="truncate font-mono">{WHATSAPP_DISPLAY}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  trackGenerateLead("whatsapp_chat", 0, selectedTopic || (isProductPage ? "product_page" : isProjectPage ? "project_page" : "general"));
                  setOpen(false);
                }}
                aria-label="Close WhatsApp chat"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {/* Greeting bubble */}
              <div className="relative rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs text-slate-200 leading-relaxed">
                <p>
                  Hello! Chat directly with the <strong className="text-white">Alfa Energy Tech</strong>{" "}
                  team on WhatsApp. Pick a quick topic or send your message right away.
                </p>
              </div>

              {/* Quick Topic Chips */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Quick topics
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map((topic) => {
                    const active = selectedTopic === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectTopic(topic)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-medium border transition ${
                          active
                            ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-emerald-400/35 hover:text-white"
                        }`}
                      >
                        {topic.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Context Toggles */}
              {(isContextPage || cartItems.length > 0) && (
                <div className="space-y-1.5">
                  {isContextPage && pageTitle && (
                    <button
                      type="button"
                      onClick={() => setIncludePage((v) => !v)}
                      className={`w-full flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[11px] transition ${
                        includePage
                          ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                          : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          includePage
                            ? "border-emerald-400 bg-emerald-400 text-slate-950"
                            : "border-white/25"
                        }`}
                      >
                        {includePage && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <Package className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      <span className="truncate">
                        Attach {isProductPage ? "product" : isProjectPage ? "project" : "page"}:{" "}
                        <strong className="font-semibold text-white">{pageTitle}</strong>
                      </span>
                    </button>
                  )}

                  {cartItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIncludeCart((v) => !v)}
                      className={`w-full flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[11px] transition ${
                        includeCart
                          ? "border-amber-400/40 bg-amber-400/10 text-amber-100"
                          : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          includeCart
                            ? "border-amber-400 bg-amber-400 text-slate-950"
                            : "border-white/25"
                        }`}
                      >
                        {includeCart && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span className="truncate">
                        Attach my cart ({cartItems.length}{" "}
                        {cartItems.length === 1 ? "item" : "items"})
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Optional Name & Message */}
              <div className="space-y-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (optional)"
                  maxLength={80}
                  className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none focus:ring-1 focus:ring-emerald-400/30 transition"
                />
                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (selectedTopic) setSelectedTopic(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={3}
                  maxLength={600}
                  placeholder="Write your message or leave blank to start chatting..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none focus:ring-1 focus:ring-emerald-400/30 transition"
                />
              </div>

              {/* Primary Send Button */}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackGenerateLead("whatsapp_chat", 0, selectedTopic || (isProductPage ? "product_page" : isProjectPage ? "project_page" : "general"));
                  setOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#25D366] via-[#20c45e] to-[#1aa851] px-4 py-3 text-xs font-extrabold text-[#031b0e] shadow-[0_10px_28px_-6px_rgba(37,211,102,0.58)] hover:brightness-110 active:scale-[0.98] transition"
              >
                <Send className="h-3.5 w-3.5" />
                Start WhatsApp Chat
              </a>

              <p className="text-center text-[10px] text-slate-400">
                Opens WhatsApp directly to{" "}
                <span className="font-mono text-slate-300">{WHATSAPP_DISPLAY}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Trigger Button */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={open ? "Close WhatsApp chat" : "Chat with Alfa Energy Tech on WhatsApp"}
        aria-expanded={open}
        className="group relative flex h-[52px] w-[52px] md:h-14 md:w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#2ee372] via-[#25D366] to-[#169b49] text-[#031c0f] shadow-[0_12px_32px_-4px_rgba(37,211,102,0.55),0_0_0_1px_rgba(255,255,255,0.28)_inset] hover:shadow-[0_16px_40px_-4px_rgba(37,211,102,0.75),0_0_0_1px_rgba(255,255,255,0.4)_inset] transition-shadow"
      >
        {/* Subtle pulsing ring when closed */}
        {!open && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/45 animate-ping [animation-duration:2.6s]"
          />
        )}

        {/* Desktop hover label */}
        {!open && (
          <span className="pointer-events-none hidden md:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-400/30 bg-[#081326]/92 backdrop-blur-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-xl absolute right-[68px] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
            <span className="h-2 w-2 rounded-full bg-[#25D366]" />
            Chat on WhatsApp
          </span>
        )}

        {/* Icon */}
        <span className="relative z-10 flex items-center justify-center">
          {open ? (
            <X className="h-5 w-5 md:h-6 md:w-6" />
          ) : (
            <WhatsAppIcon className="h-6 w-6 md:h-7 md:w-7" />
          )}
        </span>

        {/* Online indicator dot */}
        {!open && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 z-10 h-3.5 w-3.5 rounded-full border-2 border-[#060b18] bg-emerald-300"
          />
        )}
      </motion.button>
    </div>
  );
}
