"use client";

import { useEffect, useState } from "react";
import { api, Alert, Severity } from "@/lib/api";
import { SeverityBadge } from "@/components/SeverityBadge";

const SEVERITIES: Severity[] = ["critical", "high", "medium", "low"];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [showResolved, setShowResolved] = useState(false);

  async function load() {
    setLoading(true);
    const data = await api.getAlerts({
      resolved: showResolved ? undefined : false,
      severity: severityFilter === "all" ? undefined : severityFilter,
    });
    setAlerts(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [severityFilter, showResolved]);

  async function handleResolve(id: number) {
    await api.resolveAlert(id);
    load();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSeverityFilter("all")}
          className="text-xs px-3 py-1.5 rounded-md"
          style={{
            background: severityFilter === "all" ? "var(--bg-panel-raised)" : "transparent",
            border: "0.5px solid var(--border-hairline)",
            color: severityFilter === "all" ? "var(--text-primary)" : "var(--text-secondary)",
          }}
        >
          All
        </button>
        {SEVERITIES.map((s) => (
          <button
            key={s}
            onClick={() => setSeverityFilter(s)}
            className="text-xs px-3 py-1.5 rounded-md font-mono-data"
            style={{
              background: severityFilter === s ? "var(--bg-panel-raised)" : "transparent",
              border: "0.5px solid var(--border-hairline)",
              color: severityFilter === s ? "var(--text-primary)" : "var(--text-secondary)",
            }}
          >
            {s}
          </button>
        ))}
        <div className="flex-1" />
        <label className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
          <input
            type="checkbox"
            checked={showResolved}
            onChange={(e) => setShowResolved(e.target.checked)}
          />
          Show resolved
        </label>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
      >
        {loading ? (
          <p className="text-sm text-[var(--text-muted)] p-5">loading…</p>
        ) : alerts.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] p-5">No alerts match this filter.</p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-center gap-3 px-5 py-3"
              style={{ borderBottom: "0.5px solid var(--border-hairline)" }}
            >
              <SeverityBadge severity={alert.severity} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-mono-data">{alert.rule_name}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{alert.description}</p>
              </div>
              <span className="text-xs text-[var(--text-muted)] font-mono-data whitespace-nowrap">
                {alert.source_ip || "—"}
              </span>
              <span className="text-xs text-[var(--text-muted)] whitespace-nowrap w-32 text-right">
                {new Date(alert.created_at).toLocaleString()}
              </span>
              {!alert.resolved && (
                <button
                  onClick={() => handleResolve(alert.id)}
                  className="text-xs px-2.5 py-1 rounded-md shrink-0"
                  style={{ border: "0.5px solid var(--border-strong)", color: "var(--text-secondary)" }}
                >
                  Resolve
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
