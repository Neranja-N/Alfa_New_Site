import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ClientShell } from "@/components/layout/ClientShell";
import { GoogleTagManager } from "@/components/analytics/GoogleTagManager";
import { SITE_URL } from "@/lib/api";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#040712",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Alfa Energy Tech Sri Lanka | Online UPS, VRLA Batteries, Solar Inverters & Power Systems",
    template: "%s | Alfa Energy Tech Sri Lanka",
  },
  description:
    "Shop industrial-grade True Online UPS, VRLA & Deep Cycle Batteries, Solar Hybrid Inverters, and Isolation Transformers in Sri Lanka. View technical datasheets, compare models, and generate instant LKR quotations.",
  keywords: [
    "UPS Sri Lanka",
    "Online UPS Colombo",
    "VRLA Battery Sri Lanka",
    "Deep Cycle Battery",
    "Isolation Transformer Sri Lanka",
    "Pure Sine Wave Inverter",
    "Alfa Energy Tech",
    "KStar UPS Sri Lanka",
  ],
  openGraph: {
    type: "website",
    locale: "en_LK",
    url: SITE_URL,
    siteName: "Alfa Energy Tech",
    title: "Alfa Energy Tech — Powering The Future, Today!",
    description:
      "True Online Double-Conversion UPS, Deep Cycle Batteries, Inverters & Isolation Transformers with official warranty and instant LKR quotations.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alfa Energy Tech Sri Lanka",
    description: "Advanced Power Protection, UPS Systems, Batteries & Solar Inverters in LKR.",
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    name: "Alfa Energy Tech (Pvt) Ltd",
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-color.png`,
    image: `${SITE_URL}/brand/logo-color.png`,
    telephone: "+94 11 244 9944",
    email: "info@alfa.lk",
    priceRange: "LKR",
    openingHours: "Mo-Sa 09:00-18:00",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "103",
      bestRating: "5",
      worstRating: "1",
    },
    sameAs: [
      "https://www.facebook.com/share/16gac4n2qm/?mibextid=wwXIfr",
      "https://www.instagram.com/alfa_energy_tech?igsh=bDIweHF2aGxzajA5",
      "https://www.linkedin.com/company/alfa-energy-tech/",
      "https://youtube.com/@alfaenergytech?si=DuGOJ6mEBQaOfH79",
      "https://www.tiktok.com/@alfa_energy_tech?is_from_webapp=1",
      "https://x.com/AlfaEnergyTech",
    ],
    areaServed: {
      "@type": "Country",
      name: "Sri Lanka",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "No: 18, Campbell Place",
      addressLocality: "Dehiwala",
      postalCode: "10350",
      addressCountry: "LK",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+94 11 244 9944",
        contactType: "sales",
        areaServed: "LK",
        availableLanguage: ["English", "Sinhala", "Tamil"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+94 77 768 8628",
        contactType: "customer support",
        areaServed: "LK",
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="antialiased selection:bg-amber-400/30 selection:text-amber-200">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <GoogleTagManager />
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
