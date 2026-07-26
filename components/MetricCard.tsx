export function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div
      className="rounded-lg p-4"
      style={{ background: "var(--bg-panel)", border: "0.5px solid var(--border-hairline)" }}
    >
      <p className="text-xs text-[var(--text-secondary)] mb-1.5">{label}</p>
      <p
        className="text-2xl font-medium font-mono-data"
        style={{ color: accent || "var(--text-primary)" }}
      >
        {value}
      </p>
    </div>
  );
}
