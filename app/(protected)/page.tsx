"use client";

import { useEffect, useState } from "react";
import { api, Alert, Event } from "@/lib/api";
import { MetricCard } from "@/components/MetricCard";
import { SeverityBadge } from "@/components/SeverityBadge";

export default function OverviewPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const [alertsData, eventsData] = await Promise.all([
        api.getAlerts(),
        api.getEvents({ limit: 100 }),
      ]);
      setAlerts(alertsData);
      setEvents(eventsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function runScan() {
    setScanning(true);
    try {
      await api.scanAnomalies(24);
      await load();
    } catch {
      // scan errors surface via the alerts list staying unchanged
    } finally {
      setScanning(false);
    }
  }

  const openAlerts = alerts.filter((a) => !a.resolved);
  const critical = alerts.filter((a) => a.severity === "critical").length;
  const anomalies = alerts.filter((a) => a.rule_name === "anomaly_ml").length;

  const sourceCounts = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.source] = (acc[e.source] || 0) + 1;
    return acc;
  }, {});
  const topSources = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxSourceCount = Math.max(1, ...topSources.map(([, c]) => c));

  if (loading) {
    return <span className="text-sm text-[var(--text-muted)] font-mono-data">loading…</span>;
  }

  if (error) {
    return (
      <div className="rounded-lg p-4 text-sm" style={{ background: "var(--sev-critical-bg)", color: "var(--sev-critical)" }}>
        {error}. Is the API running at {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}?
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-4 gap-3">
        <MetricCard label="Total events" value={events.length} />
        <MetricCard label="Open alerts" value={openAlerts.length} />
        <MetricCard label="Critical" value={critical} accent={critical > 0 ? "var(--sev-critical)" : undefined} />
        <MetricCard label="ML anomalies" value={anomalies} />
      </div>

      <div
        className="rounded-xl p-5"
        style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium">Recent alerts</span>
          <button
            onClick={runScan}
            disabled={scanning}
            className="text-xs px-3 py-1.5 rounded-md transition-opacity disabled:opacity-60"
            style={{ background: "var(--bg-panel-raised)", border: "0.5px solid var(--border-strong)", color: "var(--text-secondary)" }}
          >
            {scanning ? "Scanning…" : "Run anomaly scan"}
          </button>
        </div>

        {alerts.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4">No alerts yet. Ingest events or run a scan.</p>
        ) : (
          <div className="flex flex-col">
            {alerts.slice(0, 8).map((alert) => (
              <div
                key={alert.id}
                className="flex items-center gap-3 py-2.5"
                style={{ borderBottom: "0.5px solid var(--border-hairline)" }}
              >
                <SeverityBadge severity={alert.severity} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono-data truncate">{alert.rule_name}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{alert.description}</p>
                </div>
                <span className="text-xs text-[var(--text-muted)] font-mono-data whitespace-nowrap">
                  {alert.source_ip || "—"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        className="rounded-xl p-5"
        style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
      >
        <span className="text-sm font-medium">Events by source</span>
        <div className="flex flex-col gap-3 mt-4">
          {topSources.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">No events yet.</p>
          )}
          {topSources.map(([source, count]) => (
            <div key={source}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[var(--text-secondary)] font-mono-data">{source}</span>
                <span className="text-[var(--text-muted)]">{count}</span>
              </div>
              <div className="h-1.5 rounded-full" style={{ background: "var(--bg-panel-raised)" }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(count / maxSourceCount) * 100}%`,
                    background: "var(--accent-cyan)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
