"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { CompareDock } from "./CompareDock";
import { SearchOverlay } from "./SearchOverlay";
import { MobileBottomNav } from "./MobileBottomNav";
import { ObsidianAuroraBackground } from "./ObsidianAuroraBackground";
import { WhatsAppChatWidget } from "./WhatsAppChatWidget";

export function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const fetchCart = useShopStore((s) => s.fetchCart);
  const refreshUser = useShopStore((s) => s.refreshUser);
  const toast = useShopStore((s) => s.toast);

  const isStandalonePreview = pathname.startsWith("/testbw");

  useEffect(() => {
    fetchCart();
    refreshUser();
  }, [fetchCart, refreshUser]);

  if (isStandalonePreview) {
    return <>{children}</>;
  }

  return (
    <div className="alfa-grid-bg relative min-h-screen flex flex-col">
      <ObsidianAuroraBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </div>
      <CartDrawer />
      <SearchOverlay />
      <CompareDock />
      <MobileBottomNav />
      <WhatsAppChatWidget />

      {/* Global Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            className={`fixed top-20 right-4 sm:right-6 z-[100] flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-2xl border backdrop-blur-xl ${
              toast.type === "error"
                ? "bg-rose-950/90 border-rose-500/40 text-rose-100"
                : toast.type === "info"
                  ? "bg-amber-950/90 border-amber-500/40 text-amber-100"
                  : "bg-emerald-950/90 border-emerald-500/40 text-emerald-100"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="h-4 w-4 text-rose-400" />
            ) : toast.type === "info" ? (
              <Info className="h-4 w-4 text-amber-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
