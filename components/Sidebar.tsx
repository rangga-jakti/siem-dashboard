"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/alerts", label: "Alerts" },
  { href: "/events", label: "Events" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div
      className="w-56 shrink-0 h-screen sticky top-0 flex flex-col"
      style={{ borderRight: "0.5px solid var(--border-hairline)", background: "var(--bg-panel)" }}
    >
      <div className="px-5 py-5 flex items-center gap-2.5" style={{ borderBottom: "0.5px solid var(--border-hairline)" }}>
        <div
          className="h-7 w-7 rounded-md flex items-center justify-center"
          style={{ background: "var(--accent-cyan-dim)" }}
        >
          <span style={{ color: "var(--accent-cyan)" }} className="text-xs font-mono-data">SL</span>
        </div>
        <span className="text-sm font-medium">Secure Log SIEM</span>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 rounded-md text-sm transition-colors"
              style={{
                color: active ? "var(--text-primary)" : "var(--text-secondary)",
                background: active ? "var(--bg-panel-raised)" : "transparent",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 text-xs text-[var(--text-muted)] font-mono-data" style={{ borderTop: "0.5px solid var(--border-hairline)" }}>
        rule engine + isolation forest
      </div>
    </div>
  );
}
