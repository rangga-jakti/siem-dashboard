import {
  agentStatus,
  GeoPoint,
  hourlyTimeline,
  severityDistribution,
  SocAlert,
  SocEvent,
  topSourceIps,
} from "@/lib/soc";
import { SeverityBadge } from "@/components/SeverityBadge";

const SEV_COLOR: Record<string, string> = {
  critical: "#f2545b",
  high: "#f2994a",
  medium: "#a3e635",
  low: "#4d7c0f",
};

export function Panel({
  title,
  right,
  children,
  className = "",
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-lg p-4 ${className}`}
      style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-[var(--text-secondary)]">
          {title}
        </h2>
        {right}
      </div>
      {children}
    </section>
  );
}

export function SeverityDonut({ alerts }: { alerts: SocAlert[] }) {
  const dist = severityDistribution(alerts);
  const total = Math.max(1, alerts.length);
  let offset = 25;
  const segments = dist.map((d) => {
    const frac = (d.count / total) * 100;
    const seg = { ...d, dash: `${frac} ${100 - frac}`, offset };
    offset -= frac;
    return seg;
  });
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 42 42" className="h-32 w-32 shrink-0" role="img" aria-label="Alert severity distribution">
        <circle cx="21" cy="21" r="15.915" fill="none" stroke="var(--bg-panel-raised)" strokeWidth="5" />
        {segments.map((s) => (
          <circle
            key={s.severity}
            cx="21"
            cy="21"
            r="15.915"
            fill="none"
            stroke={SEV_COLOR[s.severity]}
            strokeWidth="5"
            strokeDasharray={s.dash}
            strokeDashoffset={s.offset}
          />
        ))}
        <text x="21" y="20" textAnchor="middle" fill="var(--text-primary)" fontSize="7" fontWeight="600">
          {alerts.length}
        </text>
        <text x="21" y="25" textAnchor="middle" fill="var(--text-muted)" fontSize="3.2">
          alerts
        </text>
      </svg>
      <ul className="flex flex-col gap-1.5 text-xs font-mono-data">
        {dist.map((d) => (
          <li key={d.severity} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: SEV_COLOR[d.severity] }} />
            <span className="capitalize text-[var(--text-secondary)] w-14">{d.severity}</span>
            <span>{d.count}</span>
            <span className="text-[var(--text-muted)]">{d.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Coarse continent boxes for a dotted world map. Decorative backdrop only,
// the plotted points carry the data.
const LAND: [number, number, number, number][] = [
  [-168, -52, 15, 72], [-80, -35, -55, 10], [-18, 52, 35, 71],
  [-18, 52, -35, 35], [52, 180, 5, 78], [95, 155, -45, -10],
];

function project(lon: number, lat: number) {
  return { x: ((lon + 180) / 360) * 720, y: ((85 - lat) / 145) * 300 };
}

export function ThreatMap({ points }: { points: GeoPoint[] }) {
  const hub = project(106.8, -6.2);
  const dots: { x: number; y: number }[] = [];
  for (let lon = -175; lon <= 175; lon += 5) {
    for (let lat = -55; lat <= 75; lat += 5) {
      if (LAND.some(([w, e, s, n]) => lon >= w && lon <= e && lat >= s && lat <= n)) {
        dots.push(project(lon, lat));
      }
    }
  }
  const max = Math.max(1, ...points.map((p) => p.count));
  return (
    <svg viewBox="0 0 720 300" className="w-full" role="img" aria-label="Threat source map">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="1.6" fill="#2f3a2a" />
      ))}
      {points.map((p) => {
        const from = project(p.lon, p.lat);
        const midX = (from.x + hub.x) / 2;
        const midY = Math.min(from.y, hub.y) - 60;
        return (
          <g key={p.label}>
            <path
              d={`M ${from.x} ${from.y} Q ${midX} ${midY} ${hub.x} ${hub.y}`}
              fill="none"
              stroke="#a3e635"
              strokeOpacity="0.55"
              strokeWidth={1 + (p.count / max) * 1.6}
            />
            <circle cx={from.x} cy={from.y} r={3 + (p.count / max) * 4} fill="#a3e635" fillOpacity="0.85" />
            <text x={p.lon > 140 ? from.x - 8 : from.x + 8} y={from.y - 6} textAnchor={p.lon > 140 ? "end" : "start"} fill="var(--text-secondary)" fontSize="11" fontFamily="monospace">
              {p.label} ({p.count})
            </text>
          </g>
        );
      })}
      <circle cx={hub.x} cy={hub.y} r="5" fill="#f2545b" />
      <text x={hub.x + 9} y={hub.y + 4} fill="var(--text-primary)" fontSize="11" fontFamily="monospace">
        Jakarta (hub)
      </text>
    </svg>
  );
}

export function Timeline({ alerts, events }: { alerts: SocAlert[]; events: SocEvent[] }) {
  const buckets = hourlyTimeline(alerts, events);
  const max = Math.max(1, ...buckets.map((b) => b.events));
  const w = 720;
  const h = 150;
  const step = w / (buckets.length - 1);
  const line = (key: "events" | "alerts") =>
    buckets.map((b, i) => `${i * step},${h - (b[key] / max) * (h - 14)}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Event timeline, last 24 hours">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke="var(--border-hairline)" strokeWidth="0.5" />
        ))}
        <polygon points={`0,${h} ${line("events")} ${w},${h}`} fill="#a3e635" fillOpacity="0.16" />
        <polyline points={line("events")} fill="none" stroke="#a3e635" strokeWidth="2" />
        <polyline points={line("alerts")} fill="none" stroke="#f2545b" strokeWidth="1.6" />
      </svg>
      <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono-data mt-1">
        <span>24h ago</span>
        <span style={{ color: "#a3e635" }}>events</span>
        <span style={{ color: "#f2545b" }}>alerts</span>
        <span>now</span>
      </div>
    </div>
  );
}

export function TopSources({ alerts, events }: { alerts: SocAlert[]; events: SocEvent[] }) {
  const rows = topSourceIps(alerts, events);
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (rows.length === 0) return <p className="text-sm text-[var(--text-muted)]">No source IPs yet.</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((r) => (
        <li key={r.ip}>
          <div className="flex justify-between text-xs font-mono-data mb-1">
            <span className="text-[var(--text-secondary)]">{r.ip}</span>
            <span>{r.count}</span>
          </div>
          <div className="h-2 rounded" style={{ background: "var(--bg-panel-raised)" }}>
            <div className="h-full rounded" style={{ width: `${(r.count / max) * 100}%`, background: "#a3e635" }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AgentStatus({ events }: { events: SocEvent[] }) {
  const status = agentStatus(events);
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        {[
          ["Total", status.total, "var(--text-primary)"],
          ["Online", status.online, "#a3e635"],
          ["Offline", status.offline, "#f2545b"],
        ].map(([label, value, color]) => (
          <div key={label as string} className="rounded p-2" style={{ background: "var(--bg-panel-raised)" }}>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">{label}</p>
            <p className="text-xl font-mono-data" style={{ color: color as string }}>{value}</p>
          </div>
        ))}
      </div>
      <ul className="flex flex-col gap-1.5 text-xs font-mono-data">
        {status.agents.map((a) => (
          <li key={a.name} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: a.online ? "#a3e635" : "#f2545b" }}
            />
            <span className="flex-1 text-[var(--text-secondary)]">{a.name}</span>
            <span className="text-[var(--text-muted)]">{a.events} events</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RecentAlerts({ alerts }: { alerts: SocAlert[] }) {
  if (alerts.length === 0) {
    return <p className="text-sm text-[var(--text-muted)] py-4">No alerts yet. Ingest events or run a scan.</p>;
  }
  return (
    <div className="flex flex-col">
      {alerts.slice(0, 8).map((alert) => (
        <div
          key={alert.id}
          className="flex items-center gap-3 py-2"
          style={{ borderBottom: "0.5px solid var(--border-hairline)" }}
        >
          <SeverityBadge severity={alert.severity} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-mono-data truncate">{alert.rule_name}</p>
            <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{alert.description}</p>
          </div>
          <span className="text-xs text-[var(--text-muted)] font-mono-data whitespace-nowrap">
            {alert.source_ip || "-"}
          </span>
        </div>
      ))}
    </div>
  );
}
