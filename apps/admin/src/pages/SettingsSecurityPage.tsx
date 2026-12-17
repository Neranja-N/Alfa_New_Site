import { useEffect, useState } from "react";
import { ShieldCheck, Users, Layers, Tag, Lock, Database, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { adminFetch } from "../lib/api";

interface AuditRow {
  id: number;
  user_email?: string;
  user_role?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  ip_address?: string;
  created_at: string;
}

interface SlideRow {
  id: number;
  badge?: string;
  title: string;
  subtitle?: string;
  media_type: string;
  is_active: boolean;
}

interface CouponRow {
  id: number;
  code: string;
  type: string;
  value: number;
  used_count: number;
  is_active: boolean;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  role_type: string;
  orders_count: number;
  two_factor_confirmed_at?: string | null;
}

interface SystemStatus {
  projects_table: boolean;
  inquiries_table: boolean;
  blog_gallery_column: boolean;
  projects_count: number;
  needs_sync: boolean;
}

interface SystemSyncResult {
  message: string;
  projects_count: number;
  migrate_output: string;
  import_output: string;
  status: SystemStatus;
}

export function SettingsSecurityPage() {
  const [tab, setTab] = useState<"audit" | "slides" | "coupons" | "staff" | "system">("audit");
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [slides, setSlides] = useState<SlideRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [sysStatus, setSysStatus] = useState<SystemStatus | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncLog, setSyncLog] = useState<{ migrate: string; importOut: string } | null>(null);
  const [msg, setMsg] = useState("");

  // New coupon
  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState("percent");
  const [cVal, setCVal] = useState(5);

  // New staff
  const [sName, setSName] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sRole, setSRole] = useState("sales");
  const [sPass, setSPass] = useState("");

  const load = async () => {
    const [mRes, aRes, uRes, sRes] = await Promise.all([
      adminFetch<{ slides: SlideRow[]; coupons: CouponRow[] }>("/admin/meta"),
      adminFetch<{ data: AuditRow[] }>("/admin/audit-logs").catch(() => ({ data: [] })),
      adminFetch<{ data: UserRow[] }>("/admin/users").catch(() => ({ data: [] })),
      adminFetch<SystemStatus>("/admin/system/status").catch(() => null),
    ]);
    setSlides(mRes.slides || []);
    setCoupons(mRes.coupons || []);
    setLogs(aRes.data || []);
    setUsers(uRes.data || []);
    if (sRes) setSysStatus(sRes);
  };

  useEffect(() => { load(); }, []);

  const runSystemSync = async () => {
    setSyncing(true);
    setMsg("");
    try {
      const res = await adminFetch<SystemSyncResult>("/admin/system/sync", {
        method: "POST",
      });
      setSysStatus(res.status);
      setSyncLog({
        migrate: res.migrate_output || "Nothing to migrate.",
        importOut: res.import_output || "Completed.",
      });
      setMsg(res.message);
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Database sync failed.");
    } finally {
      setSyncing(false);
    }
  };

  const addCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch("/admin/coupons", {
      method: "POST",
      body: JSON.stringify({ code: cCode, type: cType, value: cVal, is_active: true }),
    });
    setCCode("");
    setMsg("Promo coupon created.");
    await load();
  };

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch("/admin/users/staff", {
        method: "POST",
        body: JSON.stringify({ name: sName, email: sEmail, role_type: sRole, password: sPass }),
      });
      setSName(""); setSEmail(""); setSPass("");
      setMsg("Staff account created with RBAC permissions.");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not create staff");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Security, RBAC &amp; Store Configuration</h1>
        <p className="text-xs text-slate-400 mt-1">OWASP append-only audit logs, staff permissions, hero slides, and promotional coupons.</p>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300 flex justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg("")}>×</button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: "audit", label: "Audit Logs", icon: ShieldCheck },
          { id: "staff", label: "Staff & Customers", icon: Users },
          { id: "slides", label: "Hero Slides", icon: Layers },
          { id: "coupons", label: "Coupons", icon: Tag },
          { id: "system", label: sysStatus?.needs_sync ? "System & DB Sync (Action Needed)" : "System & DB Sync", icon: Database },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 transition ${
              tab === t.id ? "btn-energy" : "btn-glass"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      <div className="glass rounded-3xl p-5">
        {tab === "audit" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
                <tr>
                  <th className="py-2.5 pr-3">Timestamp</th>
                  <th className="py-2.5 pr-3">Action</th>
                  <th className="py-2.5 pr-3">Actor</th>
                  <th className="py-2.5 pr-3">Entity</th>
                  <th className="py-2.5">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 font-mono text-slate-400">{new Date(l.created_at).toLocaleString()}</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-amber-300">{l.action}</td>
                    <td className="py-2.5 pr-3 text-slate-200">{l.user_email || "System"} ({l.user_role || "—"})</td>
                    <td className="py-2.5 pr-3 text-slate-400">{l.entity_type} #{l.entity_id || "—"}</td>
                    <td className="py-2.5 font-mono text-slate-500">{l.ip_address || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "staff" && (
          <div className="space-y-6">
            <form onSubmit={addStaff} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs border-b border-white/10 pb-5">
              <input required value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Staff Name" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" />
              <input required type="email" value={sEmail} onChange={(e) => setSEmail(e.target.value)} placeholder="Email (@alfa.lk)" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" />
              <select value={sRole} onChange={(e) => setSRole(e.target.value)} className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                <option value="sales">Sales Team (Discounts + Manual Orders)</option>
                <option value="admin">Administrator</option>
                <option value="editor">Content / Blog Editor</option>
              </select>
              <input required type="password" value={sPass} onChange={(e) => setSPass(e.target.value)} placeholder="Strong Password (10+ chars)" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" />
              <button type="submit" className="btn-energy rounded-xl px-3 py-2 font-bold inline-flex items-center justify-center gap-1">
                <Lock className="h-3.5 w-3.5" /> Add Staff
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">Name</th>
                    <th className="py-2.5 pr-3">Email</th>
                    <th className="py-2.5 pr-3">Role</th>
                    <th className="py-2.5 pr-3">2FA</th>
                    <th className="py-2.5">Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3 font-medium text-white">{u.name}</td>
                      <td className="py-2.5 pr-3 text-slate-300">{u.email}</td>
                      <td className="py-2.5 pr-3 font-mono uppercase text-amber-300">{u.role_type}</td>
                      <td className="py-2.5 pr-3">{u.two_factor_confirmed_at ? "Enabled" : "Not Set"}</td>
                      <td className="py-2.5 font-mono text-slate-400">{u.orders_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "slides" && (
          <div className="space-y-3">
            {slides.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs">
                <div>
                  <div className="font-mono text-[10px] text-amber-400">{s.badge} • {s.media_type.toUpperCase()}</div>
                  <div className="font-display text-sm font-bold text-white">{s.title}</div>
                  <div className="text-slate-400">{s.subtitle}</div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[10px] text-emerald-300">
                  {s.is_active ? "ACTIVE" : "HIDDEN"}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "coupons" && (
          <div className="space-y-5">
            <form onSubmit={addCoupon} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <input required value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="Code (e.g. SOLAR10)" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono uppercase" />
              <select value={cType} onChange={(e) => setCType(e.target.value)} className="rounded-xl border border-white/10 bg-[#0b1328] px-3 py-2 text-white">
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed (LKR)</option>
              </select>
              <input required type="number" min={1} value={cVal} onChange={(e) => setCVal(Number(e.target.value))} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white font-mono" />
              <button type="submit" className="btn-energy rounded-xl px-4 py-2">Create Coupon</button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {coupons.map((c) => (
                <div key={c.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs">
                  <div className="font-mono text-base font-bold text-amber-400">{c.code}</div>
                  <div className="text-slate-300 mt-1">{c.type === "percent" ? `${c.value}% off` : `LKR ${c.value} off`}</div>
                  <div className="text-slate-500 mt-1">Used {c.used_count} times</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "system" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Database className="h-5 w-5 text-amber-400" /> Live Database Migrations &amp; Portfolio Sync
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Runs pending Laravel database migrations, syncs the 8 commissioned Alfa Energy Tech portfolio projects and RBAC permissions, and clears application caches safely without SSH.
                </p>
              </div>
              <button
                type="button"
                disabled={syncing}
                onClick={runSystemSync}
                className="btn-energy rounded-xl px-5 py-3 text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
                {syncing ? "Running Migrations & Sync..." : "Run Pending DB Migrations & Sync Projects"}
              </button>
            </div>

            {sysStatus && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { label: "Projects Table", ok: sysStatus.projects_table, detail: sysStatus.projects_table ? `${sysStatus.projects_count} Projects Live` : "Pending Migration" },
                  { label: "Contact Inquiries Table", ok: sysStatus.inquiries_table, detail: sysStatus.inquiries_table ? "Ready (info@alfa.lk)" : "Pending Migration" },
                  { label: "Blog Gallery Column", ok: sysStatus.blog_gallery_column, detail: sysStatus.blog_gallery_column ? "Ready" : "Pending Migration" },
                  { label: "Overall DB Status", ok: !sysStatus.needs_sync, detail: sysStatus.needs_sync ? "Click Sync Button Above" : "Up to Date" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">{item.label}</span>
                      {item.ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                      )}
                    </div>
                    <div className={`mt-2 font-mono text-xs font-bold ${item.ok ? "text-emerald-300" : "text-amber-300"}`}>
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {syncLog && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-white/10 bg-[#050814] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400 mb-2">Migration Output</div>
                  <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-wrap overflow-x-auto">{syncLog.migrate}</pre>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#050814] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 mb-2">Portfolio &amp; Permissions Sync Output</div>
                  <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-wrap overflow-x-auto">{syncLog.importOut}</pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
