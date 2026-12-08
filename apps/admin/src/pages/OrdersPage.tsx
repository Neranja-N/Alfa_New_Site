import { useEffect, useState } from "react";
import {
  Plus,
  Printer,
  FileDown,
  Mail,
  Eye,
  Search,
  Percent,
  X,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { adminFetch, formatLKR, openAuthorizedBlob } from "../lib/api";

interface OrderItem {
  id: number;
  product_name: string;
  sku?: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface OrderRow {
  id: number;
  order_number: string;
  invoice_number?: string;
  source: string;
  status: string;
  payment_status: string;
  payment_method: string;
  payment_method_title?: string;
  payment_slip_path?: string | null;
  subtotal: number;
  discount_amount: number;
  discount_type: string;
  discount_reason?: string | null;
  shipping_amount: number;
  total_amount: number;
  customer_name: string;
  customer_email?: string | null;
  customer_phone?: string | null;
  admin_notes?: string | null;
  invoice_sent_at?: string | null;
  ordered_at: string;
  items: OrderItem[];
}

interface CatalogPick {
  id: number;
  name: string;
  effective_price: number;
  sku?: string;
}

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [products, setProducts] = useState<CatalogPick[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Manual order state
  const [mName, setMName] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mCompany, setMCompany] = useState("");
  const [mPayMethod, setMPayMethod] = useState("pay_in_person");
  const [mPayStatus, setMPayStatus] = useState("paid");
  const [mStatus, setMStatus] = useState("completed");
  const [mDiscountType, setMDiscountType] = useState<"none" | "staff_fixed" | "staff_percent">("none");
  const [mDiscountVal, setMDiscountVal] = useState(0);
  const [mDiscountReason, setMDiscountReason] = useState("");
  const [mItems, setMItems] = useState<Array<{ product_id: number; name: string; unit_price: number; quantity: number }>>([]);
  const [pickId, setPickId] = useState("");

  // Edit existing order state
  const [editStatus, setEditStatus] = useState("");
  const [editPayStatus, setEditPayStatus] = useState("");
  const [editDiscType, setEditDiscType] = useState<"none" | "staff_fixed" | "staff_percent">("none");
  const [editDiscVal, setEditDiscVal] = useState(0);
  const [editDiscReason, setEditDiscReason] = useState("");
  const [emailTo, setEmailTo] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const qs = new URLSearchParams();
    if (search) qs.set("q", search);
    if (statusFilter) qs.set("status", statusFilter);
    const [oRes, pRes] = await Promise.all([
      adminFetch<{ data: OrderRow[] }>(`/admin/orders?${qs.toString()}`),
      adminFetch<{ data: CatalogPick[] }>("/admin/products"),
    ]);
    setOrders(oRes.data || []);
    setProducts(pRes.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const openInspector = (o: OrderRow) => {
    setSelected(o);
    setEditStatus(o.status);
    setEditPayStatus(o.payment_status);
    setEditDiscType("none");
    setEditDiscVal(0);
    setEditDiscReason(o.discount_reason || "");
    setEmailTo(o.customer_email || "");
  };

  const manualSubtotal = mItems.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const manualDiscount =
    mDiscountType === "staff_percent"
      ? Math.round(manualSubtotal * (Math.min(100, mDiscountVal) / 100))
      : mDiscountType === "staff_fixed"
        ? Math.min(manualSubtotal, mDiscountVal)
        : 0;
  const manualTotal = Math.max(0, manualSubtotal - manualDiscount);

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mItems.length) return;
    setBusy(true);
    try {
      const res = await adminFetch<{ order: OrderRow }>("/admin/orders/manual", {
        method: "POST",
        body: JSON.stringify({
          customer_name: mName,
          customer_phone: mPhone,
          customer_email: mEmail || undefined,
          company: mCompany || undefined,
          payment_method: mPayMethod,
          payment_status: mPayStatus,
          status: mStatus,
          discount_type: mDiscountType,
          discount_value: mDiscountVal,
          discount_reason: mDiscountReason || undefined,
          items: mItems.map((i) => ({ product_id: i.product_id, quantity: i.quantity, unit_price: i.unit_price })),
        }),
      });
      setManualOpen(false);
      setMName(""); setMPhone(""); setMEmail(""); setMCompany(""); setMItems([]); setMDiscountType("none"); setMDiscountVal(0); setMDiscountReason("");
      setToast(`Manual Order ${res.order.order_number} created! Invoice ${res.order.invoice_number} ready.`);
      await load();
      openInspector(res.order);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        status: editStatus,
        payment_status: editPayStatus,
      };
      if (editDiscType !== "none" && editDiscVal > 0) {
        payload.discount_type = editDiscType;
        payload.discount_value = editDiscVal;
        payload.discount_reason = editDiscReason || "Admin/Sales team discount";
      }
      const res = await adminFetch<{ order: OrderRow }>(`/admin/orders/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setSelected(res.order);
      setToast(`Order ${res.order.order_number} updated.`);
      await load();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSendInvoiceEmail = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await adminFetch<{ message: string }>(`/admin/orders/${selected.id}/send-invoice`, {
        method: "POST",
        body: JSON.stringify({ email: emailTo }),
      });
      setToast(res.message);
      await load();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to send invoice email");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Orders, Manual Sales &amp; Invoices
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage storefront &amp; migrated WooCommerce orders, add manual Pay-in-Person orders with staff discounts, print &amp; email invoices.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="btn-energy rounded-xl px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> + Add Manual Order (Pay in Person)
        </button>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")}>×</button>
        </div>
      )}

      <div className="glass rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, invoice #, customer name, email, phone..."
              className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-xs text-white"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="on_hold">On Hold</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
              <tr>
                <th className="py-3 pr-3">Order / Invoice</th>
                <th className="py-3 pr-3">Customer</th>
                <th className="py-3 pr-3">Channel</th>
                <th className="py-3 pr-3">Payment</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 pr-3 text-right">Total (LKR)</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-3 font-mono">
                    <div className="font-bold text-white">{o.order_number}</div>
                    <div className="text-[10px] text-slate-400">{o.invoice_number || "—"}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-white">{o.customer_name}</div>
                    <div className="text-[10px] text-slate-400">{o.customer_phone || o.customer_email || "—"}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                      {o.source.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="text-slate-200">{o.payment_method_title || o.payment_method}</div>
                    <div className="text-[10px] font-mono text-cyan-400 uppercase">{o.payment_status}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-amber-400/15 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-mono uppercase text-amber-300">
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-right font-mono font-bold text-emerald-400">
                    {formatLKR(o.total_amount)}
                    {Number(o.discount_amount) > 0 && (
                      <div className="text-[10px] text-amber-300">Disc: -{formatLKR(o.discount_amount)}</div>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openAuthorizedBlob(`/admin/orders/${o.id}/invoice`)}
                        className="btn-glass rounded-lg p-2 text-cyan-300"
                        title="Print / View Invoice PDF"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openInspector(o)}
                        className="btn-glass rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-amber-300"
                      >
                        Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Manual Order Modal (Pay in Person + Admin/Sales Discount) */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleCreateManual} className="glass-strong w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Create Manual Order (Pay in Person / Walk-In)</h2>
                <p className="text-xs text-slate-400">Generates official invoice number &amp; logs staff discounts to OWASP audit trail.</p>
              </div>
              <button type="button" onClick={() => setManualOpen(false)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input required value={mName} onChange={(e) => setMName(e.target.value)} placeholder="Customer Name *" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white" />
              <input required value={mPhone} onChange={(e) => setMPhone(e.target.value)} placeholder="Phone Number *" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white" />
              <input type="email" value={mEmail} onChange={(e) => setMEmail(e.target.value)} placeholder="Email (for emailing invoice)" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white" />
              <input value={mCompany} onChange={(e) => setMCompany(e.target.value)} placeholder="Company (Optional)" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white" />
            </div>

            {/* Add Products */}
            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <div className="flex gap-2">
                <select value={pickId} onChange={(e) => setPickId(e.target.value)} className="flex-1 rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-xs text-white">
                  <option value="">-- Select Product to Add --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {formatLKR(p.effective_price)}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const prod = products.find((p) => String(p.id) === pickId);
                    if (!prod) return;
                    setMItems((prev) => [...prev, { product_id: prod.id, name: prod.name, unit_price: prod.effective_price, quantity: 1 }]);
                    setPickId("");
                  }}
                  className="btn-energy rounded-xl px-4 py-2 text-xs"
                >
                  Add Item
                </button>
              </div>

              {mItems.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs">
                  <span className="flex-1 text-white truncate">{it.name}</span>
                  <input type="number" min={1} value={it.quantity} onChange={(e) => {
                    const n = [...mItems]; n[idx].quantity = Math.max(1, Number(e.target.value)); setMItems(n);
                  }} className="w-16 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-center font-mono text-white" />
                  <span className="w-28 text-right font-mono text-amber-400">{formatLKR(it.unit_price * it.quantity)}</span>
                  <button type="button" onClick={() => setMItems(mItems.filter((_, i) => i !== idx))} className="text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>

            {/* Admin / Sales Team Discount Box */}
            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] p-4 space-y-3 text-xs">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Percent className="h-4 w-4" /> Admin / Sales Team Retail Discount (Audit-Logged)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select value={mDiscountType} onChange={(e) => setMDiscountType(e.target.value as typeof mDiscountType)} className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                  <option value="none">No Discount</option>
                  <option value="staff_fixed">Fixed LKR Discount</option>
                  <option value="staff_percent">Percentage (%) Discount</option>
                </select>
                <input type="number" min={0} disabled={mDiscountType === "none"} value={mDiscountVal} onChange={(e) => setMDiscountVal(Number(e.target.value))} placeholder={mDiscountType === "staff_percent" ? "% e.g. 5" : "LKR e.g. 5000"} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono disabled:opacity-40" />
                <input disabled={mDiscountType === "none"} value={mDiscountReason} onChange={(e) => setMDiscountReason(e.target.value)} placeholder="Reason (e.g. Bulk Showroom Sale)" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white disabled:opacity-40" />
              </div>
            </div>

            {/* Payment & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Payment Method</label>
                <select value={mPayMethod} onChange={(e) => setMPayMethod(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                  <option value="pay_in_person">Pay in Person (Showroom)</option>
                  <option value="bank_transfer">Direct Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Payment Status</label>
                <select value={mPayStatus} onChange={(e) => setMPayStatus(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="pending_verification">Pending Verification</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Order Status</label>
                <select value={mStatus} onChange={(e) => setMStatus(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                  <option value="completed">Completed</option>
                  <option value="processing">Processing</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="font-mono text-sm">
                <span className="text-slate-400">Grand Total: </span>
                <strong className="text-xl text-amber-400">{formatLKR(manualTotal)}</strong>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setManualOpen(false)} className="btn-glass rounded-xl px-4 py-2 text-xs">Cancel</button>
                <button type="submit" disabled={busy || !mItems.length} className="btn-energy rounded-xl px-5 py-2 text-xs disabled:opacity-40">
                  {busy ? "Creating..." : "Create Order & Invoice"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Order Inspector, Invoice Print/Download/Email & Staff Discount Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-strong w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {selected.order_number} <span className="text-sm font-mono text-amber-400">({selected.invoice_number})</span>
                </h2>
                <p className="text-xs text-slate-400">{selected.customer_name} • {selected.customer_phone || selected.customer_email}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            {/* Invoice Actions Bar */}
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-300">Invoice Generation, Print &amp; Email</span>
                {selected.invoice_sent_at && (
                  <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Sent {new Date(selected.invoice_sent_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openAuthorizedBlob(`/admin/orders/${selected.id}/invoice`)}
                  className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 text-cyan-300"
                >
                  <Printer className="h-3.5 w-3.5" /> View / Print Invoice
                </button>
                <button
                  type="button"
                  onClick={() => openAuthorizedBlob(`/admin/orders/${selected.id}/invoice?download=1`, `${selected.invoice_number || selected.order_number}.pdf`)}
                  className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 text-emerald-300"
                >
                  <FileDown className="h-3.5 w-3.5" /> Download PDF
                </button>
                {selected.payment_slip_path && (
                  <button
                    type="button"
                    onClick={() => openAuthorizedBlob(`/admin/orders/${selected.id}/slip`)}
                    className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 text-amber-300"
                  >
                    <Eye className="h-3.5 w-3.5" /> View Bank Slip
                  </button>
                )}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="Recipient email address..."
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={busy || !emailTo}
                  onClick={handleSendInvoiceEmail}
                  className="btn-energy rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Mail className="h-3.5 w-3.5" /> Send Invoice Email
                </button>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2 text-xs">
              {selected.items.map((i) => (
                <div key={i.id} className="flex justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                  <span className="text-slate-200">{i.quantity}× {i.product_name}</span>
                  <span className="font-mono text-white">{formatLKR(i.line_total)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-mono text-sm font-bold text-amber-400">
                <span>Grand Total (LKR)</span>
                <span>{formatLKR(selected.total_amount)}</span>
              </div>
            </div>

            {/* Update Status & Apply Staff Discount */}
            <form onSubmit={handleUpdateOrder} className="space-y-4 border-t border-white/10 pt-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Order Status</label>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                    <option value="pending">Pending</option>
                    <option value="on_hold">On Hold</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Payment Status</label>
                  <select value={editPayStatus} onChange={(e) => setEditPayStatus(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                    <option value="unpaid">Unpaid</option>
                    <option value="pending_verification">Pending Verification</option>
                    <option value="paid">Paid / Verified</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-2">
                <div className="text-amber-300 font-semibold">Apply / Override Admin &amp; Sales Discount</div>
                <div className="grid grid-cols-3 gap-2">
                  <select value={editDiscType} onChange={(e) => setEditDiscType(e.target.value as typeof editDiscType)} className="rounded-lg border border-white/10 bg-[#0b1328] px-2 py-1.5 text-white">
                    <option value="none">Keep Current</option>
                    <option value="staff_fixed">Fixed LKR</option>
                    <option value="staff_percent">Percent %</option>
                  </select>
                  <input type="number" min={0} disabled={editDiscType === "none"} value={editDiscVal} onChange={(e) => setEditDiscVal(Number(e.target.value))} placeholder="Amount" className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-white font-mono" />
                  <input disabled={editDiscType === "none"} value={editDiscReason} onChange={(e) => setEditDiscReason(e.target.value)} placeholder="Audit reason" className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-white" />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="btn-glass rounded-xl px-4 py-2">Close</button>
                <button type="submit" disabled={busy} className="btn-energy rounded-xl px-5 py-2">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
