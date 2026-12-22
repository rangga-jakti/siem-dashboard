"use client";

import { useMemo } from "react";
import { demoData } from "@/lib/soc";
import { SocOverview } from "@/components/SocOverview";

// Public demo with simulated traffic, labeled as demo in the UI.
// No login and no API calls, so it is safe to screenshot and share.
export default function DemoPage() {
  const data = useMemo(() => demoData(), []);
  return (
    <main className="min-h-screen px-6 py-6" style={{ background: "var(--bg-deep)" }}>
      <SocOverview
        alerts={data.alerts}
        events={data.events}
        geoPoints={data.geoPoints}
        demo
      />
    </main>
  );
}
