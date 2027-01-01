import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import {
  AboutPageClient,
  type ClientLogoPublic,
} from "@/components/about/AboutPageClient";
import type { PartnerReviewPublic } from "@/components/about/PartnerReviewsSection";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "About Alfa Energy Tech | Powering The Future, Today — Sri Lanka",
  description:
    "Founded in 2016 as Alfa Solutions with 25+ years of collective engineering expertise, Alfa Energy Tech (Pvt) Ltd delivers mission-critical UPS, Solar, Battery, Isolation Transformer, and HVAC solutions across Sri Lanka.",
};

export default async function AboutPage() {
  const [partnerRes, logosRes] = await Promise.all([
    apiFetch<{ reviews: PartnerReviewPublic[] }>("/partner-reviews", {
      revalidate: 10,
    }).catch(() => null),
    apiFetch<{ logos: ClientLogoPublic[] }>("/client-logos", {
      revalidate: 10,
    }).catch(() => null),
  ]);

  return (
    <AboutPageClient
      partnerReviews={partnerRes?.reviews ?? null}
      clientLogos={logosRes?.logos ?? null}
    />
  );
}
