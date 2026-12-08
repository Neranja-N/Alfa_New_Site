"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";

export function MobileBottomNav() {
  const pathname = usePathname();
  const itemCount = useShopStore((s) => s.cart?.item_count ?? 0);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);

  const isActive = (p: string) => (p === "/" ? pathname === "/" : pathname.startsWith(p));

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#050916]/92 backdrop-blur-2xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center px-2 py-2">
        <Link
          href="/"
          className={`flex flex-col items-center gap-1 py-1 text-[10px] font-medium transition ${
            isActive("/") ? "text-amber-400" : "text-slate-400"
          }`}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/shop"
          className={`flex flex-col items-center gap-1 py-1 text-[10px] font-medium transition ${
            isActive("/shop") ? "text-amber-400" : "text-slate-400"
          }`}
        >
          <LayoutGrid className="h-5 w-5" />
          <span>Shop</span>
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-medium text-slate-400 hover:text-amber-400 transition"
        >
          <Search className="h-5 w-5" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center gap-1 py-1 text-[10px] font-medium text-slate-300"
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5 text-amber-400" />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-400 px-1 text-[9px] font-extrabold text-slate-950">
                {itemCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>

        <Link
          href="/account"
          className={`flex flex-col items-center gap-1 py-1 text-[10px] font-medium transition ${
            isActive("/account") ? "text-amber-400" : "text-slate-400"
          }`}
        >
          <User className="h-5 w-5" />
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}
