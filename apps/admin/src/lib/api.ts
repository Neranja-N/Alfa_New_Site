export const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
export const STOREFRONT_URL = import.meta.env.VITE_STOREFRONT_URL || "http://localhost:3000";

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

export function getToken(): string | null {
  return localStorage.getItem("alfa_admin_token");
}

export function setSession(token: string | null, user: unknown | null) {
  if (token) localStorage.setItem("alfa_admin_token", token);
  else localStorage.removeItem("alfa_admin_token");
  if (user) localStorage.setItem("alfa_admin_user", JSON.stringify(user));
  else localStorage.removeItem("alfa_admin_user");
}

export function getStoredUser<T = Record<string, unknown>>(): T | null {
  try {
    const raw = localStorage.getItem("alfa_admin_user");
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function adminFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/api/v1${endpoint}`, { ...options, headers });
  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text };
  }

  if (!res.ok) {
    if (res.status === 401) {
      setSession(null, null);
    }
    const err = json as { message?: string; errors?: Record<string, string[]> };
    const first = err.errors ? Object.values(err.errors)[0]?.[0] : undefined;
    throw new Error(first || err.message || `API Error (${res.status})`);
  }

  return json as T;
}

export async function openAuthorizedBlob(endpoint: string, downloadFilename?: string) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/api/v1${endpoint}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error("Failed to fetch document");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  if (downloadFilename) {
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadFilename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
