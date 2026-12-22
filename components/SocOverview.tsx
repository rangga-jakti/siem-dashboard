import { GeoPoint, SocAlert, SocEvent } from "@/lib/soc";
import { MetricCard } from "@/components/MetricCard";
import {
  AgentStatus,
  Panel,
  RecentAlerts,
  SeverityDonut,
  ThreatMap,
  Timeline,
  TopSources,
} from "@/components/SocPanels";

export function SocOverview({
  alerts,
  events,
  geoPoints,
  demo,
  onScan,
  scanning,
}: {
  alerts: SocAlert[];
  events: SocEvent[];
  geoPoints: GeoPoint[];
  demo?: boolean;
  onScan?: () => void;
  scanning?: boolean;
}) {
  const open = alerts.filter((a) => !a.resolved).length;
  const critical = alerts.filter((a) => a.severity === "critical" && !a.resolved).length;
  const high = alerts.filter((a) => a.severity === "high" && !a.resolved).length;
  const anomalies = alerts.filter((a) => a.rule_name === "anomaly_ml").length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-wide uppercase">
            Active Security Monitoring
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-mono-data mt-0.5">
            {demo
              ? "Demo data: simulated attack traffic, not live production data."
              : "Live data from the secure-log-siem API."}
          </p>
        </div>
        <div className="flex gap-2 text-xs font-mono-data">
          <span
            className="px-2.5 py-1.5 rounded"
            style={{ background: "var(--sev-critical-bg)", color: "var(--sev-critical)" }}
          >
            Critical: {critical}
          </span>
          <span
            className="px-2.5 py-1.5 rounded"
            style={{ background: "var(--sev-high-bg)", color: "var(--sev-high)" }}
          >
            High: {high}
          </span>
          {demo && (
            <span
              className="px-2.5 py-1.5 rounded"
              style={{ background: "var(--accent-cyan-dim)", color: "var(--accent-cyan)" }}
            >
              DEMO
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Total events (24h window)" value={events.length} />
        <MetricCard label="Open alerts" value={open} />
        <MetricCard label="Critical open" value={critical} accent={critical > 0 ? "var(--sev-critical)" : undefined} />
        <MetricCard label="ML anomalies" value={anomalies} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Panel title="Alert severity distribution">
          <SeverityDonut alerts={alerts} />
        </Panel>
        <Panel
          title="Real-time security alerts"
          className="xl:col-span-2"
          right={
            onScan ? (
              <button
                onClick={onScan}
                disabled={scanning}
                className="text-xs px-3 py-1.5 rounded-md transition-opacity disabled:opacity-60"
                style={{
                  background: "var(--bg-panel-raised)",
                  border: "0.5px solid var(--border-strong)",
                  color: "var(--text-secondary)",
                }}
              >
                {scanning ? "Scanning..." : "Run anomaly scan"}
              </button>
            ) : undefined
          }
        >
          <RecentAlerts alerts={alerts} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Panel title="Global threat map" className="xl:col-span-2">
          {geoPoints.length > 0 ? (
            <ThreatMap points={geoPoints} />
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              No geolocation in live API data yet. Open /demo to see the map with labeled
              simulated sources.
            </p>
          )}
        </Panel>
        <Panel title="Agent status">
          <AgentStatus events={events} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Panel title="Event timeline (last 24 hours)" className="xl:col-span-2">
          <Timeline alerts={alerts} events={events} />
        </Panel>
        <Panel title="Top threat sources">
          <TopSources alerts={alerts} events={events} />
        </Panel>
      </div>
    </div>
  );
}
