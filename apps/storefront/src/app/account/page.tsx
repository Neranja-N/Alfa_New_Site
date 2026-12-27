"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Package,
  FileText,
  ShieldCheck,
  LogOut,
  FileDown,
  Lock,
  QrCode,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { API_BASE, apiFetch, formatLKR } from "@/lib/api";
import type { AuthUser } from "@/types";

interface OrderRow {
  id: number;
  order_number: string;
  invoice_number?: string;
  status: string;
  payment_status: string;
  payment_method_title?: string;
  total_amount: number;
  ordered_at: string;
  items: Array<{ id: number; product_name: string; quantity: number; line_total: number }>;
}

interface QuoteRow {
  id: number;
  quote_number: string;
  status: string;
  total_amount: number;
  valid_until: string;
  created_at: string;
}

export default function AccountPage() {
  const { user, token, setAuth, logout, showToast } = useShopStore();
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [tab, setTab] = useState<"orders" | "quotations" | "profile" | "security">("orders");

  // Auth form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [needs2fa, setNeeds2fa] = useState(false);
  const [busy, setBusy] = useState(false);

  // Account data
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);

  // 2FA setup
  const [twoFaSetup, setTwoFaSetup] = useState<{ secret: string; qr_svg: string; recovery_codes: string[] } | null>(null);
  const [twoFaCode, setTwoFaCode] = useState("");

  useEffect(() => {
    if (!token) return;
    apiFetch<{ data: OrderRow[] }>("/account/orders", { token, revalidate: false })
      .then((r) => setOrders(r.data || []))
      .catch(() => {});
    apiFetch<{ data: QuoteRow[] }>("/account/quotations", { token, revalidate: false })
      .then((r) => setQuotes(r.data || []))
      .catch(() => {});
  }, [token]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (authMode === "login") {
        const res = await apiFetch<{ token?: string; user?: AuthUser; requires_2fa?: boolean }>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password, otp_code: otpCode || undefined }),
        });
        if (res.requires_2fa) {
          setNeeds2fa(true);
          showToast("Enter your 6-digit authenticator code", "info");
          return;
        }
        if (res.token && res.user) {
          setAuth(res.token, res.user);
          showToast(`Welcome back, ${res.user.name}!`);
        }
      } else {
        const res = await apiFetch<{ token: string; user: AuthUser }>("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            phone: phone || undefined,
            password,
            password_confirmation: passwordConfirm,
          }),
        });
        setAuth(res.token, res.user);
        showToast("Account created successfully!");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Authentication failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const downloadInvoice = async (orderId: number, label: string) => {
    if (!token) return;
    const res = await fetch(`${API_BASE}/api/v1/account/orders/${orderId}/invoice`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      showToast("Could not download invoice", "error");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${label}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const start2FA = async () => {
    if (!token) return;
    const data = await apiFetch<{ secret: string; qr_svg: string; recovery_codes: string[] }>("/auth/2fa/setup", {
      method: "POST",
      token,
    });
    setTwoFaSetup(data);
  };

  const confirm2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await apiFetch<{ user: AuthUser }>("/auth/2fa/confirm", {
        method: "POST",
        token,
        body: JSON.stringify({ code: twoFaCode }),
      });
      setAuth(token, res.user);
      setTwoFaSetup(null);
      setTwoFaCode("");
      showToast("Two-Factor Authentication enabled!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Invalid code", "error");
    }
  };

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="glass-strong rounded-3xl p-7 sm:p-8 space-y-6">
          <div className="text-center">
            <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-14 w-auto mx-auto mb-4 object-contain" />
            <h1 className="font-display text-2xl font-bold text-white">
              {authMode === "login" ? "Sign In to Alfa Energy" : "Create Customer Account"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Access your order history, downloadable PDF invoices, quotations, and 2FA security.
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-white/5 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                authMode === "login" ? "bg-amber-400 text-slate-950" : "text-slate-300"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("register")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                authMode === "register" ? "bg-amber-400 text-slate-950" : "text-slate-300"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3.5">
            {authMode === "register" && (
              <>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (+94 77 ...)" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
              </>
            )}
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
            {authMode === "register" && (
              <>
                <input required type="password" value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} placeholder="Confirm Password" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                <p className="text-[11px] text-slate-400">
                  Use at least 10 characters including uppercase, lowercase, a number, and a symbol.
                </p>
              </>
            )}
            {needs2fa && (
              <input required value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="6-digit Authenticator Code" className="w-full rounded-xl border border-amber-400/50 bg-amber-950/25 px-3.5 py-2.5 text-center font-mono text-base tracking-widest text-white focus:outline-none" />
            )}

            <button type="submit" disabled={busy} className="w-full btn-energy rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {authMode === "login" ? "Sign In Securely" : "Create Account"}
            </button>
          </form>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] text-slate-400">
            <strong className="text-slate-200">Demo Customer:</strong> customer@alfa.lk / AlfaUser@2026!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-xs text-slate-400">{user.email} {user.phone ? `• ${user.phone}` : ""}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold text-rose-300 inline-flex items-center gap-2"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="lg:col-span-3 glass-panel rounded-3xl p-4 space-y-1.5">
          {[
            { id: "orders", label: `My Orders (${orders.length})`, icon: Package },
            { id: "quotations", label: `Quotations (${quotes.length})`, icon: FileText },
            { id: "security", label: "Security & 2FA", icon: ShieldCheck },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                tab === item.id ? "bg-amber-400/15 text-amber-300 border border-amber-400/30" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </aside>

        <div className="lg:col-span-9 glass-panel rounded-3xl p-6">
          {tab === "orders" && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-white">Order History &amp; Invoices</h2>
              {orders.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No orders yet. <Link href="/shop" className="text-amber-400 underline">Start shopping</Link>
                </div>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-mono text-sm font-bold text-white">{o.order_number}</span>
                        <span className="ml-2 text-xs text-slate-400">
                          {new Date(o.ordered_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] uppercase font-mono text-amber-300">
                          {o.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => downloadInvoice(o.id, o.invoice_number || o.order_number)}
                          className="btn-glass rounded-xl px-3 py-1.5 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5"
                        >
                          <FileDown className="h-3.5 w-3.5" /> Invoice PDF
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-slate-400 border-t border-white/[0.06] pt-2">
                      <span>{o.items.map((i) => `${i.quantity}× ${i.product_name}`).join(", ")}</span>
                      <strong className="font-mono text-amber-400 shrink-0 ml-4">{formatLKR(o.total_amount)}</strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "quotations" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">My Quotations</h2>
                <Link href="/quotation" className="btn-energy rounded-xl px-4 py-2 text-xs">New Quote PDF</Link>
              </div>
              {quotes.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">No saved quotations yet.</p>
              ) : (
                quotes.map((q) => (
                  <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div>
                      <div className="font-mono text-sm font-bold text-white">{q.quote_number}</div>
                      <div className="text-xs text-slate-400">Valid until {q.valid_until} • {q.status}</div>
                    </div>
                    <div className="font-mono text-sm font-bold text-amber-400">{formatLKR(q.total_amount)}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "security" && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-bold text-white">Account Security &amp; 2FA</h2>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white text-sm flex items-center gap-2">
                      <QrCode className="h-4 w-4 text-emerald-400" />
                      Authenticator App (TOTP 2FA)
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Protect your account using Google Authenticator, Authy, or 1Password.
                    </p>
                  </div>
                  {user.two_factor_enabled ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Enabled
                    </span>
                  ) : (
                    <button type="button" onClick={start2FA} className="btn-energy rounded-xl px-4 py-2 text-xs">
                      Enable 2FA
                    </button>
                  )}
                </div>

                {twoFaSetup && (
                  <form onSubmit={confirm2FA} className="space-y-4 border-t border-white/10 pt-4">
                    <div className="flex flex-col sm:flex-row gap-5 items-center">
                      <div
                        className="rounded-2xl bg-white p-3 shrink-0"
                        dangerouslySetInnerHTML={{ __html: twoFaSetup.qr_svg }}
                      />
                      <div className="space-y-2 text-xs text-slate-300">
                        <p>1. Scan this QR code in your authenticator app.</p>
                        <p>Secret Key: <code className="font-mono text-amber-300">{twoFaSetup.secret}</code></p>
                        <p className="text-slate-400">Backup Recovery Codes: {twoFaSetup.recovery_codes.join(" · ")}</p>
                        <div className="flex gap-2 pt-2">
                          <input
                            required
                            maxLength={6}
                            value={twoFaCode}
                            onChange={(e) => setTwoFaCode(e.target.value)}
                            placeholder="6-digit code"
                            className="w-36 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-mono text-sm text-white"
                          />
                          <button type="submit" className="btn-energy rounded-xl px-4 py-2 text-xs">
                            Verify &amp; Activate
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
