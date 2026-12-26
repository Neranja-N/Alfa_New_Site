"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Smartphone,
  Headphones,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { trackGenerateLead } from "@/lib/analytics";

const SERVICE_OPTIONS = [
  "UPS Systems",
  "Solar Energy",
  "Batteries & Backup",
  "Isolation Transformers",
  "Air Conditioning & HVAC",
  "AMC & Maintenance",
  "General Inquiry",
];

interface SubmitResult {
  message: string;
  reference_code: string;
  emailed_to: string;
  mail_sent: boolean;
}

export function ContactPageClient() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service") || "UPS Systems";
  const initialSubject = searchParams.get("subject") || "";

  const [serviceType, setServiceType] = useState(
    SERVICE_OPTIONS.includes(initialService) ? initialService : "UPS Systems"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("info@alfa.lk");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<SubmitResult>("/contact", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          service_type: serviceType,
          subject,
          message,
          website,
        }),
      });
      setResult(res);
      trackGenerateLead("contact_form", 0, serviceType);
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Futuristic Orbs */}
      <div className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-amber-500/15 blur-[140px]" />
      <div className="pointer-events-none absolute top-80 -left-24 h-96 w-96 rounded-full bg-emerald-500/12 blur-[140px]" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-10 pb-20 space-y-12">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-[2rem] p-7 sm:p-11 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-emerald-300 whitespace-nowrap">
              <Headphones className="h-3.5 w-3.5 shrink-0" />
              Direct Engineering Command Desk
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              Get in Touch with{" "}
              <span className="energy-gradient-text">Alfa Energy Tech</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Need an industrial UPS load audit, hospital isolation transformer quote, solar PV design, or rapid AMC
              support? Every inquiry routes directly to{" "}
              <span className="font-mono text-amber-300">info@alfa.lk</span> and our Colombo engineering desk.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <a
              href="https://wa.me/94777688628?text=Hi%20Alfa%20Energy%20Tech%20team%2C%20I%20would%20like%20to%20inquire%20about%20your%20power%20solutions."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-energy rounded-xl px-5 py-3 text-xs sm:text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <MessageSquare className="h-4 w-4 shrink-0" /> WhatsApp +94 77 768 8628
            </a>
            <Link
              href="/quotation"
              className="btn-glass rounded-xl px-5 py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 text-emerald-300 w-full sm:w-auto"
            >
              <FileText className="h-4 w-4 shrink-0" /> Instant PDF Quote
            </Link>
          </div>
        </motion.section>

        {/* 4 Futuristic Contact Channel Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Address */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-card rounded-3xl p-6 space-y-3"
          >
            <div className="h-11 w-11 rounded-2xl border border-amber-400/30 bg-amber-400/15 text-amber-300 flex items-center justify-center">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400">Colombo Showroom &amp; HQ</div>
            <p className="text-sm font-semibold text-white leading-relaxed">
              No: 18, Campbell Place, Dehiwala, Sri Lanka.
            </p>
            <div className="text-xs font-mono text-slate-400">Postal Code: 10350</div>
          </motion.div>

          {/* Landlines */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card rounded-3xl p-6 space-y-3"
          >
            <div className="h-11 w-11 rounded-2xl border border-emerald-400/30 bg-emerald-400/15 text-emerald-300 flex items-center justify-center">
              <Phone className="h-5 w-5" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">Telephone Hotlines</div>
            <div className="space-y-1.5 text-sm font-mono font-semibold text-white">
              <a href="tel:+94112449944" className="block hover:text-amber-300 transition">
                +94 11 244 9944
              </a>
              <a href="tel:+94112717617" className="block hover:text-amber-300 transition">
                +94 11 271 7617
              </a>
            </div>
            <div className="text-xs text-slate-400">Mon – Sat • 9:00 AM – 6:00 PM</div>
          </motion.div>

          {/* Mobiles */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card rounded-3xl p-6 space-y-3"
          >
            <div className="h-11 w-11 rounded-2xl border border-emerald-400/30 bg-emerald-400/15 text-emerald-300 flex items-center justify-center">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">Mobile &amp; WhatsApp</div>
            <div className="space-y-1.5 text-sm font-mono font-semibold text-white">
              <a href="tel:+94707449944" className="block hover:text-emerald-300 transition">
                +94 70 744 9944
              </a>
              <a
                href="https://wa.me/94777688628"
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-emerald-300 transition"
              >
                +94 77 768 8628 <span className="text-[10px] font-sans font-normal text-emerald-400">(WhatsApp)</span>
              </a>
            </div>
            <div className="text-xs text-slate-400">Rapid technical &amp; field dispatch</div>
          </motion.div>

          {/* Direct Email */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-3xl p-6 space-y-3"
          >
            <div className="h-11 w-11 rounded-2xl border border-amber-400/30 bg-amber-400/15 text-amber-300 flex items-center justify-center">
              <Mail className="h-5 w-5" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400">Official Email</div>
            <a href="mailto:info@alfa.lk" className="block text-base font-mono font-bold text-white hover:text-amber-300 transition">
              info@alfa.lk
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:border-amber-400/40 hover:text-amber-300 transition cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" /> Copied info@alfa.lk
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy Email Address
                </>
              )}
            </button>
          </motion.div>
        </section>

        {/* Main Grid: Functional Contact Form + Interactive Map & Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Functional Contact Form */}
          <div className="lg:col-span-7 glass-strong rounded-[2rem] p-6 sm:p-9 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-400">
                  Direct Dispatch → info@alfa.lk
                </div>
                <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                  Send an Engineering or Sales Inquiry
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-mono text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Encrypted
              </span>
            </div>

            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-emerald-500/15 via-[#0a162e] to-amber-500/10 p-7 space-y-5 text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/20 text-emerald-300">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                      Inquiry Dispatched Successfully
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">Thank You for Contacting Alfa Energy Tech</h3>
                    <p className="text-sm text-slate-300 max-w-md mx-auto">{result.message}</p>
                  </div>
                  <div className="inline-flex flex-col sm:flex-row items-center gap-3 rounded-2xl border border-white/15 bg-black/30 px-5 py-3 text-xs">
                    <span className="text-slate-400">Reference ID:</span>
                    <span className="font-mono font-bold text-amber-300 text-sm">{result.reference_code}</span>
                    <span className="hidden sm:inline text-white/20">|</span>
                    <span className="text-emerald-300 font-mono">Routed to {result.emailed_to}</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setResult(null)}
                      className="btn-glass rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      Send Another Inquiry
                    </button>
                    <Link href="/projects" className="btn-energy rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-1.5">
                      Explore Our Projects <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {/* Service Selector Pills */}
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-slate-300">Select Solution / Department</label>
                    <div className="flex flex-wrap gap-2">
                      {SERVICE_OPTIONS.map((srv) => {
                        const active = serviceType === srv;
                        return (
                          <button
                            key={srv}
                            type="button"
                            onClick={() => setServiceType(srv)}
                            className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                              active
                                ? "border-amber-400/60 bg-amber-400/20 text-amber-200 shadow-[0_0_20px_rgba(242,162,29,0.2)]"
                                : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
                            }`}
                          >
                            {srv}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                      {error}
                    </div>
                  )}

                  {/* Honeypot anti-bot field */}
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Full Name *</label>
                      <input
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Email Address *</label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.lk"
                        className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Phone / WhatsApp</label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 7X XXX XXXX"
                        className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Company / Organization</label>
                      <input
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Optional company name"
                        className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Subject *</label>
                    <input
                      required
                      minLength={3}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., 10 kVA Online UPS & Battery Bank Inquiry"
                      className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Project / Requirement Details *</label>
                    <textarea
                      required
                      minLength={10}
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your power load (kVA/kW), location, desired backup runtime, or service request..."
                      className="w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none transition"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      Typical engineering response: under 2 business hours
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-energy rounded-xl px-7 py-3.5 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? "Dispatching to info@alfa.lk..." : "Send Message to info@alfa.lk"}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Interactive Map + Corporate Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel rounded-[2rem] overflow-hidden border border-white/12">
              <div className="p-5 flex items-center justify-between border-b border-white/10">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">Live Location</div>
                  <div className="font-display text-base font-bold text-white">Dehiwala Showroom &amp; Service Center</div>
                </div>
                <a
                  href="https://maps.google.com/?q=18+Campbell+Place+Dehiwala+Sri+Lanka"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass rounded-xl px-3 py-1.5 text-[11px] font-semibold text-amber-300 inline-flex items-center gap-1"
                >
                  Directions <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <div className="h-72 w-full bg-slate-950 relative">
                <iframe
                  title="Alfa Energy Tech Dehiwala Location"
                  src="https://maps.google.com/maps?q=18%20Campbell%20Place,%20Dehiwala,%20Sri%20Lanka&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  className="h-full w-full border-0 grayscale-[20%] contrast-[1.05]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="glass-panel rounded-[2rem] p-6 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-400">
                <Building2 className="h-4 w-4" /> Corporate &amp; Procurement Desk
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Need an official company-letterhead quotation for tender submission, board approval, or LPO processing?
                Generate an instant downloadable PDF quotation directly from our catalog or reach out to{" "}
                <strong className="text-white font-mono">info@alfa.lk</strong>.
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  href="/quotation"
                  className="btn-glass rounded-xl py-2.5 px-3 text-xs font-semibold text-center text-emerald-300"
                >
                  Instant PDF Quote
                </Link>
                <Link
                  href="/faqs"
                  className="btn-glass rounded-xl py-2.5 px-3 text-xs font-semibold text-center text-amber-300"
                >
                  UPS Sizing &amp; FAQs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
