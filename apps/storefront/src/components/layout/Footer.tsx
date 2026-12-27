import Link from "next/link";
import { MapPin, Phone, Smartphone, Mail, Zap } from "lucide-react";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/16gac4n2qm/?mibextid=wwXIfr",
    hoverClass: "hover:bg-[#1877F2] hover:border-t-[#6eb1ff]/70 hover:border-b-[#0d4a9b] hover:text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[17px] w-[17px]" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.49-1.46h1.6V4.96c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.41-3.9 4.01V11H7.7v3h2.65v8h3.15Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/alfa_energy_tech?igsh=bDIweHF2aGxzajA5",
    hoverClass: "hover:bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] hover:border-t-white/60 hover:border-b-[#7e1762] hover:text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[17px] w-[17px]" aria-hidden="true">
        <path d="M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.22.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.05.41 2.22.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.22a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.05.36-2.22.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.22-.41a3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.05-.41-2.22C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.22.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.05-.36 2.22-.41C8.42 2.21 8.8 2.2 12 2.2Zm0 1.8c-3.15 0-3.52.01-4.76.07-.95.04-1.47.2-1.82.34-.46.18-.79.39-1.13.73-.34.34-.55.67-.73 1.13-.14.35-.3.87-.34 1.82C3.16 9.33 3.15 9.7 3.15 12s.01 2.67.07 3.91c.04.95.2 1.47.34 1.82.18.46.39.79.73 1.13.34.34.67.55 1.13.73.35.14.87.3 1.82.34 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c.95-.04 1.47-.2 1.82-.34.46-.18.79-.39 1.13-.73.34-.34.55-.67.73-1.13.14-.35.3-.87.34-1.82.06-1.24.07-1.61.07-3.91s-.01-2.67-.07-3.91c-.04-.95-.2-1.47-.34-1.82a2.9 2.9 0 0 0-.73-1.13 2.9 2.9 0 0 0-1.13-.73c-.35-.14-.87-.3-1.82-.34C15.52 4.01 15.15 4 12 4Zm0 3.03A4.97 4.97 0 1 1 7.03 12 4.97 4.97 0 0 1 12 7.03Zm0 8.2A3.23 3.23 0 1 0 8.77 12 3.23 3.23 0 0 0 12 15.23Zm6.33-8.4a1.16 1.16 0 1 1-1.16-1.16 1.16 1.16 0 0 1 1.16 1.16Z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/alfa-energy-tech/",
    hoverClass: "hover:bg-[#0A66C2] hover:border-t-[#5bb0ff]/70 hover:border-b-[#053b73] hover:text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[16px] w-[16px]" aria-hidden="true">
        <path d="M6.94 8.5v9.96H3.63V8.5h3.31ZM5.28 3.5a1.92 1.92 0 1 1 0 3.84 1.92 1.92 0 0 1 0-3.84ZM20.37 12.76v5.7h-3.3v-5.32c0-1.34-.48-2.25-1.67-2.25-.91 0-1.45.61-1.69 1.21-.09.21-.11.51-.11.81v5.55h-3.3s.04-9.01 0-9.96h3.3v1.41l-.02.03h.02v-.03c.44-.68 1.22-1.64 2.98-1.64 2.18 0 3.79 1.42 3.79 4.49Z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@alfaenergytech?si=DuGOJ6mEBQaOfH79",
    hoverClass: "hover:bg-[#FF0000] hover:border-t-[#ff7373]/70 hover:border-b-[#8f0000] hover:text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[17px] w-[17px]" aria-hidden="true">
        <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.51 3.56 12 3.56 12 3.56s-7.51 0-9.38.51A3.01 3.01 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.01 3.01 0 0 0 2.12 2.13c1.87.51 9.38.51 9.38.51s7.51 0 9.38-.51a3.01 3.01 0 0 0 2.12-2.13C24 15.92 24 12 24 12s0-3.92-.5-5.8ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@alfa_energy_tech?is_from_webapp=1",
    hoverClass: "hover:bg-[#010101] hover:border-t-[#25F4EE]/70 hover:border-b-[#FE2C55] hover:text-white",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[16px] w-[16px]" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.13V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.7a6.34 6.34 0 0 0 10.82 4.48 6.27 6.27 0 0 0 1.86-4.48V8.76a8.28 8.28 0 0 0 4.84 1.56V6.87a4.82 4.82 0 0 1-1.07-.18Z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com/AlfaEnergyTech",
    hoverClass: "hover:bg-white hover:border-t-white hover:border-b-slate-300 hover:text-slate-950",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[14px] w-[14px]" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    ),
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#030610] pb-24 md:pb-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-14 sm:h-16 w-auto object-contain" />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              <strong className="text-white">Alfa Energy Tech (Pvt) Ltd</strong> — Powering The Future, Today!
              Sri Lanka’s trusted partner for Online Double-Conversion UPS, Deep Cycle VRLA Batteries,
              Solar Hybrid Inverters, and Galvanic Isolation Transformers.
            </p>
            <div className="pt-1">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500 mb-2.5">
                Follow Us
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Alfa Energy Tech on ${s.name}`}
                    title={s.name}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-b from-white/[0.09] to-white/[0.02] text-slate-300 border border-white/10 border-t-white/20 border-b-[3px] border-b-black/60 shadow-[0_6px_14px_-4px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_20px_-4px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.3)] active:translate-y-0 ${s.hoverClass}`}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Product Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Power Catalog</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/shop?category=ups" className="hover:text-amber-400 transition">UPS Systems</Link></li>
              <li><Link href="/shop?category=battery" className="hover:text-amber-400 transition">UPS &amp; Deep Cycle Batteries</Link></li>
              <li><Link href="/shop?category=inverters" className="hover:text-amber-400 transition">Inverters &amp; Solar</Link></li>
              <li><Link href="/shop?category=isolation-transformer" className="hover:text-amber-400 transition">Isolation Transformers</Link></li>
              <li><Link href="/shop?category=accessories" className="hover:text-amber-400 transition">Power Accessories</Link></li>
            </ul>
          </div>

          {/* Company & Engineering */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Company &amp; Tools</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/projects" className="hover:text-amber-400 transition">Projects Portfolio</Link></li>
              <li><Link href="/about" className="hover:text-amber-400 transition">About Alfa Energy Tech</Link></li>
              <li><Link href="/faqs" className="hover:text-amber-400 transition">Technical FAQs &amp; Load Estimator</Link></li>
              <li><Link href="/contact" className="hover:text-amber-400 transition">Contact &amp; Engineering Desk</Link></li>
              <li><Link href="/quotation" className="hover:text-amber-400 transition">Instant Official Quotation PDF</Link></li>
              <li><Link href="/blog" className="hover:text-amber-400 transition">Power Knowledge Hub &amp; Blog</Link></li>
            </ul>
          </div>

          {/* Contact & Bank */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Colombo Showroom</h3>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <span>No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <a href="tel:+94112449944" className="hover:text-amber-300 transition whitespace-nowrap">+94 11 244 9944</a>
                  <span className="text-slate-600">|</span>
                  <a href="tel:+94112717617" className="hover:text-amber-300 transition whitespace-nowrap">+94 11 271 7617</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Smartphone className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <a href="tel:+94707449944" className="block hover:text-amber-300 transition whitespace-nowrap">+94 70 744 9944</a>
                  <a
                    href="https://wa.me/94777688628"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:text-amber-300 transition whitespace-nowrap"
                  >
                    +94 77 768 8628 <span className="text-xs text-slate-500">(WhatsApp)</span>
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <a href="mailto:info@alfa.lk" className="hover:text-amber-300 transition">info@alfa.lk</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Payment & Copyright */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500">
          <p className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            © {new Date().getFullYear()} Alfa Energy Tech (Pvt) Ltd. All rights reserved. Prices displayed in LKR.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {["Direct Bank Transfer", "Pay in Person", "OnePay (Demo)", "Koko BNPL (Demo)"].map((m) => (
              <span key={m} className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-400">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
