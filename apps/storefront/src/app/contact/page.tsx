import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactPageClient } from "@/components/contact/ContactPageClient";

export const metadata: Metadata = {
  title: "Contact Alfa Energy Tech | Dehiwala Showroom & Engineering Desk",
  description:
    "Reach Alfa Energy Tech (Pvt) Ltd at info@alfa.lk, +94 11 244 9944, or No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka for UPS, Solar, Battery, and HVAC inquiries.",
};

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-20 text-center text-sm text-slate-400">
          Loading Contact Hub...
        </div>
      }
    >
      <ContactPageClient />
    </Suspense>
  );
}
