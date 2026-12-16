const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const TOKEN_STORAGE_KEY = "bu_akademik_tokens";

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens) {
  if (!tokens) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } else {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  }
}

async function refreshAccessToken() {
  const tokens = getStoredTokens();
  if (!tokens?.refresh) return null;
  const res = await fetch(`${API_BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: tokens.refresh }),
  });
  if (!res.ok) {
    setStoredTokens(null);
    return null;
  }
  const data = await res.json();
  const updated = { ...tokens, access: data.access };
  setStoredTokens(updated);
  return data.access;
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, auth = false } = options;
  const headers = { "Content-Type": "application/json" };

  let tokens = getStoredTokens();
  if (tokens?.access) {
    headers.Authorization = `Bearer ${tokens.access}`;
  }

  let res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && tokens?.refresh) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      headers.Authorization = `Bearer ${newAccess}`;
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    }
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      data.detail ||
      Object.entries(data)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
        .join(" | ") ||
      "İstek başarısız oldu.";
    throw new Error(detail);
  }
  return data;
}

export const api = {
  // Public overview & unified search
  getOverview: () => apiRequest("/public/overview/"),
  searchAll: (params) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/search/?${qs}`);
  },

  // Auth & Profile
  login: (credentials) => apiRequest("/auth/login/", { method: "POST", body: credentials }),
  register: (payload) => apiRequest("/auth/register/", { method: "POST", body: payload }),
  getMe: () => apiRequest("/auth/me/", { auth: true }),
  updateMe: (payload) => apiRequest("/auth/me/", { method: "PATCH", body: payload, auth: true }),
  changePassword: (payload) =>
    apiRequest("/auth/change-password/", { method: "POST", body: payload, auth: true }),

  // Researchers
  getResearchers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/researchers/${qs ? `?${qs}` : ""}`);
  },
  getResearcherFilters: () => apiRequest("/researchers/filters/"),
  getResearcher: (id) => apiRequest(`/researchers/${id}/`),

  // Admin Users Management
  getAdminUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/auth/admin/users/${qs ? `?${qs}` : ""}`, { auth: true });
  },
  updateAdminUser: (id, payload) =>
    apiRequest(`/auth/admin/users/${id}/`, { method: "PATCH", body: payload, auth: true }),

  // Research Groups
  getGroups: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/groups/${qs ? `?${qs}` : ""}`);
  },
  getGroup: (slug) => apiRequest(`/groups/${slug}/`),
  createGroup: (payload) => apiRequest("/groups/", { method: "POST", body: payload, auth: true }),
  updateGroup: (slug, payload) =>
    apiRequest(`/groups/${slug}/`, { method: "PATCH", body: payload, auth: true }),
  deleteGroup: (slug) =>
    apiRequest(`/groups/${slug}/`, { method: "DELETE", auth: true }),
  addGroupMember: (slug, payload) =>
    apiRequest(`/groups/${slug}/members/`, { method: "POST", body: payload, auth: true }),
  removeGroupMember: (slug, researcherId) =>
    apiRequest(`/groups/${slug}/members/`, {
      method: "DELETE",
      body: { researcher_id: researcherId },
      auth: true,
    }),

  // Dashboard & 8 Activity Endpoints
  getDashboardSummary: () => apiRequest("/dashboard/summary/", { auth: true }),
  listActivities: (endpoint, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/activities/${endpoint}/${qs ? `?${qs}` : ""}`, { auth: true });
  },
  createActivity: (endpoint, payload) =>
    apiRequest(`/activities/${endpoint}/`, { method: "POST", body: payload, auth: true }),
  updateActivity: (endpoint, id, payload) =>
    apiRequest(`/activities/${endpoint}/${id}/`, { method: "PATCH", body: payload, auth: true }),
  deleteActivity: (endpoint, id) =>
    apiRequest(`/activities/${endpoint}/${id}/`, { method: "DELETE", auth: true }),
  verifyActivity: (endpoint, id, payload) =>
    apiRequest(`/activities/${endpoint}/${id}/verify/`, { method: "POST", body: payload, auth: true }),
  getVerificationQueue: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/admin/verifications/${qs ? `?${qs}` : ""}`, { auth: true });
  },
};
