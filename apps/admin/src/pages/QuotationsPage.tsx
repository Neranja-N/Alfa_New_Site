import { useEffect, useState } from "react";
import { FileDown, Mail, ArrowRightLeft, Printer } from "lucide-react";
import { adminFetch, formatLKR, openAuthorizedBlob } from "../lib/api";

interface QuoteRow {
  id: number;
  quote_number: string;
  customer_name: string;
  customer_email: string;
  company_name?: string;
  status: string;
  total_amount: number;
  discount_amount: number;
  valid_until: string;
  converted_order_id?: number | null;
  items: Array<{ id: number; product_name: string; quantity: number }>;
}

export function QuotationsPage() {
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await adminFetch<{ data: QuoteRow[] }>("/admin/quotations");
    setQuotes(res.data || []);
  };

  useEffect(() => { load(); }, []);

  const emailQuote = async (q: QuoteRow) => {
    const res = await adminFetch<{ message: string }>(`/admin/quotations/${q.id}/email`, { method: "POST" });
    setMsg(res.message);
    await load();
  };

  const convertQuote = async (q: QuoteRow) => {
    if (!confirm(`Convert quotation ${q.quote_number} into a confirmed order & invoice?`)) return;
    const res = await adminFetch<{ message: string }>(`/admin/quotations/${q.id}/convert`, { method: "POST" });
    setMsg(res.message);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Professional Quotations</h1>
        <p className="text-xs text-slate-400 mt-1">Review customer quote requests, download branded PDFs, email customers, or convert directly into orders.</p>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300 flex justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg("")}>×</button>
        </div>
      )}

      <div className="glass rounded-3xl p-5 overflow-x-auto">
        {quotes.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-400">
            No quotations generated yet. Customers can generate instant PDF quotes from the storefront, and they will appear here in real time.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
              <tr>
                <th className="py-3 pr-3">Quote #</th>
                <th className="py-3 pr-3">Customer / Company</th>
                <th className="py-3 pr-3">Items</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 pr-3 text-right">Total (LKR)</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {quotes.map((q) => (
                <tr key={q.id}>
                  <td className="py-3 pr-3 font-mono font-bold text-white">{q.quote_number}</td>
                  <td className="py-3 pr-3">
                    <div className="text-white font-medium">{q.customer_name}</div>
                    <div className="text-[10px] text-slate-400">{q.company_name ? `${q.company_name} • ` : ""}{q.customer_email}</div>
                  </td>
                  <td className="py-3 pr-3 text-slate-300">{q.items.length} item(s)</td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-[10px] font-mono uppercase text-cyan-300">
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-right font-mono font-bold text-amber-400">{formatLKR(q.total_amount)}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => openAuthorizedBlob(`/admin/quotations/${q.id}/pdf`)} className="btn-glass rounded-lg p-2 text-cyan-300" title="View / Print PDF">
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => openAuthorizedBlob(`/admin/quotations/${q.id}/pdf?download=1`, `${q.quote_number}.pdf`)} className="btn-glass rounded-lg p-2 text-emerald-300" title="Download PDF">
                        <FileDown className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => emailQuote(q)} className="btn-glass rounded-lg p-2 text-amber-300" title="Email Quote PDF">
                        <Mail className="h-3.5 w-3.5" />
                      </button>
                      {!q.converted_order_id && (
                        <button type="button" onClick={() => convertQuote(q)} className="btn-energy rounded-lg px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1">
                          <ArrowRightLeft className="h-3 w-3" /> Convert
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
