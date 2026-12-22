"use client";

import { useEffect, useState } from "react";
import { api, Event } from "@/lib/api";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [ipFilter, setIpFilter] = useState("");

  async function load(ip?: string) {
    setLoading(true);
    const data = await api.getEvents({ limit: 200, source_ip: ip || undefined });
    setEvents(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    load(ipFilter);
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={ipFilter}
          onChange={(e) => setIpFilter(e.target.value)}
          placeholder="Filter by source IP"
          className="h-8 px-3 rounded-md text-xs font-mono-data outline-none w-56"
          style={{ background: "var(--bg-panel-raised)", border: "0.5px solid var(--border-strong)", color: "var(--text-primary)" }}
        />
        <button
          type="submit"
          className="text-xs px-3 py-1.5 rounded-md"
          style={{ border: "0.5px solid var(--border-strong)", color: "var(--text-secondary)" }}
        >
          Search
        </button>
      </form>

      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
      >
        <div
          className="grid grid-cols-[1fr_1fr_1fr_2fr_140px] gap-3 px-5 py-2.5 text-xs text-[var(--text-muted)]"
          style={{ borderBottom: "0.5px solid var(--border-hairline)" }}
        >
          <span>Source</span>
          <span>Event type</span>
          <span>Source IP</span>
          <span>Message</span>
          <span className="text-right">Received</span>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--text-muted)] p-5">loading…</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] p-5">No events found.</p>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="grid grid-cols-[1fr_1fr_1fr_2fr_140px] gap-3 px-5 py-2.5 items-center text-xs"
              style={{ borderBottom: "0.5px solid var(--border-hairline)" }}
            >
              <span className="font-mono-data truncate">{event.source}</span>
              <span className="text-[var(--text-secondary)] truncate">{event.event_type}</span>
              <span className="font-mono-data text-[var(--text-secondary)] truncate">{event.source_ip || "-"}</span>
              <span className="text-[var(--text-secondary)] truncate">{event.message || "-"}</span>
              <span className="text-[var(--text-muted)] text-right whitespace-nowrap">
                {new Date(event.received_at).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
