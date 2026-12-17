import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ClientShell } from "@/components/layout/ClientShell";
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Alfa Energy Tech (Pvt) Ltd",
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-color.png`,
    telephone: "+94 11 244 9944",
    email: "info@alfa.lk",
    address: {
      "@type": "PostalAddress",
      streetAddress: "No: 18, Campbell Place",
      addressLocality: "Dehiwala",
      postalCode: "10350",
      addressCountry: "LK",
    },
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
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
