"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Landmark,
  Store,
  CreditCard,
  CalendarClock,
  Truck,
  CheckCircle2,
  Upload,
  ShieldCheck,
  ArrowRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { apiFetch, formatLKR, mediaUrl } from "@/lib/api";
import { trackBeginCheckout, trackPurchase } from "@/lib/analytics";

interface BankAccount {
  bank_name: string;
  account_name: string;
  account_number: string;
  branch: string;
  branch_code: string;
}

interface PlacedOrder {
  id: number;
  order_number: string;
  invoice_number: string;
  total_amount: number;
  payment_method: string;
  payment_method_title: string;
  payment_status: string;
  status: string;
}

export default function CheckoutPage() {
  const { cart, user, token, cartSession, fetchCart, showToast } = useShopStore();

  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [paymentMethod, setPaymentMethod] = useState<"bank_transfer" | "pay_in_person" | "onepay_demo" | "koko_demo">("bank_transfer");
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [pickupAddress, setPickupAddress] = useState("18 Campbell Place, Dehiwala, Sri Lanka");

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [company, setCompany] = useState(user?.company || "");
  const [address1, setAddress1] = useState(user?.billing_address?.address_1 || "");
  const [city, setCity] = useState(user?.billing_address?.city || "Colombo");
  const [postcode, setPostcode] = useState(user?.billing_address?.postcode || "");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipRef, setSlipRef] = useState("");
  const [slipUploading, setSlipUploading] = useState(false);
  const [slipDone, setSlipDone] = useState(false);

  useEffect(() => {
    fetchCart(deliveryMethod);
  }, [deliveryMethod, fetchCart]);

  useEffect(() => {
    apiFetch<{ bank_accounts: BankAccount[]; shipping: { pickup_address?: string } }>("/checkout/config", { revalidate: false })
      .then((res) => {
        setBankAccounts(res.bank_accounts || []);
        if (res.shipping?.pickup_address) setPickupAddress(res.shipping.pickup_address);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      if (!name) setName(user.name);
      if (!email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
      if (!company && user.company) setCompany(user.company);
    }
  }, [user, name, email, phone, company]);

  const items = cart?.items ?? [];
  const checkoutTrackedRef = useRef(false);

  useEffect(() => {
    if (cart && cart.items.length > 0 && !checkoutTrackedRef.current) {
      checkoutTrackedRef.current = true;
      trackBeginCheckout(cart);
    }
  }, [cart]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: PlacedOrder; bank_accounts: BankAccount[] }>("/checkout", {
        method: "POST",
        token,
        cartSession,
        body: JSON.stringify({
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          company: company || undefined,
          delivery_method: deliveryMethod,
          payment_method: paymentMethod,
          billing_address: { address_1: address1, city, postcode, country: "LK" },
          shipping_address: { address_1: address1, city, postcode, country: "LK" },
          customer_note: note || undefined,
          coupon_code: cart?.coupon?.code || undefined,
          items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        }),
      });
      setPlacedOrder(res.order);
      trackPurchase(
        res.order.order_number,
        res.order.total_amount,
        items.map((i) => ({
          id: i.product_id,
          sku: i.sku,
          name: i.name,
          price: i.effective_price,
          quantity: i.quantity,
        })),
        cart?.coupon?.code
      );
      if (res.bank_accounts?.length) setBankAccounts(res.bank_accounts);
      await fetchCart();
      showToast(`Order ${res.order.order_number} confirmed!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Checkout failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSlipUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipFile || !placedOrder) return;
    setSlipUploading(true);
    try {
      const fd = new FormData();
      fd.append("slip", slipFile);
      if (slipRef) fd.append("reference", slipRef);
      await apiFetch(`/orders/${placedOrder.order_number}/upload-slip`, {
        method: "POST",
        token,
        body: fd,
      });
      setSlipDone(true);
      showToast("Bank transfer slip uploaded for verification!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setSlipUploading(false);
    }
  };

  if (placedOrder) {
    const bank = bankAccounts[0];
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="glass-strong rounded-3xl p-6 sm:p-10 space-y-6 border border-emerald-500/30">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-emerald-400">Order Confirmed</div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Thank you! Order {placedOrder.order_number}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs">
            <div>
              <span className="text-slate-400 block">Order Number</span>
              <strong className="font-mono text-white">{placedOrder.order_number}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Invoice Ref</span>
              <strong className="font-mono text-amber-400">{placedOrder.invoice_number}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Payment Method</span>
              <strong className="text-white">{placedOrder.payment_method_title}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Grand Total</span>
              <strong className="font-mono text-emerald-400">{formatLKR(placedOrder.total_amount)}</strong>
            </div>
          </div>

          {placedOrder.payment_method.endsWith("_demo") && (
            <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4 flex items-start gap-3 text-xs text-amber-200">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Demo Gateway Mode Active:</strong> Your order has been recorded cleanly in demo mode. Once OnePay / Koko sandbox merchant keys are connected, customers will redirect directly to the live hosted checkout screen.
              </div>
            </div>
          )}

          {placedOrder.payment_method === "bank_transfer" && bank && (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/25 p-5 space-y-4">
              <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Landmark className="h-5 w-5 text-emerald-400" />
                Direct Bank Transfer Instructions
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                <div>Bank: <strong className="text-white">{bank.bank_name}</strong></div>
                <div>Branch: <strong className="text-white">{bank.branch} ({bank.branch_code})</strong></div>
                <div>Account Name: <strong className="text-white">{bank.account_name}</strong></div>
                <div>Account No: <strong className="font-mono text-amber-300 text-sm">{bank.account_number}</strong></div>
              </div>

              {slipDone ? (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300 font-semibold">
                  Payment slip received! Our accounts team will verify and dispatch your order.
                </div>
              ) : (
                <form onSubmit={handleSlipUpload} className="space-y-3 pt-2 border-t border-white/10">
                  <div className="text-xs font-semibold text-white">Upload Transfer Slip (JPG, PNG, or PDF — max 5MB)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      required
                      onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 file:mr-2 file:rounded-lg file:border-0 file:bg-amber-400 file:px-2.5 file:py-1 file:text-xs file:font-bold file:text-slate-950"
                    />
                    <input
                      value={slipRef}
                      onChange={(e) => setSlipRef(e.target.value)}
                      placeholder="Bank Reference / Receipt No. (optional)"
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white focus:border-amber-400/50 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={slipUploading}
                    className="btn-energy rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    {slipUploading ? "Uploading..." : "Upload Payment Slip"}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/account" className="btn-energy rounded-xl px-5 py-3 text-sm inline-flex items-center gap-2">
              Track Order in My Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/shop" className="btn-glass rounded-xl px-5 py-3 text-sm">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10">
      <div className="mb-8">
        <div className="text-xs font-mono uppercase tracking-[0.22em] text-amber-400 mb-2">Secure LKR Checkout</div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">Complete Your Order</h1>
      </div>

      {items.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
          <p className="text-lg font-display font-bold text-white">Your cart is currently empty</p>
          <Link href="/shop" className="btn-energy rounded-xl px-6 py-3 text-sm inline-flex items-center gap-2">
            Browse Power Systems <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Fulfillment */}
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">1. Delivery Method</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("delivery")}
                  className={`rounded-2xl border p-4 text-left transition ${
                    deliveryMethod === "delivery"
                      ? "border-amber-400 bg-amber-400/10"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Truck className="h-4 w-4 text-amber-400" /> Islandwide Delivery
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Free over LKR 150,000 • Weight-based rate</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("pickup")}
                  className={`rounded-2xl border p-4 text-left transition ${
                    deliveryMethod === "pickup"
                      ? "border-emerald-400 bg-emerald-400/10"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Store className="h-4 w-4 text-emerald-400" /> Showroom Pickup (Free)
                  </div>
                  <p className="mt-1 text-xs text-slate-400 line-clamp-2">{pickupAddress}</p>
                </button>
              </div>
            </div>

            {/* 2. Customer Details */}
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">2. Customer &amp; Billing Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Full Name *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Email Address *</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Phone / WhatsApp *</label>
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94 77 123 4567" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Company Name (Optional)</label>
                  <input value={company} onChange={(e) => setCompany(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400 block mb-1.5">Street Address *</label>
                  <input required value={address1} onChange={(e) => setAddress1(e.target.value)} placeholder="No, Street, Area" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">City / District *</label>
                  <input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Postal Code</label>
                  <input value={postcode} onChange={(e) => setPostcode(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400 block mb-1.5">Order Notes</label>
                  <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Delivery timing, installation requests..." className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
                </div>
              </div>
            </div>

            {/* 3. All 4 Payment Methods */}
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">3. Payment Method (LKR)</h2>
              <div className="space-y-3">
                {[
                  {
                    id: "bank_transfer" as const,
                    title: "Direct Bank Transfer",
                    desc: "Transfer directly to Commercial Bank PLC (A/C 1000870686 — Dehiwala) and upload your receipt slip.",
                    icon: Landmark,
                    demo: false,
                  },
                  {
                    id: "pay_in_person" as const,
                    title: "Pay in Person",
                    desc: "Pay by cash or card at our Dehiwala showroom (18 Campbell Place) or upon delivery.",
                    icon: Store,
                    demo: false,
                  },
                  {
                    id: "onepay_demo" as const,
                    title: "Bank Card / Bank Account — OnePay",
                    desc: "Visa, Mastercard, LankaQR & local bank transfers via OnePay Sri Lanka.",
                    icon: CreditCard,
                    demo: true,
                  },
                  {
                    id: "koko_demo" as const,
                    title: "Koko: Buy Now Pay Later",
                    desc: `Split into 3 interest-free monthly installments of ${formatLKR((cart?.total_amount ?? 0) / 3)}.`,
                    icon: CalendarClock,
                    demo: true,
                  },
                ].map((pm) => {
                  const active = paymentMethod === pm.id;
                  return (
                    <label
                      key={pm.id}
                      className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition ${
                        active
                          ? "border-amber-400 bg-amber-400/10"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        checked={active}
                        onChange={() => setPaymentMethod(pm.id)}
                        className="mt-1 accent-amber-400"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <pm.icon className={`h-4 w-4 ${active ? "text-amber-400" : "text-slate-400"}`} />
                          <span className="text-sm font-bold text-white">{pm.title}</span>
                          {pm.demo && (
                            <span className="rounded-md border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-300">
                              Demo Preview
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">{pm.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sticky Order Summary */}
          <div className="lg:col-span-5 sticky top-24 glass-strong rounded-3xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-white">Order Summary</h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.product_id} className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 rounded-xl bg-white p-1.5 flex items-center justify-center">
                    <img src={mediaUrl(item.primary_image)} alt={item.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-white line-clamp-1">{item.name}</div>
                    <div className="text-[11px] text-slate-400">Qty {item.quantity} × {formatLKR(item.effective_price)}</div>
                  </div>
                  <div className="font-mono text-xs font-bold text-amber-400 shrink-0">
                    {formatLKR(item.line_total)}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono text-white">{formatLKR(cart?.subtotal)}</span>
              </div>
              {(cart?.discount_amount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Coupon ({cart?.coupon?.code})</span>
                  <span className="font-mono">- {formatLKR(cart?.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>{deliveryMethod === "pickup" ? "Showroom Pickup" : "Islandwide Shipping"}</span>
                <span className="font-mono text-white">
                  {(cart?.shipping_amount ?? 0) === 0 ? "FREE" : formatLKR(cart?.shipping_amount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold">
                <span className="text-white">Total Payable (LKR)</span>
                <span className="font-mono text-xl text-amber-400">{formatLKR(cart?.total_amount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-energy rounded-2xl py-4 text-sm inline-flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {submitting ? "Processing Order..." : `Confirm Order — ${formatLKR(cart?.total_amount)}`}
            </button>

            <p className="text-[11px] text-center text-slate-500">
              Official tax/commercial invoice generated automatically upon confirmation.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
