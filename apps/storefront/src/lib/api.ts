export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://api.alfa.lk"
    : "http://127.0.0.1:8000");

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://new.alfa.lk";

export function mediaUrl(path?: string | null): string {
  if (!path) return "/brand/logo-white.png";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/brand/")) return path;
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function formatLKR(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return "LKR 0.00";
  return `LKR ${num.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortLKR(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return "LKR 0";
  return `LKR ${Math.round(num).toLocaleString("en-LK")}`;
}

export function stockLabel(status?: string): { text: string; tone: string } {
  switch (status) {
    case "instock":
      return { text: "In Stock", tone: "emerald" };
    case "onbackorder":
      return { text: "Available on Order", tone: "amber" };
    default:
      return { text: "Out of Stock", tone: "rose" };
  }
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit & { token?: string | null; cartSession?: string | null; revalidate?: number | false } = {}
): Promise<T> {
  const { token, cartSession, revalidate, headers: customHeaders, ...rest } = options;
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(customHeaders as Record<string, string>),
  };

  if (!(rest.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (cartSession) {
    headers["X-Cart-Session"] = cartSession;
  }

  const fetchOpts: RequestInit & { next?: { revalidate?: number | false } } = {
    ...rest,
    headers,
  };
  if (typeof revalidate === "number") {
    fetchOpts.next = { revalidate };
  } else if (revalidate === false) {
    fetchOpts.cache = "no-store";
  }

  const res = await fetch(`${API_BASE}/api/v1${endpoint}`, fetchOpts);
  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text };
  }

  if (!res.ok) {
    const err = json as { message?: string; errors?: Record<string, string[]> };
    const firstFieldErr = err.errors ? Object.values(err.errors)[0]?.[0] : undefined;
    throw new Error(firstFieldErr || err.message || `Request failed (${res.status})`);
  }

  return json as T;
}
