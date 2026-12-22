"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, Alert, Event } from "@/lib/api";
import { SocOverview } from "@/components/SocOverview";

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
        api.getEvents({ limit: 500 }),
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

  if (loading) {
    return <span className="text-sm text-[var(--text-muted)] font-mono-data">loading...</span>;
  }

  if (error) {
    return (
      <div
        className="rounded-lg p-4 text-sm"
        style={{ background: "var(--sev-critical-bg)", color: "var(--sev-critical)" }}
      >
        {error}. Is the API running at {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"}?{" "}
        <Link href="/demo" className="underline">
          Open the labeled demo instead
        </Link>
        .
      </div>
    );
  }

  return (
    <SocOverview
      alerts={alerts}
      events={events}
      geoPoints={[]}
      onScan={runScan}
      scanning={scanning}
    />
  );
}
