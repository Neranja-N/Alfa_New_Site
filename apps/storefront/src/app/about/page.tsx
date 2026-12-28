import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { AboutPageClient } from "@/components/about/AboutPageClient";
import type { GoogleReviewsPayload } from "@/components/about/GoogleReviewsCarousel";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Alfa Energy Tech | Powering The Future, Today — Sri Lanka",
  description:
    "Founded in 2016 as Alfa Solutions with 25+ years of collective engineering expertise, Alfa Energy Tech (Pvt) Ltd delivers mission-critical UPS, Solar, Battery, Isolation Transformer, and HVAC solutions across Sri Lanka.",
};

export default async function AboutPage() {
  const googleReviews = await apiFetch<GoogleReviewsPayload>("/google-reviews", {
    revalidate: 60,
  }).catch(() => null);

  return <AboutPageClient googleReviews={googleReviews} />;
}
