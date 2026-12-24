"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { GTM_ID, isProductionAnalyticsHost, trackPageView } from "@/lib/analytics";

function GtmRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRef = useRef(true);

  useEffect(() => {
    // Skip /testui and /testbw preview sandboxes from analytics
    if (pathname.startsWith("/testui") || pathname.startsWith("/testbw")) {
      return;
    }

    const query = searchParams?.toString();
    const url = query ? `${pathname}?${query}` : pathname;

    // Initial page_view is already emitted by GTM container's DOM Ready tag
    if (isFirstRef.current) {
      isFirstRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      trackPageView(url, document.title);
    }, 60);

    return () => window.clearTimeout(timer);
  }, [pathname, searchParams]);

  return null;
}

export function GoogleTagManager() {
  useEffect(() => {
    if (!GTM_ID || !isProductionAnalyticsHost()) return;
    if (document.getElementById("alfa-gtm-script")) return;

    // Standard Google Tag Manager snippet (guarded to production hosts only)
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });

    const script = document.createElement("script");
    script.id = "alfa-gtm-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    document.head.appendChild(script);
  }, []);

  return (
    <Suspense fallback={null}>
      <GtmRouteTracker />
    </Suspense>
  );
}
