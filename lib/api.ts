const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export type Severity = "low" | "medium" | "high" | "critical";

export interface Alert {
  id: number;
  rule_name: string;
  severity: Severity;
  description: string;
  source_ip: string | null;
  resolved: boolean;
  created_at: string;
  triggering_event_id: number | null;
}

export interface Event {
  id: number;
  source: string;
  event_type: string;
  source_ip: string | null;
  destination_port: number | null;
  username: string | null;
  message: string | null;
  received_at: string;
}

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("siem_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.detail || `Request failed (${res.status})`);
  }

  return res.json();
}

export const api = {
  async login(username: string, password: string): Promise<string> {
    const form = new URLSearchParams();
    form.set("username", username);
    form.set("password", password);
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(res.status, body.detail || "Login failed");
    }
    const data = await res.json();
    return data.access_token as string;
  },

  getAlerts: (params?: { resolved?: boolean; severity?: Severity }) => {
    const q = new URLSearchParams();
    if (params?.resolved !== undefined) q.set("resolved", String(params.resolved));
    if (params?.severity) q.set("severity", params.severity);
    const qs = q.toString();
    return request<Alert[]>(`/alerts${qs ? `?${qs}` : ""}`);
  },

  getEvents: (params?: { source_ip?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.source_ip) q.set("source_ip", params.source_ip);
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return request<Event[]>(`/events${qs ? `?${qs}` : ""}`);
  },

  resolveAlert: (id: number) =>
    request<Alert>(`/alerts/${id}/resolve`, { method: "PATCH" }),

  scanAnomalies: (lookbackHours = 24) =>
    request<Alert[]>(`/alerts/scan-anomalies?lookback_hours=${lookbackHours}`, {
      method: "POST",
    }),
};

export { ApiError, getToken };
