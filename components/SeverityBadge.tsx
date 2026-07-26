import { Severity } from "@/lib/api";

const STYLES: Record<Severity, { fg: string; bg: string }> = {
  critical: { fg: "var(--sev-critical)", bg: "var(--sev-critical-bg)" },
  high: { fg: "var(--sev-high)", bg: "var(--sev-high-bg)" },
  medium: { fg: "var(--sev-medium)", bg: "var(--sev-medium-bg)" },
  low: { fg: "var(--sev-low)", bg: "var(--sev-low-bg)" },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const style = STYLES[severity];
  return (
    <span
      className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium font-mono-data whitespace-nowrap"
      style={{ color: style.fg, background: style.bg }}
    >
      {severity}
    </span>
  );
}
