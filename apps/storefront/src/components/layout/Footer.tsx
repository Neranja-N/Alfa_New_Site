import Link from "next/link";
import { MapPin, Phone, Mail, Landmark, Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#030610] pb-24 md:pb-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <img src="/brand/logo-white.png" alt="Alfa Energy Tech" className="h-11 w-auto" />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              <strong className="text-white">Alfa Energy Tech (Pvt) Ltd</strong> — Powering The Future, Today!
              Sri Lanka’s trusted partner for Online Double-Conversion UPS, Deep Cycle VRLA Batteries,
              Solar Hybrid Inverters, and Galvanic Isolation Transformers.
            </p>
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
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <span>No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div>+94 11 244 9944 | +94 11 271 7617</div>
                  <div className="text-xs text-slate-500">
                    Mobile: +94 70 744 9944 |{" "}
                    <a
                      href="https://wa.me/94777688628"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 transition"
                    >
                      WhatsApp: +94 77 768 8628
                    </a>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <a href="mailto:info@alfa.lk" className="hover:text-amber-300 transition">info@alfa.lk</a>
              </div>
              <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-white mb-1">
                  <Landmark className="h-3.5 w-3.5 text-emerald-400" />
                  Direct Bank Transfer
                </div>
                <div className="text-slate-400">
                  Commercial Bank PLC — Dehiwala (058)<br />
                  A/C: <span className="font-mono text-amber-300">1000870686</span>
                </div>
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
