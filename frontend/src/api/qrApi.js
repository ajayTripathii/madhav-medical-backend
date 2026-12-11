const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const TOKEN_KEY = "madhav_qr_admin_token";

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers
  });

  const contentType = res.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(payload?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return payload;
}

export async function loginAdmin(credentials) {
  const data = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });
  if (data?.token) setStoredToken(data.token);
  return data;
}

export async function logoutAdmin() {
  try {
    await request("/api/auth/logout", { method: "POST" });
  } finally {
    setStoredToken("");
  }
}

export function getMe() {
  return request("/api/auth/me");
}

export function listQRs({ search = "", status = "all" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status && status !== "all") params.set("status", status);
  const qs = params.toString();
  return request(`/api/qr${qs ? `?${qs}` : ""}`);
}

export function createQR(payload) {
  return request("/api/qr", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateQR(id, payload) {
  return request(`/api/qr/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export function toggleQRStatus(id, isActive) {
  return request(`/api/qr/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive })
  });
}

export function deleteQR(id) {
  return request(`/api/qr/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}

export async function downloadQR(id, format, slug = "madhav-qr") {
  const token = getStoredToken();
  const res = await fetch(
    `${API_BASE}/api/qr/${encodeURIComponent(id)}/download?format=${encodeURIComponent(format)}`,
    {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }
  );
  if (!res.ok) {
    throw new Error("Failed to download QR code.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug}-qr.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getAnalyticsOverview() {
  return request("/api/analytics/overview");
}

export function getQRAnalytics(id) {
  return request(`/api/analytics/qr/${encodeURIComponent(id)}`);
}
