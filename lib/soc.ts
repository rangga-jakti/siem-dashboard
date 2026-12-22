export type Severity = "low" | "medium" | "high" | "critical";

export interface SocAlert {
  id: number;
  rule_name: string;
  severity: Severity;
  description: string;
  source_ip: string | null;
  resolved: boolean;
  created_at: string;
}

export interface SocEvent {
  id: number;
  source: string;
  event_type: string;
  source_ip: string | null;
  received_at: string;
}

export interface GeoPoint {
  label: string;
  lat: number;
  lon: number;
  count: number;
}

export const SEVERITIES: Severity[] = ["critical", "high", "medium", "low"];

export function severityDistribution(alerts: SocAlert[]) {
  const total = alerts.length;
  return SEVERITIES.map((severity) => {
    const count = alerts.filter((a) => a.severity === severity).length;
    return { severity, count, pct: total === 0 ? 0 : Math.round((count / total) * 100) };
  });
}

export function topSourceIps(alerts: SocAlert[], events: SocEvent[], limit = 6) {
  const counts = new Map<string, number>();
  for (const item of [...alerts, ...events]) {
    if (item.source_ip) counts.set(item.source_ip, (counts.get(item.source_ip) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([ip, count]) => ({ ip, count }))
    .sort((a, b) => b.count - a.count || a.ip.localeCompare(b.ip))
    .slice(0, limit);
}

export function hourlyTimeline(alerts: SocAlert[], events: SocEvent[], hours = 24) {
  const stamps = [
    ...alerts.map((a) => Date.parse(a.created_at)),
    ...events.map((e) => Date.parse(e.received_at)),
  ].filter((t) => Number.isFinite(t));
  const end = stamps.length ? Math.max(...stamps) : Date.now();
  const start = end - hours * 3600_000;
  const buckets = Array.from({ length: hours }, (_, i) => ({
    hour: new Date(start + i * 3600_000).getUTCHours(),
    events: 0,
    alerts: 0,
  }));
  const place = (iso: string, key: "events" | "alerts") => {
    const t = Date.parse(iso);
    if (!Number.isFinite(t) || t < start || t > end) return;
    const idx = Math.min(hours - 1, Math.floor((t - start) / 3600_000));
    buckets[idx][key] += 1;
  };
  events.forEach((e) => place(e.received_at, "events"));
  alerts.forEach((a) => place(a.created_at, "alerts"));
  return buckets;
}

export function agentStatus(events: SocEvent[]) {
  const latest = events.reduce((max, e) => Math.max(max, Date.parse(e.received_at) || 0), 0);
  const bySource = new Map<string, { name: string; events: number; lastSeen: number }>();
  for (const e of events) {
    const row = bySource.get(e.source) || { name: e.source, events: 0, lastSeen: 0 };
    row.events += 1;
    row.lastSeen = Math.max(row.lastSeen, Date.parse(e.received_at) || 0);
    bySource.set(e.source, row);
  }
  const agents = Array.from(bySource.values())
    .map((a) => ({ ...a, online: latest - a.lastSeen <= 2 * 3600_000 }))
    .sort((a, b) => b.events - a.events);
  return {
    agents,
    total: agents.length,
    online: agents.filter((a) => a.online).length,
    offline: agents.filter((a) => !a.online).length,
  };
}

// Deterministic demo traffic. This is simulated data for screenshots and
// local evaluation only, and the UI labels it as demo wherever it appears.
const DEMO_SOURCES: (GeoPoint & { ip: string })[] = [
  { label: "Frankfurt, DE", lat: 50.1, lon: 8.7, count: 0, ip: "185.122.31.9" },
  { label: "Virginia, US", lat: 38.9, lon: -77.4, count: 0, ip: "103.45.96.11" },
  { label: "Singapore, SG", lat: 1.35, lon: 103.8, count: 0, ip: "103.45.98.13" },
  { label: "Sao Paulo, BR", lat: -23.5, lon: -46.6, count: 0, ip: "185.133.26.4" },
  { label: "Moscow, RU", lat: 55.7, lon: 37.6, count: 0, ip: "185.122.33.97" },
  { label: "Sydney, AU", lat: -33.9, lon: 151.2, count: 0, ip: "103.45.98.28" },
];

const DEMO_RULES: [string, Severity][] = [
  ["brute_force_login", "critical"],
  ["port_scan", "high"],
  ["anomaly_ml", "high"],
  ["impossible_travel", "medium"],
  ["failed_login_burst", "medium"],
  ["new_admin_user", "low"],
];

const DEMO_AGENTS = ["agent-web01", "agent-web02", "agent-db01", "agent-vpn01", "agent-mail01"];

function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function demoData(now = Date.now()) {
  const alerts: SocAlert[] = [];
  const events: SocEvent[] = [];
  const geo = DEMO_SOURCES.map((s) => ({ ...s }));
  for (let i = 0; i < 460; i++) {
    const src = geo[Math.floor(seeded(i) * geo.length)];
    const hoursAgo = seeded(i + 900) * 23.5;
    events.push({
      id: i + 1,
      source: DEMO_AGENTS[Math.floor(seeded(i + 40) * DEMO_AGENTS.length)],
      event_type: "auth_failure",
      source_ip: src.ip,
      received_at: new Date(now - hoursAgo * 3600_000).toISOString(),
    });
  }
  for (let i = 0; i < 147; i++) {
    const src = geo[Math.floor(seeded(i + 500) * geo.length)];
    src.count += 1;
    const [rule, severity] = DEMO_RULES[Math.floor(seeded(i + 700) * DEMO_RULES.length)];
    alerts.push({
      id: i + 1,
      rule_name: rule,
      severity,
      description: `Simulated ${rule.replaceAll("_", " ")} from ${src.label}`,
      source_ip: src.ip,
      resolved: seeded(i + 300) > 0.72,
      created_at: new Date(now - seeded(i + 1100) * 23.5 * 3600_000).toISOString(),
    });
  }
  alerts.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return { alerts, events, geoPoints: geo.map(({ label, lat, lon, count }) => ({ label, lat, lon, count })) };
}
