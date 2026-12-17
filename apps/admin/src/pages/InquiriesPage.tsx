import { useEffect, useState } from "react";
import { Mail, Phone, Building2, Search, Trash2, CheckCircle2, Clock, Send } from "lucide-react";
import { adminFetch } from "../lib/api";

interface InquiryRow {
  id: number;
  reference_code: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  service_type: string;
  subject: string;
  message: string;
  status: "new" | "in_progress" | "replied" | "archived";
  admin_notes?: string | null;
  emailed_to: string;
  mail_sent: boolean;
  created_at: string;
}

interface InquiryCounts {
  total: number;
  new: number;
  in_progress: number;
  replied: number;
}

export function InquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>({ total: 0, new: 0, in_progress: 0, replied: 0 });
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<InquiryRow | null>(null);
  const [notes, setNotes] = useState("");

  const load = async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (search.trim()) params.set("q", search.trim());
    const res = await adminFetch<{ data: InquiryRow[]; counts: InquiryCounts }>(`/admin/inquiries?${params.toString()}`);
    setInquiries(res.data || []);
    if (res.counts) setCounts(res.counts);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search]);

  const updateStatus = async (inq: InquiryRow, status: InquiryRow["status"], adminNotes?: string) => {
    const res = await adminFetch<{ inquiry: InquiryRow }>(`/admin/inquiries/${inq.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, admin_notes: adminNotes ?? inq.admin_notes }),
    });
    if (selected?.id === inq.id) {
      setSelected(res.inquiry);
      setNotes(res.inquiry.admin_notes || "");
    }
    await load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this inquiry record?")) return;
    await adminFetch(`/admin/inquiries/${id}`, { method: "DELETE" });
    if (selected?.id === id) setSelected(null);
    await load();
  };

  const statusTone = (status: InquiryRow["status"]) => {
    switch (status) {
      case "new":
        return "bg-amber-400/15 text-amber-300 border-amber-400/35";
      case "in_progress":
        return "bg-cyan-400/15 text-cyan-300 border-cyan-400/35";
      case "replied":
        return "bg-emerald-400/15 text-emerald-300 border-emerald-400/35";
      default:
        return "bg-slate-600/20 text-slate-400 border-white/10";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Contact Inquiries (info@alfa.lk)</h1>
        <p className="text-xs text-slate-400 mt-1">
          Every inquiry submitted via the storefront Contact page is emailed to <span className="text-amber-300 font-mono">info@alfa.lk</span> and logged here for tracking.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Inquiries", value: counts.total, tone: "text-white" },
          { label: "New / Unread", value: counts.new, tone: "text-amber-400" },
          { label: "In Progress", value: counts.in_progress, tone: "text-cyan-400" },
          { label: "Replied", value: counts.replied, tone: "text-emerald-400" },
        ].map((c) => (
          <div key={c.label} className="glass rounded-2xl p-4">
            <div className="text-[11px] font-mono uppercase text-slate-400">{c.label}</div>
            <div className={`mt-1 font-display text-2xl font-bold ${c.tone}`}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl p-3 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ref code, name, email, or subject..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-xs text-white"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          {inquiries.map((inq) => (
            <button
              key={inq.id}
              type="button"
              onClick={() => {
                setSelected(inq);
                setNotes(inq.admin_notes || "");
              }}
              className={`w-full text-left glass rounded-2xl p-4 border transition ${
                selected?.id === inq.id ? "border-amber-400/50 bg-amber-400/[0.06]" : "border-white/10 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-[10px] text-cyan-300">{inq.reference_code}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono uppercase ${statusTone(inq.status)}`}>
                  {inq.status.replace("_", " ")}
                </span>
              </div>
              <div className="font-display text-sm font-bold text-white truncate">{inq.subject}</div>
              <div className="text-xs text-slate-300 mt-0.5">{inq.name} • <span className="text-slate-400">{inq.service_type}</span></div>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                <span>{inq.email}</span>
                <span>{new Date(inq.created_at).toLocaleDateString()}</span>
              </div>
            </button>
          ))}
          {inquiries.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center text-xs text-slate-400">
              No contact inquiries yet. Messages submitted on the storefront Contact page will appear here.
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="glass-strong rounded-3xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                    <span>{selected.reference_code}</span>
                    <span>•</span>
                    <span>{selected.service_type}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white mt-1">{selected.subject}</h2>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(selected.created_at).toLocaleString()}
                    {selected.mail_sent && (
                      <span className="inline-flex items-center gap-1 text-emerald-400 ml-2">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Dispatched to {selected.emailed_to}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(selected.id)}
                  className="btn-glass rounded-xl p-2 text-rose-400"
                  title="Delete inquiry"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Sender</div>
                  <div className="font-semibold text-white mt-0.5">{selected.name}</div>
                  <a href={`mailto:${selected.email}`} className="text-cyan-300 hover:underline inline-flex items-center gap-1 mt-0.5 break-all">
                    <Mail className="h-3 w-3 shrink-0" /> {selected.email}
                  </a>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Phone</div>
                  <div className="text-white mt-1 inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-amber-400" /> {selected.phone || "Not provided"}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Organization</div>
                  <div className="text-white mt-1 inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-emerald-400" /> {selected.company || "Individual"}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                {selected.message}
              </div>

              <div className="space-y-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(["new", "in_progress", "replied", "archived"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateStatus(selected, st, notes)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium capitalize transition ${
                        selected.status === st ? statusTone(st) : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {st.replace("_", " ")}
                    </button>
                  ))}
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: [${selected.reference_code}] ${selected.subject}`)}`}
                    className="ml-auto btn-energy rounded-xl px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" /> Reply via Email
                  </a>
                </div>

                <div className="flex gap-2">
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Internal staff follow-up notes..."
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => updateStatus(selected, selected.status, notes)}
                    className="btn-glass rounded-xl px-4 py-2 text-xs text-amber-300"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass rounded-3xl p-12 text-center text-sm text-slate-400">
              Select an inquiry on the left to inspect full message details, update status, or reply.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
