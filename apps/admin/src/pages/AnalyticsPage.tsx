import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import {
  TrendingUp,
  ShoppingCart,
  Users,
  FileText,
  Package,
  AlertTriangle,
  Download,
  RefreshCw,
} from "lucide-react";
import { adminFetch, formatLKR, openAuthorizedBlob } from "../lib/api";

interface AnalyticsData {
  kpis: {
    total_revenue: number;
    range_revenue: number;
    pending_revenue: number;
    total_orders: number;
    completed_orders: number;
    average_order_value: number;
    total_customers: number;
    active_products: number;
    pending_quotations: number;
    quote_conversion_rate: number;
    published_posts: number;
  };
  monthly_series: Array<{ month: string; orders_count: number; revenue: number; gross_volume: number }>;
  by_payment: Array<{ method: string; count: number; total: number }>;
  by_category: Array<{ category: string; units: number; revenue: number }>;
  top_products: Array<{ product_name: string; units_sold: number; revenue: number }>;
  recent_orders: Array<{ id: number; order_number: string; customer_name: string; status: string; payment_method: string; total_amount: number; ordered_at: string }>;
  low_stock: Array<{ id: number; name: string; sku: string; stock_status: string; stock_quantity: number | null }>;
}

const PIE_COLORS = ["#f2a21d", "#32a064", "#38bdf8", "#a78bfa", "#fb7185"];

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(365);
  const [loading, setLoading] = useState(true);

  const load = async (d = days) => {
    setLoading(true);
    try {
      const res = await adminFetch<AnalyticsData>(`/admin/analytics?days=${d}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  if (loading || !data) {
    return <div className="py-24 text-center text-slate-400">Loading real-time LKR sales telemetry...</div>;
  }

  const { kpis } = data;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Sales Analytics &amp; E-Commerce Monitor
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Includes full historical WooCommerce order data merged seamlessly with new platform sales (LKR).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-[#0b1328] px-3.5 py-2 text-xs text-white focus:border-amber-400/50 focus:outline-none"
          >
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={365}>Last 12 Months</option>
            <option value={730}>All History (2 Years)</option>
          </select>
          <button
            type="button"
            onClick={() => load(days)}
            className="btn-glass rounded-xl p-2 text-slate-300"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openAuthorizedBlob("/admin/analytics/export-csv", "alfa-sales-report.csv")}
            className="btn-energy rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Confirmed Revenue (LKR)",
            value: formatLKR(kpis.total_revenue),
            sub: `Pending / On-Hold: ${formatLKR(kpis.pending_revenue)}`,
            icon: TrendingUp,
            accent: "text-amber-400 bg-amber-400/15 border-amber-400/30",
          },
          {
            label: "Total Orders",
            value: String(kpis.total_orders),
            sub: `${kpis.completed_orders} completed • AOV ${formatLKR(kpis.average_order_value)}`,
            icon: ShoppingCart,
            accent: "text-emerald-400 bg-emerald-400/15 border-emerald-400/30",
          },
          {
            label: "Active Catalog & Blog",
            value: `${kpis.active_products} Products`,
            sub: `${kpis.published_posts} published articles`,
            icon: Package,
            accent: "text-cyan-400 bg-cyan-400/15 border-cyan-400/30",
          },
          {
            label: "Customers & Quotes",
            value: `${kpis.total_customers} Customers`,
            sub: `${kpis.pending_quotations} open quotes (${kpis.quote_conversion_rate}% conv.)`,
            icon: Users,
            accent: "text-purple-400 bg-purple-400/15 border-purple-400/30",
          },
        ].map((card) => (
          <div key={card.label} className="glass rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{card.label}</span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.accent}`}>
                <card.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="font-mono text-2xl font-bold text-white">{card.value}</div>
            <div className="text-[11px] text-slate-400">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Revenue Trend Area Chart + Payment Breakdown Pie */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 glass rounded-3xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-white">Monthly Sales Revenue Trend (LKR)</h2>
              <p className="text-xs text-slate-400">Confirmed revenue vs gross order volume across time</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_series}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f2a21d" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#f2a21d" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="grossGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#32a064" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#32a064" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{ background: "#081024", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, fontSize: 12 }}
                  formatter={(value: unknown) => formatLKR(Number(value))}
                />
                <Area type="monotone" dataKey="gross_volume" name="Gross Volume" stroke="#32a064" fill="url(#grossGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="revenue" name="Confirmed Revenue" stroke="#f2a21d" fill="url(#revGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 glass rounded-3xl p-6 flex flex-col">
          <h2 className="font-display text-base font-bold text-white mb-1">Sales by Payment Method</h2>
          <p className="text-xs text-slate-400 mb-4">Distribution across Bank Transfer, Pay in Person, OnePay &amp; Koko</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.by_payment} dataKey="total" nameKey="method" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {data.by_payment.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#081024", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, fontSize: 12 }}
                  formatter={(v: unknown) => formatLKR(Number(v))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto space-y-1.5 text-xs">
            {data.by_payment.map((p, idx) => (
              <div key={p.method} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  {p.method} ({p.count})
                </span>
                <span className="font-mono text-white">{formatLKR(p.total)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Category Bar Chart + Top Selling Products */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 glass rounded-3xl p-6">
          <h2 className="font-display text-base font-bold text-white mb-4">Revenue by Power Category (LKR)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.by_category} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="category" stroke="#cbd5e1" fontSize={11} width={135} />
                <Tooltip
                  contentStyle={{ background: "#081024", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, fontSize: 12 }}
                  formatter={(v: unknown) => formatLKR(Number(v))}
                />
                <Bar dataKey="revenue" fill="#38bdf8" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 glass rounded-3xl p-6">
          <h2 className="font-display text-base font-bold text-white mb-4">Top Performing Products</h2>
          <div className="space-y-2.5">
            {data.top_products.map((p, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{p.product_name}</div>
                  <div className="text-slate-400">{p.units_sold} units sold</div>
                </div>
                <div className="font-mono font-bold text-amber-400 shrink-0">{formatLKR(p.revenue)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 glass rounded-3xl p-6">
          <h2 className="font-display text-base font-bold text-white mb-4 flex items-center gap-2">
            <FileText className="h-4 w-4 text-amber-400" /> Recent Store Activity
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
                <tr>
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3 text-right">Total (LKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-white">{o.order_number}</td>
                    <td className="py-3 pr-3 text-slate-300">{o.customer_name}</td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-mono uppercase text-amber-300">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono font-bold text-emerald-400">
                      {formatLKR(o.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 glass rounded-3xl p-6">
          <h2 className="font-display text-base font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" /> Stock &amp; Backorder Watch
          </h2>
          <div className="space-y-2.5">
            {data.low_stock.map((item) => (
              <div key={item.id} className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-3 text-xs">
                <div className="font-semibold text-white line-clamp-1">{item.name}</div>
                <div className="mt-1 flex justify-between text-slate-400 font-mono">
                  <span>{item.sku || "—"}</span>
                  <span className="text-amber-300 uppercase">{item.stock_status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
