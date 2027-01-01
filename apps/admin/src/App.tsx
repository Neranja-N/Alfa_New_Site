import { useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import {
  BarChart3,
  Package,
  ShoppingCart,
  FileText,
  BookOpen,
  FolderKanban,
  Mail,
  Share2,
  Star,
  Building2,
  Image as ImageIcon,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Lock,
  Menu,
  X,
} from "lucide-react";
import { adminFetch, getStoredUser, getToken, setSession, STOREFRONT_URL } from "./lib/api";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ProductsPage } from "./pages/ProductsPage";
import { OrdersPage } from "./pages/OrdersPage";
import { QuotationsPage } from "./pages/QuotationsPage";
import { BlogPage } from "./pages/BlogPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { InquiriesPage } from "./pages/InquiriesPage";
import { GoogleReviewsPage } from "./pages/GoogleReviewsPage";
import { PartnerReviewsPage } from "./pages/PartnerReviewsPage";
import { ClientLogosPage } from "./pages/ClientLogosPage";
import { MetaCatalogPage } from "./pages/MetaCatalogPage";
import { SettingsSecurityPage } from "./pages/SettingsSecurityPage";

interface StaffUser {
  id: number;
  name: string;
  email: string;
  role_type: string;
}

function LoginScreen({ onSuccess }: { onSuccess: (user: StaffUser) => void }) {
  const [email, setEmail] = useState("admin@alfa.lk");
  const [password, setPassword] = useState("AlfaAdmin@2026!");
  const [otp, setOtp] = useState("");
  const [needs2fa, setNeeds2fa] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await adminFetch<{ token?: string; user?: StaffUser; requires_2fa?: boolean }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, otp_code: otp || undefined, portal: "admin" }),
      });
      if (res.requires_2fa) {
        setNeeds2fa(true);
        return;
      }
      if (res.token && res.user) {
        setSession(res.token, res.user);
        onSuccess(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-strong w-full max-w-md rounded-3xl p-8 space-y-6">
        <div className="text-center">
          <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-14 w-auto mx-auto mb-4 object-contain" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-3">
            <Lock className="h-3 w-3" /> admin.alfa.lk • OWASP Protected
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Admin Dashboard Pro</h1>
          <p className="text-xs text-slate-400 mt-1">Sign in with your Owner, Admin, Sales, or Editor credentials.</p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3.5">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Staff Email" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none" />
          {needs2fa && (
            <input required value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-Digit 2FA Code" className="w-full rounded-xl border border-cyan-400/50 bg-cyan-950/30 px-3.5 py-2.5 text-center font-mono text-base tracking-widest text-white" />
          )}
          <button type="submit" disabled={loading} className="w-full btn-energy rounded-xl py-3 text-sm">
            {loading ? "Authenticating..." : "Sign In to Command Center"}
          </button>
        </form>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] text-slate-400 space-y-1">
          <div><strong className="text-slate-200">Owner:</strong> admin@alfa.lk / AlfaAdmin@2026!</div>
          <div><strong className="text-slate-200">Sales Team:</strong> sales@alfa.lk / AlfaSales@2026!</div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<StaffUser | null>(() => (getToken() ? getStoredUser<StaffUser>() : null));
  const [mobileNav, setMobileNav] = useState(false);

  const handleLogout = async () => {
    try {
      await adminFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setSession(null, null);
    setUser(null);
  };

  if (!user) {
    return <LoginScreen onSuccess={setUser} />;
  }

  const navItems = [
    { to: "/", label: "Sales Analytics", icon: BarChart3 },
    { to: "/orders", label: "Orders & Invoices", icon: ShoppingCart },
    { to: "/products", label: "Products Pro", icon: Package },
    { to: "/meta-catalog", label: "Facebook Catalog", icon: Share2 },
    { to: "/quotations", label: "Quotations", icon: FileText },
    { to: "/projects", label: "Projects Portfolio", icon: FolderKanban },
    { to: "/google-reviews", label: "Google Reviews", icon: Star },
    { to: "/partner-reviews", label: "Partner Reviews", icon: Building2 },
    { to: "/client-logos", label: "Client Logos", icon: ImageIcon },
    { to: "/inquiries", label: "Contact Inquiries", icon: Mail },
    { to: "/blog", label: "Blog CMS", icon: BookOpen },
    { to: "/settings", label: "Security & Config", icon: ShieldCheck },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-2">
          <img src="/brand/logo-white.png?v=3" alt="Alfa Energy Tech" className="h-12 w-auto object-contain" />
          <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-amber-400">
            Admin Pro • {user.role_type}
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMobileNav(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <a
          href={STOREFRONT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-glass rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between text-cyan-300"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <div className="rounded-xl bg-white/[0.03] px-3 py-2 text-[11px]">
          <div className="font-semibold text-white truncate">{user.name}</div>
          <div className="text-slate-400 truncate">{user.email}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-300 inline-flex items-center justify-center gap-2"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <BrowserRouter>
      <div className="min-h-screen flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 glass-strong border-r border-white/10 sticky top-0 h-screen">
          <SidebarContent />
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="lg:hidden sticky top-0 z-30 glass-strong border-b border-white/10 px-4 py-3 flex items-center justify-between">
            <img src="/brand/logo-white.png?v=3" alt="Alfa" className="h-10 w-auto object-contain" />
            <button type="button" onClick={() => setMobileNav((v) => !v)} className="rounded-xl bg-white/10 p-2 text-white">
              {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>

          {mobileNav && (
            <div className="lg:hidden fixed inset-0 z-40 flex">
              <div className="fixed inset-0 bg-black/75" onClick={() => setMobileNav(false)} />
              <div className="relative z-10 w-64 glass-strong h-full"><SidebarContent /></div>
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
            <Routes>
              <Route path="/" element={<AnalyticsPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/meta-catalog" element={<MetaCatalogPage />} />
              <Route path="/quotations" element={<QuotationsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/google-reviews" element={<GoogleReviewsPage />} />
              <Route path="/partner-reviews" element={<PartnerReviewsPage />} />
              <Route path="/client-logos" element={<ClientLogosPage />} />
              <Route path="/inquiries" element={<InquiriesPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/settings" element={<SettingsSecurityPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
