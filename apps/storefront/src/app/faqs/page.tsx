import type { Metadata } from "next";
import { FaqsPageClient } from "@/components/faqs/FaqsPageClient";
import { FAQ_ITEMS } from "@/data/faqs";

export const metadata: Metadata = {
  title: "Technical FAQs & UPS Sizing Guide | Alfa Energy Tech Sri Lanka",
  description:
    "Answers to frequently asked questions about Online UPS systems, capacity sizing, generator compatibility, battery replacement cycles, solar inverters, and warranty support in Sri Lanka.",
};

export default function FaqsPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqsPageClient />
    </>
  );
}
