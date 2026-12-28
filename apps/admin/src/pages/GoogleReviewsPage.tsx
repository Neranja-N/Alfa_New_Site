import { useEffect, useState } from "react";
import {
  Star,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  ExternalLink,
  Save,
  X,
  MessageSquareReply,
  MessageSquarePlus,
  Link2,
  Unlink,
  KeyRound,
} from "lucide-react";
import { adminFetch } from "../lib/api";

interface GoogleReviewItem {
  id: number;
  author_name: string;
  author_meta?: string | null;
  author_avatar?: string | null;
  rating: number;
  relative_time?: string | null;
  comment: string;
  owner_reply?: string | null;
  topic?: string | null;
  is_visible: boolean;
}

interface OverviewResponse {
  summary: {
    business_name: string;
    rating: number;
    total_reviews: number;
    maps_url: string;
    write_review_url: string;
    last_synced_at?: string | null;
  };
  config: {
    oauth_client_id: string;
    has_oauth_secret: boolean;
    masked_oauth_secret: string;
    oauth_connected: boolean;
    oauth_connected_at?: string | null;
    gbp_location_title: string;
    auto_sync: boolean;
  };
  reviews: GoogleReviewItem[];
}

export function GoogleReviewsPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Business Profile & Sync settings
  const [businessName, setBusinessName] = useState("Alfa Energy");
  const [rating, setRating] = useState("4.9");
  const [totalReviews, setTotalReviews] = useState("103");
  const [mapsUrl, setMapsUrl] = useState("");
  const [writeUrl, setWriteUrl] = useState("");
  const [oauthClientId, setOauthClientId] = useState("");
  const [oauthClientSecret, setOauthClientSecret] = useState("");
  const [autoSync, setAutoSync] = useState(true);
  const [showCredentials, setShowCredentials] = useState(false);

  const [savingSettings, setSavingSettings] = useState(false);
  const [connectingOAuth, setConnectingOAuth] = useState(false);
  const [syncingOAuth, setSyncingOAuth] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<OverviewResponse>("/admin/google-reviews");
      setData(res);
      setBusinessName(res.summary.business_name);
      setRating(String(res.summary.rating));
      setTotalReviews(String(res.summary.total_reviews));
      setMapsUrl(res.summary.maps_url);
      setWriteUrl(res.summary.write_review_url);
      setOauthClientId(res.config.oauth_client_id || "");
      setOauthClientSecret(res.config.masked_oauth_secret || "");
      setAutoSync(res.config.auto_sync);
      if (!res.config.has_oauth_secret) {
        setShowCredentials(true);
      }
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to load Google Reviews",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthState = params.get("oauth");
    const oauthErr = params.get("oauth_error");
    const syncNote = params.get("sync_note");
    const count = params.get("count");
    const total = params.get("total");

    if (oauthErr) {
      setMsg({ type: "err", text: oauthErr });
    } else if (oauthState === "synced") {
      setMsg({
        type: "ok",
        text: `Google Business connected — synced ${count || "all"} reviews (${total || "103"} total on Google).`,
      });
    } else if (oauthState === "connected") {
      setMsg({
        type: syncNote ? "err" : "ok",
        text: syncNote
          ? `Google account connected. Note: ${syncNote}`
          : "Google Business account connected.",
      });
    }

    if (oauthState || oauthErr) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    load();
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setMsg(null);
    try {
      await adminFetch("/admin/google-reviews/settings", {
        method: "PUT",
        body: JSON.stringify({
          business_name: businessName,
          rating: Number(rating),
          total_reviews: Number(totalReviews),
          maps_url: mapsUrl,
          write_review_url: writeUrl,
          oauth_client_id: oauthClientId,
          oauth_client_secret: oauthClientSecret,
          auto_sync: autoSync,
        }),
      });
      setMsg({ type: "ok", text: "Google Reviews settings saved." });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save settings",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const connectGoogleOAuth = async () => {
    setConnectingOAuth(true);
    setMsg(null);
    try {
      const needsSave =
        oauthClientId.trim() !== (data?.config.oauth_client_id || "") ||
        (oauthClientSecret.trim() !== "" && !oauthClientSecret.includes("•"));

      if (needsSave) {
        await adminFetch("/admin/google-reviews/settings", {
          method: "PUT",
          body: JSON.stringify({
            business_name: businessName,
            rating: Number(rating),
            total_reviews: Number(totalReviews),
            maps_url: mapsUrl,
            write_review_url: writeUrl,
            oauth_client_id: oauthClientId,
            oauth_client_secret: oauthClientSecret,
            auto_sync: true,
          }),
        });
      }

      const res = await adminFetch<{ auth_url: string }>(
        `/admin/google-reviews/oauth/url?return_origin=${encodeURIComponent(window.location.origin)}`
      );
      window.location.href = res.auth_url;
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not connect Google account",
      });
      setConnectingOAuth(false);
    }
  };

  const runOAuthSync = async () => {
    setSyncingOAuth(true);
    setMsg(null);
    try {
      const res = await adminFetch<{ message: string }>("/admin/google-reviews/sync-oauth", {
        method: "POST",
      });
      setMsg({ type: "ok", text: res.message });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Google sync failed",
      });
    } finally {
      setSyncingOAuth(false);
    }
  };

  const disconnectGoogleOAuth = async () => {
    if (!window.confirm("Disconnect the linked Google Business account?")) return;
    setMsg(null);
    try {
      await adminFetch("/admin/google-reviews/oauth/disconnect", { method: "POST" });
      setMsg({ type: "ok", text: "Google Business account disconnected." });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to disconnect account",
      });
    }
  };

  const toggleVisible = async (rev: GoogleReviewItem) => {
    try {
      await adminFetch(`/admin/google-reviews/${rev.id}/visibility`, {
        method: "PATCH",
      });
      await load();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not update visibility",
      });
    }
  };

  const visibleCount = (data?.reviews || []).filter((r) => r.is_visible).length;

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Google Reviews
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automatically sync and manage your verified Google Business reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {writeUrl && (
            <a
              href={writeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5"
            >
              <MessageSquarePlus className="h-4 w-4" /> Write a Review
            </a>
          )}
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
            >
              View on Google <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {msg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-medium flex items-center justify-between ${
            msg.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{msg.text}</span>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Automated Sync & Business Summary */}
      <form onSubmit={saveSettings} className="glass-panel rounded-3xl p-6 space-y-5">
        {/* Google Account Sync Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-300 font-display font-bold text-lg">
              {rating}
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-bold text-white">
                  Google Business Sync
                </span>
                {data?.config.oauth_connected ? (
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    ● Connected
                    {data.config.gbp_location_title ? ` • ${data.config.gbp_location_title}` : ""}
                  </span>
                ) : (
                  <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    Not Connected
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400">
                {data?.summary.last_synced_at
                  ? `Last synced: ${new Date(data.summary.last_synced_at).toLocaleString()}`
                  : "Connect your Google Business account to sync reviews automatically."}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {data?.config.oauth_connected ? (
              <>
                <button
                  type="button"
                  disabled={syncingOAuth}
                  onClick={runOAuthSync}
                  className="btn-energy rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingOAuth ? "animate-spin" : ""}`} />
                  {syncingOAuth ? "Syncing..." : "Sync Now"}
                </button>
                <button
                  type="button"
                  disabled={connectingOAuth}
                  onClick={connectGoogleOAuth}
                  className="btn-glass rounded-xl px-3.5 py-2 text-xs text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {connectingOAuth ? "Redirecting..." : "Reconnect"}
                </button>
                <button
                  type="button"
                  onClick={disconnectGoogleOAuth}
                  className="btn-glass rounded-xl px-3 py-2 text-xs text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Unlink className="h-3.5 w-3.5" /> Disconnect
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={connectingOAuth}
                onClick={connectGoogleOAuth}
                className="btn-energy rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" />
                {connectingOAuth ? "Redirecting..." : "Connect Google Account"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowCredentials((v) => !v)}
              title="Connection Credentials"
              className="btn-glass rounded-xl p-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Collapsible Connection Credentials (only shown if needed) */}
        {showCredentials && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Google Client ID</label>
              <input
                value={oauthClientId}
                onChange={(e) => setOauthClientId(e.target.value)}
                placeholder="Client ID"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 font-mono text-slate-200"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Google Client Secret</label>
              <input
                value={oauthClientSecret}
                onChange={(e) => setOauthClientSecret(e.target.value)}
                placeholder="Paste Client Secret"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 font-mono text-slate-200"
              />
            </div>
          </div>
        )}

        {/* Business Profile & Review Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Business Name</label>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Star Rating</label>
            <input
              type="number"
              step="0.1"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 font-mono text-amber-300 font-bold"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Total Reviews</label>
            <input
              type="number"
              min="1"
              value={totalReviews}
              onChange={(e) => setTotalReviews(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 font-mono text-white font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Google Profile Link</label>
            <input
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-slate-200"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Write a Review Link</label>
            <input
              value={writeUrl}
              onChange={(e) => setWriteUrl(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-slate-200"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => setAutoSync(e.target.checked)}
              className="accent-emerald-400"
            />
            Automatically sync new Google reviews every 24 hours
          </label>

          <button
            type="submit"
            disabled={savingSettings}
            className="btn-energy rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {savingSettings ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      {/* Synced Reviews List */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">
            Synced Reviews ({visibleCount} visible of {data?.reviews.length ?? 0})
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading reviews...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data?.reviews || []).map((rev) => (
              <div
                key={rev.id}
                className={`rounded-2xl border p-4 space-y-3 transition ${
                  rev.is_visible
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-white/5 bg-white/[0.01] opacity-50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {rev.author_avatar ? (
                      <img
                        src={rev.author_avatar}
                        alt={rev.author_name}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 shrink-0 rounded-full border border-white/15 object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10 font-display text-xs font-bold text-amber-300">
                        {rev.author_name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-white flex items-center gap-1.5 truncate">
                        <span className="truncate">{rev.author_name}</span>
                        {rev.is_visible && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {[rev.relative_time, rev.author_meta].filter(Boolean).join(" • ")}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleVisible(rev)}
                    title={rev.is_visible ? "Hide from website" : "Show on website"}
                    className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {rev.is_visible ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-400" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-slate-500" /> Hidden
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>

                <p className="text-xs text-slate-200 leading-relaxed line-clamp-3">
                  {rev.comment}
                </p>

                {rev.owner_reply && (
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-3 py-2 text-[11px] text-emerald-200 flex items-start gap-2">
                    <MessageSquareReply className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{rev.owner_reply}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
