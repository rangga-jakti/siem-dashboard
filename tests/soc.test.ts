import { test } from "node:test";
import assert from "node:assert/strict";
import {
  agentStatus,
  demoData,
  hourlyTimeline,
  severityDistribution,
  topSourceIps,
} from "../lib/soc.ts";

const now = Date.parse("2026-12-23T04:00:00Z");
const alert = (id: number, severity: string, ip: string, hoursAgo = 1) => ({
  id,
  rule_name: "brute_force_login",
  severity,
  description: "x",
  source_ip: ip,
  resolved: false,
  created_at: new Date(now - hoursAgo * 3600_000).toISOString(),
});
const event = (id: number, source: string, ip: string, hoursAgo = 1) => ({
  id,
  source,
  event_type: "auth_failure",
  source_ip: ip,
  received_at: new Date(now - hoursAgo * 3600_000).toISOString(),
});

test("severity distribution counts and percentages", () => {
  const dist = severityDistribution([
    alert(1, "critical", "1.1.1.1"),
    alert(2, "critical", "1.1.1.1"),
    alert(3, "high", "2.2.2.2"),
    alert(4, "low", "3.3.3.3"),
  ] as never);
  assert.deepEqual(
    dist.map((d) => [d.severity, d.count, d.pct]),
    [
      ["critical", 2, 50],
      ["high", 1, 25],
      ["medium", 0, 0],
      ["low", 1, 25],
    ],
  );
});

test("top source ips merge alerts and events", () => {
  const rows = topSourceIps(
    [alert(1, "high", "1.1.1.1")] as never,
    [event(1, "agent-web01", "1.1.1.1"), event(2, "agent-web01", "2.2.2.2")] as never,
  );
  assert.deepEqual(rows, [
    { ip: "1.1.1.1", count: 2 },
    { ip: "2.2.2.2", count: 1 },
  ]);
});

test("hourly timeline buckets the last 24 hours", () => {
  const buckets = hourlyTimeline(
    [alert(1, "high", "1.1.1.1", 0.5)] as never,
    [event(1, "agent-web01", "1.1.1.1", 0.5), event(2, "agent-web01", "1.1.1.1", 30)] as never,
  );
  assert.equal(buckets.length, 24);
  assert.equal(buckets.reduce((n, b) => n + b.events, 0), 1);
  assert.equal(buckets.reduce((n, b) => n + b.alerts, 0), 1);
});

test("agent status marks stale sources offline", () => {
  const status = agentStatus([
    event(1, "agent-web01", "1.1.1.1", 0.5),
    event(2, "agent-db01", "1.1.1.1", 9),
  ] as never);
  assert.equal(status.total, 2);
  assert.equal(status.online, 1);
  assert.equal(status.offline, 1);
});

test("demo data is deterministic and labeled by construction", () => {
  const a = demoData(now);
  const b = demoData(now);
  assert.equal(a.alerts.length, 147);
  assert.equal(a.events.length, 460);
  assert.equal(a.geoPoints.length, 6);
  assert.deepEqual(
    a.alerts.map((x) => x.id),
    b.alerts.map((x) => x.id),
  );
  assert.ok(a.alerts.every((x) => x.description.startsWith("Simulated ")));
});
